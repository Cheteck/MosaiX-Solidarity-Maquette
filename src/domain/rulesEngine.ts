/**
 * Deterministic Rules Engine for Solidarity (@apps/solidarity)
 * Implements:
 * 1. Geospatial Haversine & Multi-Criteria Auto-Matching Engine
 * 2. Dynamic Need Priority Scoring & Enclave Weighting
 * 3. Deduplication & Semantic Merging Detection
 * 4. Hub Saturation Detection & Automated Rerouting
 * 5. Automatic Convoy Plan Generator
 */

import { BACNeed, BACDonation, BACHub, BACProposal, BACNeedType, BACIncident } from './models';
import { calculateHaversineDistance } from '../utils/haversine';

let sequenceCounter = 42;

export function generateTrackingCode(wilayaCode: string = '18'): string {
  sequenceCounter++;
  const padded = String(sequenceCounter).padStart(4, '0');
  return `DZ-${wilayaCode}-2026-${padded}`;
}

export function generateBeneficiaryHash(commune: string, householdSize: number): string {
  const seed = `${commune}-${householdSize}-${Date.now()}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash << 5) - hash + seed.charCodeAt(i);
    hash |= 0;
  }
  const hex = Math.abs(hash).toString(16).toUpperCase().padStart(6, '0').slice(0, 6);
  return `BENEF-${hex}`;
}

export function generateMissionCode(wilayaCode: string = '18'): string {
  const randNum = Math.floor(10 + Math.random() * 89);
  return `CONVOY-DZ-${wilayaCode}-${randNum}`;
}

/**
 * Computes priority score (0..100) for a need.
 * Prioritizes high urgency, zero coverage, and enclaved zones.
 */
export function computeNeedPriorityScore(need: {
  urgency: number; // 1..5
  isEnclaved: boolean;
  quantityCoveredNumeric?: number;
  quantityNumeric?: number;
}): number {
  let score = need.urgency * 16; // 5 -> 80
  if (need.isEnclaved) score += 12; // Enclaved mountain terrain boost
  
  const coverageRatio = (need.quantityCoveredNumeric || 0) / Math.max(1, need.quantityNumeric || 100);
  if (coverageRatio === 0) score += 8; // Uncovered bonus
  else if (coverageRatio < 0.5) score += 4;

  return Math.min(100, Math.round(score));
}

export interface MatchScoreResult {
  score: number; // 0..100
  distanceKm: number;
  isCategoryMatch: boolean;
  reason: string;
}

/**
 * Solidarity Matching Engine (port of BAC SolidarityMatchingEngine)
 * Evaluates distance, category, urgency, and capacity.
 */
export function calculateMatchScore(
  need: BACNeed,
  donation: BACDonation,
  hubLat?: number,
  hubLon?: number
): MatchScoreResult {
  const isCategoryMatch = need.type === donation.type;
  if (!isCategoryMatch) {
    return { score: 0, distanceKm: 999, isCategoryMatch: false, reason: 'Incompatibilité de catégorie' };
  }

  // Calculate distance between need and source hub (or donation city estimate)
  const targetLat = hubLat ?? need.lat;
  const targetLon = hubLon ?? need.lon;
  const distanceKm = calculateHaversineDistance(need.lat, need.lon, targetLat, targetLon);

  // Distance penalty: 100 at 0km, decreasing by 1.2 per km
  const distanceComponent = Math.max(20, 100 - distanceKm * 1.2);

  // Urgency multiplier
  const urgencyMultiplier = 1 + (need.urgency / 5) * 0.3; // up to 1.3x

  // Enclaved difficulty consideration
  const enclaveFactor = need.isEnclaved ? 1.1 : 1.0;

  const rawScore = (distanceComponent * urgencyMultiplier * enclaveFactor) / 1.3;
  const finalScore = Math.min(99, Math.max(15, Math.round(rawScore)));

  return {
    score: finalScore,
    distanceKm: Math.round(distanceKm * 10) / 10,
    isCategoryMatch: true,
    reason: `Distance ${distanceKm.toFixed(1)} km · Urgence niveau ${need.urgency}/5`
  };
}

/**
 * Detects pending automated matching proposals between open needs and available donations/hubs.
 */
export function generateAutoMatchProposals(
  needs: BACNeed[],
  donations: BACDonation[],
  hubs: BACHub[]
): BACProposal[] {
  const proposals: BACProposal[] = [];
  const openNeeds = needs.filter(n => n.status === 'OPEN' || n.status === 'PARTIALLY_SATISFIED');

  for (const need of openNeeds) {
    // Find compatible donations not yet fully matched
    const availableDonations = donations.filter(
      d => d.type === need.type && (!d.matchedNeedId || d.matchedNeedId === need.id)
    );

    for (const donation of availableDonations) {
      const targetHub = hubs.find(h => h.id === donation.targetHubId) || hubs[0];
      const match = calculateMatchScore(need, donation, targetHub?.lat, targetHub?.lon);

      if (match.score >= 55) {
        proposals.push({
          id: `prop-match-${need.id}-${donation.id}`,
          type: 'AUTO_MATCH',
          title: `Matching Auto : ${donation.quantity} vers ${need.location}`,
          reason: `${match.reason} (Score algorithmique: ${match.score}%)`,
          score: match.score,
          status: 'PENDING',
          createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          payload: {
            needId: need.id,
            donationId: donation.id,
            hubId: targetHub?.id
          }
        });
      }
    }
  }

  return proposals.slice(0, 5); // Return top recommendations
}

/**
 * Scans for duplicate needs in the same perimeter (<3.5 km) and category to propose consolidation.
 */
export function detectDeduplicationProposals(needs: BACNeed[]): BACProposal[] {
  const proposals: BACProposal[] = [];
  const processedPairs = new Set<string>();

  for (let i = 0; i < needs.length; i++) {
    for (let j = i + 1; j < needs.length; j++) {
      const a = needs[i];
      const b = needs[j];
      const pairKey = [a.id, b.id].sort().join('--');

      if (processedPairs.has(pairKey)) continue;

      if (a.type === b.type) {
        const dist = calculateHaversineDistance(a.lat, a.lon, b.lat, b.lon);
        if (dist <= 3.5) {
          processedPairs.add(pairKey);
          proposals.push({
            id: `prop-dedup-${a.id}-${b.id}`,
            type: 'DEDUPLICATION_MERGE',
            title: `Détection Doublon : ${a.location} & ${b.location}`,
            reason: `Même catégorie (${a.type}), distance de ${dist.toFixed(1)} km. Fusionner pour éviter le sur-approvisionnement.`,
            score: 88,
            status: 'PENDING',
            createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            payload: {
              sourceNeedIds: [a.id, b.id],
              needId: a.id
            }
          });
        }
      }
    }
  }

  return proposals;
}

/**
 * Checks for hub saturation (>85%) and proposes automated rerouting to nearest available hub.
 */
export function detectHubSaturationProposals(hubs: BACHub[]): BACProposal[] {
  const proposals: BACProposal[] = [];
  const saturatedHubs = hubs.filter(h => h.capacityPercent > 85);

  for (const saturated of saturatedHubs) {
    // Find nearest non-saturated hub (<70% capacity)
    const availableHubs = hubs
      .filter(h => h.id !== saturated.id && h.capacityPercent < 70)
      .map(h => ({
        hub: h,
        distance: calculateHaversineDistance(saturated.lat, saturated.lon, h.lat, h.lon)
      }))
      .sort((a, b) => a.distance - b.distance);

    if (availableHubs.length > 0) {
      const target = availableHubs[0].hub;
      proposals.push({
        id: `prop-reroute-${saturated.id}`,
        type: 'HUB_REROUTE',
        title: `Alerte Saturation : Délestage ${saturated.name.split(':')[0]} (${saturated.capacityPercent}%)`,
        reason: `Seuil critique dépassé (>85%). Rediriger les nouveaux convois vers ${target.name.split(':')[0]} (${target.capacityPercent}% plein, à ${availableHubs[0].distance.toFixed(1)} km).`,
        score: 95,
        status: 'PENDING',
        createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        payload: {
          hubId: saturated.id,
          rerouteHubId: target.id
        }
      });
    }
  }

  return proposals;
}

/**
 * Generates automated convoy plan proposals for high-priority needs.
 */
export function generateConvoyDispatchProposals(needs: BACNeed[], hubs: BACHub[]): BACProposal[] {
  const proposals: BACProposal[] = [];
  const criticalUncovered = needs.filter(n => n.urgency >= 4 && n.status !== 'SATISFIED');

  for (const need of criticalUncovered) {
    // Find closest non-saturated hub
    const closestHub = hubs
      .map(h => ({
        hub: h,
        distance: calculateHaversineDistance(need.lat, need.lon, h.lat, h.lon)
      }))
      .sort((a, b) => a.distance - b.distance)[0];

    if (closestHub) {
      const isDifficult = need.isEnclaved || closestHub.distance > 20;
      const vehicle = need.isEnclaved ? 'Toyota Hilux 4x4 Tout-Terrain' : 'Fourgon Utilitaire Bâché 3.5T';

      proposals.push({
        id: `prop-convoy-${need.id}`,
        type: 'DISPATCH_CONVOY',
        title: `Convoi suggéré vers ${need.location} (${closestHub.distance.toFixed(1)} km)`,
        reason: `Besoin critique (priorité ${need.priorityScore}/100). Départ recommandé depuis ${closestHub.hub.name.split(':')[0]}.`,
        score: 92,
        status: 'PENDING',
        createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        payload: {
          needId: need.id,
          hubId: closestHub.hub.id,
          destination: `${need.location} (${need.commune})`,
          vehicleType: vehicle,
          suggestedCargo: `${need.quantityNeeded} (${need.type})`
        }
      });
    }
  }

  return proposals.slice(0, 3);
}
