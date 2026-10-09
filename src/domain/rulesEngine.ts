/**
 * Deterministic Rules Engine for Solidarity (@apps/solidarity)
 * Strictly aligned with apps/solidarity/responsibilities.md:
 * - §2.1 Signalements non destructifs & Déduplication prudente
 * - §2.2 Besoins explicables (gravité, déficit, confiance) & Compteurs stricts (distributed/requested)
 * - §2.3/§2.4/§8 Ressources et stocks sûrs (available = physical - reserved, pas de sur-allocation, idempotence)
 * - §2.6/§7.4 Bénévoles capacité opérationnelle (matching en 2 étapes, éliminatoire puis optimisation, pas de GPS continu)
 * - §2.7/§2.9 Preuves proportionnées & Horodatages stricts
 */

import { 
  BACNeed, 
  BACDonation, 
  BACHub, 
  BACProposal, 
  BACNeedType, 
  BACIncident,
  NeedPriorityAssessment,
  ResourceStock,
  NeedAllocation,
  DistributionRecord,
  ProofLevel,
  VolunteerProfile,
  VolunteerMatchEvaluation,
  MissionAssignment,
  assertUnitsCompatible,
  areUnitsCompatible
} from './models';

export { areUnitsCompatible };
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

export function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

/**
 * 1. Besoins explicables (§2.2)
 * Évalue la priorité selon 3 composantes transparentes :
 * - Gravité (1-5) : vital / intégrité physique / risque immédiat
 * - Déficit (1-5) : proportion restant à couvrir
 * - Confiance (1-5) : fiabilité et confirmation de la source
 * RÈGLE D'OR : Un besoin vital non vérifié déclenche verifyUrgently=true et n'est JAMAIS déclassé silencieusement.
 */
export function assessNeedPriority(params: {
  category: BACNeedType | string;
  requested: number;
  distributed: number;
  remaining?: number;
  urgency?: number;
  isEnclaved?: boolean;
  verifiedAt?: string;
  trustScore?: number;
  source?: string;
}): NeedPriorityAssessment {
  const { category, requested, distributed, urgency = 3, isEnclaved = false, verifiedAt, trustScore } = params;
  const reasons: string[] = [];

  // A. Évaluation de la Gravité (1-5)
  let gravity: 1 | 2 | 3 | 4 | 5 = 3;
  const cat = typeof category === 'string' ? category.toUpperCase() : category;
  const isVital = ['MEDICAL', 'WATER', 'SEARCH_AND_RESCUE', 'SHELTER'].includes(cat) || urgency >= 4;

  if (cat === 'SEARCH_AND_RESCUE') {
    gravity = 5;
    reasons.push('Sauvetage & mise en sécurité : danger létal immédiat (gravité 5/5)');
  } else if (cat === 'MEDICAL') {
    gravity = urgency >= 4 ? 5 : 4;
    reasons.push(`Médical d'urgence : polytraumatisme / grands brûlés (gravité ${gravity}/5)`);
  } else if (cat === 'WATER') {
    gravity = urgency >= 4 ? 5 : 4;
    reasons.push(`Accès à l'eau potable critique pour la survie (gravité ${gravity}/5)`);
  } else if (cat === 'SHELTER') {
    gravity = 4;
    reasons.push('Abris & tentes face aux intempéries sévères (gravité 4/5)');
  } else if (urgency >= 4) {
    gravity = 4;
    reasons.push(`Urgence opérationnelle déclarée niveau ${urgency}/5`);
  } else {
    gravity = 2;
    reasons.push(`Besoin logistique d'accompagnement (gravité 2/5)`);
  }

  if (isEnclaved) {
    reasons.push('Zone enclavée / accès dégradé : sur-risque d’isolement');
  }

  // B. Évaluation du Déficit (1-5)
  const remaining = Math.max(0, requested - distributed);
  const uncoveredRatio = requested > 0 ? remaining / requested : 0;
  let deficit: 1 | 2 | 3 | 4 | 5 = 1;

  if (uncoveredRatio >= 0.99) {
    deficit = 5;
    reasons.push(`Déficit total : 0% distribué sur ${requested} requis (déficit 5/5)`);
  } else if (uncoveredRatio >= 0.70) {
    deficit = 4;
    reasons.push(`Déficit sévère : ${Math.round(uncoveredRatio * 100)}% restant à acheminer (déficit 4/5)`);
  } else if (uncoveredRatio >= 0.40) {
    deficit = 3;
    reasons.push(`Déficit moyen : ${Math.round(uncoveredRatio * 100)}% restant à acheminer (déficit 3/5)`);
  } else if (uncoveredRatio > 0.05) {
    deficit = 2;
    reasons.push(`Déficit résiduel : ${Math.round(uncoveredRatio * 100)}% restant (déficit 2/5)`);
  } else {
    deficit = 1;
    reasons.push('Besoin quasi couvert ou satisfait (déficit 1/5)');
  }

  // C. Évaluation de la Confiance (1-5)
  let confidence: 1 | 2 | 3 | 4 | 5 = 2;
  const isVerified = Boolean(verifiedAt);

  if (isVerified && (trustScore ?? 4) >= 4) {
    confidence = 5;
    reasons.push(`Source certifiée et vérifiée sur place le ${verifiedAt} (confiance 5/5)`);
  } else if (isVerified) {
    confidence = 4;
    reasons.push('Signalement vérifié par agent de coordination (confiance 4/5)');
  } else if (trustScore && trustScore >= 3) {
    confidence = 3;
    reasons.push('Signalement par relai local connu, vérification formelle en attente (confiance 3/5)');
  } else {
    confidence = 2;
    reasons.push('Signalement non encore vérifié sur le terrain (confiance 2/5)');
  }

  // RÈGLE D'OR (§2.2): Vital non vérifié => verifyUrgently=true
  const verifyUrgently = isVital && !isVerified;
  if (verifyUrgently) {
    reasons.push('⚠️ ALERTE VITALE NON VÉRIFIÉE : Vérification terrain requise en urgence absolue (pas de déclassement)');
  }

  return {
    gravity,
    deficit,
    confidence,
    reasons,
    verifyUrgently
  };
}

/**
 * Calcul du score de priorité transparent (0..100) pour l'ordre de tri de l'interface.
 * Dérivé directement de assessNeedPriority, sans boîte noire.
 */
export function computeNeedPriorityScore(need: {
  urgency?: number;
  isEnclaved?: boolean;
  quantityCoveredNumeric?: number;
  quantityNumeric?: number;
  requested?: number;
  distributed?: number;
  category?: string;
  verifiedAt?: string;
}): number {
  const req = need.requested ?? need.quantityNumeric ?? 100;
  const dist = need.distributed ?? need.quantityCoveredNumeric ?? 0;
  
  const assessment = assessNeedPriority({
    category: (need.category as BACNeedType) || 'MEDICAL',
    requested: req,
    distributed: dist,
    urgency: need.urgency,
    isEnclaved: need.isEnclaved,
    verifiedAt: need.verifiedAt
  });

  // Base gravité (1-5 -> 20-60) + déficit (1-5 -> 10-30) + bonus enclave (10)
  let score = assessment.gravity * 12 + assessment.deficit * 6;
  if (need.isEnclaved) score += 10;
  if (assessment.verifyUrgently) score += 10; // Priorisation pour inspection immédiate

  return Math.min(100, Math.max(10, Math.round(score)));
}

/**
 * Registre d'Idempotence en mémoire (§8)
 * Empêche le rejeu de requêtes de distribution ou d'allocation avec la même clé.
 */
class IdempotencyRegistry {
  private executedKeys = new Map<string, { timestamp: string; result: any }>();

  public has(key: string): boolean {
    return this.executedKeys.has(key);
  }

  public get(key: string) {
    return this.executedKeys.get(key);
  }

  public record(key: string, result: any) {
    this.executedKeys.set(key, {
      timestamp: new Date().toISOString(),
      result
    });
  }

  public clear() {
    this.executedKeys.clear();
  }
}

export const globalIdempotencyRegistry = new IdempotencyRegistry();

/**
 * 3. Ressources et Stocks Sûrs (§2.3, §2.4, §8)
 * Invariant : available = physical - reserved.
 * Refuse formellement toute sur-allocation.
 */
export interface SafeAllocationResult {
  success: boolean;
  allocation?: NeedAllocation;
  updatedStock?: ResourceStock;
  error?: string;
  alreadyProcessed?: boolean;
}

export function allocateStockSafely(
  stock: ResourceStock,
  requestedQuantity: number,
  requestedUnit: string,
  needId: string,
  idempotencyKey: string
): SafeAllocationResult {
  // Idempotence check
  if (globalIdempotencyRegistry.has(idempotencyKey)) {
    const existing = globalIdempotencyRegistry.get(idempotencyKey)!;
    return {
      success: true,
      allocation: existing.result.allocation,
      updatedStock: stock,
      alreadyProcessed: true
    };
  }

  // A. Guard compatibilité unités
  try {
    assertUnitsCompatible(stock.unit, requestedUnit, 'Allocation stock');
  } catch (err: any) {
    return { success: false, error: err.message };
  }

  if (requestedQuantity <= 0) {
    return { success: false, error: 'Quantité à allouer invalide (doit être > 0).' };
  }

  // B. Guard sur-allocation (§2.3)
  const currentAvailable = stock.physical - stock.reserved;
  if (requestedQuantity > currentAvailable) {
    return {
      success: false,
      error: `Sur-allocation refusée (§2.3) : disponible ${currentAvailable} ${stock.unit}, demande ${requestedQuantity} ${stock.unit}. Impossible de réserver.`
    };
  }

  // C. Mise à jour atomique du stock
  const newReserved = stock.reserved + requestedQuantity;
  const updatedStock: ResourceStock = {
    ...stock,
    reserved: newReserved,
    available: stock.physical - newReserved,
    lastMovedAt: new Date().toISOString()
  };

  const allocation: NeedAllocation = {
    id: `alloc-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    needId,
    stockId: stock.id,
    hubId: stock.hubId,
    quantity: requestedQuantity,
    unit: stock.unit,
    status: 'CONFIRMED',
    createdAt: new Date().toISOString(),
    idempotencyKey
  };

  globalIdempotencyRegistry.record(idempotencyKey, { allocation, updatedStock });

  return {
    success: true,
    allocation,
    updatedStock
  };
}

/**
 * Confirmation de Distribution sécurisée (§2.7, §8)
 * Décrémente le stock physique et réservé.
 * Preuve minimale par défaut ; justification obligatoire si preuve renforcée.
 */
export interface SafeDistributionResult {
  success: boolean;
  distributionRecord?: DistributionRecord;
  updatedStock?: ResourceStock;
  error?: string;
  alreadyProcessed?: boolean;
}

export function confirmDistributionSafely(params: {
  stock?: ResourceStock;
  needId: string;
  quantity: number;
  unit: string;
  proofType: ProofLevel;
  proofJustification?: string;
  beneficiaryAcknowledgment: string;
  actor: string;
  idempotencyKey: string;
  isCorrection?: boolean;
  correctedRecordId?: string;
  correctionReason?: string;
}): SafeDistributionResult {
  const { 
    stock, needId, quantity, unit, proofType, proofJustification,
    beneficiaryAcknowledgment, actor, idempotencyKey, isCorrection,
    correctedRecordId, correctionReason
  } = params;

  // Idempotence check
  if (globalIdempotencyRegistry.has(idempotencyKey)) {
    const existing = globalIdempotencyRegistry.get(idempotencyKey)!;
    return {
      success: true,
      distributionRecord: existing.result.distributionRecord,
      updatedStock: stock,
      alreadyProcessed: true
    };
  }

  // Preuve proportionnée (§2.7) : Signature/Photo nécessite obligatoirement une justification
  if (proofType !== 'MINIMAL_ATTESTATION' && (!proofJustification || proofJustification.trim().length < 5)) {
    return {
      success: false,
      error: `Preuve proportionnée (§2.7) : Le mode ${proofType} exige une justification écrite formelle motivant la collecte de données sensibles.`
    };
  }

  let updatedStock = stock;
  if (stock) {
    assertUnitsCompatible(stock.unit, unit, 'Confirmation distribution');
    if (quantity > stock.physical) {
      return {
        success: false,
        error: `Distribution impossible : stock physique insuffisant (${stock.physical} ${stock.unit} < ${quantity} ${unit}).`
      };
    }

    const newPhysical = Math.max(0, stock.physical - quantity);
    const newReserved = Math.max(0, stock.reserved - quantity);
    updatedStock = {
      ...stock,
      physical: newPhysical,
      reserved: newReserved,
      available: newPhysical - newReserved,
      lastMovedAt: new Date().toISOString()
    };
  }

  const record: DistributionRecord = {
    id: `dist-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    needId,
    quantity,
    unit,
    distributedAt: new Date().toISOString(),
    actor,
    proofType,
    proofJustification,
    beneficiaryAcknowledgment,
    idempotencyKey,
    isCorrection,
    correctedRecordId,
    correctionReason
  };

  globalIdempotencyRegistry.record(idempotencyKey, { distributionRecord: record, updatedStock });

  return {
    success: true,
    distributionRecord: record,
    updatedStock
  };
}

/**
 * 4. Bénévoles : Capacité Opérationnelle & Matching en 2 Étapes (§2.6, §7.4)
 * Étape 1 : Critères éliminatoires stricts (disponibilité, repos obligatoire, charge max, briefing validé, restrictions)
 * Étape 2 : Optimisation expliquée (adéquation compétences, balance fatigue, adéquation véhicule).
 * INTERDICTION FORMELLE : Aucun GPS continu (§2.6), pointages discrets seuls autorisés.
 */
export function matchVolunteerForMission(
  volunteer: VolunteerProfile,
  mission: {
    crisisType: string;
    difficulty: string;
    requiredSkill?: string;
    isHighRisk?: boolean;
  }
): VolunteerMatchEvaluation {
  const eliminationReasons: string[] = [];

  // --- ÉTAPE 1 : CRITÈRES ÉLIMINATOIRES ---
  // A. Disponibilité
  if (volunteer.availability === 'UNAVAILABLE') {
    eliminationReasons.push('Bénévole déclaré non disponible actuellement');
  } else if (volunteer.availability === 'RESTING') {
    eliminationReasons.push('Période de repos physiologique obligatoire active (§2.6)');
  } else if (volunteer.availability === 'DEPLOYED') {
    eliminationReasons.push('Déjà engagé sur une mission active');
  }

  // B. Capacité hebdomadaire
  if (volunteer.currentActiveMissionsCount >= volunteer.maxMissionsPerWeek) {
    eliminationReasons.push(`Plafond de charge hebdomadaire atteint (${volunteer.currentActiveMissionsCount}/${volunteer.maxMissionsPerWeek} missions)`);
  }

  // C. Briefing obligatoire (§2.6)
  const briefed = volunteer.briefedCrisisTypes || [];
  if (!briefed.includes(mission.crisisType)) {
    eliminationReasons.push(`Briefing obligatoire manquant pour le risque "${mission.crisisType}" (§2.6 : pas d'affectation sans prérequis)`);
  }

  // D. Restrictions opérationnelles (§7.4)
  if (mission.crisisType === 'wildfire' && volunteer.restrictionsOperationnelles.some(r => r.includes('FUMEE') || r.includes('ASTHME'))) {
    eliminationReasons.push('Contre-indication médicale formelle : exposition aux fumées d’incendie proscrite');
  }
  if (mission.difficulty === 'piste_4x4' && volunteer.mobility === 'PIED') {
    eliminationReasons.push('Incompatibilité mobilité : accès piste 4x4 isolé avec profil pédestre seul');
  }

  // S'il y a un motif éliminatoire, on arrête immédiatement l'éligibilité
  if (eliminationReasons.length > 0) {
    return {
      volunteer,
      eligible: false,
      eliminationReasons,
      optimizationScore: 0,
      scoreDetails: { skillMatchScore: 0, fatigueWorkloadScore: 0, mobilityFitScore: 0 },
      explanation: `Éliminé à l'étape 1 : ${eliminationReasons.join(' · ')}`
    };
  }

  // --- ÉTAPE 2 : OPTIMISATION EXPLIQUÉE ---
  // 1. Adéquation compétences (poids 45%)
  let skillMatchScore = 60;
  if (mission.requiredSkill) {
    if (volunteer.skillsVerified.includes(mission.requiredSkill)) {
      skillMatchScore = 100; // Certifié & vérifié
    } else if (volunteer.skillsDeclared.includes(mission.requiredSkill)) {
      skillMatchScore = 80;  // Déclaré
    } else {
      skillMatchScore = 30;
    }
  }

  // 2. Équilibre fatigue & charge (poids 35%)
  const loadRatio = volunteer.currentActiveMissionsCount / Math.max(1, volunteer.maxMissionsPerWeek);
  const fatigueWorkloadScore = Math.round((1 - loadRatio) * 100);

  // 3. Adéquation mobilité & terrain (poids 20%)
  let mobilityFitScore = 70;
  if (mission.difficulty === 'piste_4x4' && volunteer.mobility === '4X4') mobilityFitScore = 100;
  else if (volunteer.mobility === 'VEHICULE_LEGER') mobilityFitScore = 80;

  const totalScore = Math.round(
    skillMatchScore * 0.45 +
    fatigueWorkloadScore * 0.35 +
    mobilityFitScore * 0.20
  );

  const explanation = `Éligible (Étape 1 validée). Score d’adéquation : ${totalScore}/100. Compétences : ${skillMatchScore}%, Fraîcheur opérationnelle : ${fatigueWorkloadScore}%, Mobilité terrain : ${mobilityFitScore}%. Distance non dominante (§2.6).`;

  return {
    volunteer,
    eligible: true,
    eliminationReasons: [],
    optimizationScore: totalScore,
    scoreDetails: {
      skillMatchScore,
      fatigueWorkloadScore,
      mobilityFitScore
    },
    explanation
  };
}

export interface MatchScoreResult {
  score: number; // 0..100
  distanceKm: number;
  isCategoryMatch: boolean;
  reason: string;
}

/**
 * Solidarity Matching Engine (port BAC SolidarityMatchingEngine)
 * Évalue distance, urgence, compatibilité catégorie et enclavement.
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

  const targetLat = hubLat ?? need.lat;
  const targetLon = hubLon ?? need.lon;
  const distanceKm = calculateHaversineDistance(need.lat, need.lon, targetLat, targetLon);

  const distanceComponent = Math.max(20, 100 - distanceKm * 1.2);
  const urgencyMultiplier = 1 + (need.urgency / 5) * 0.3;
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
 * Propose des matchings automatiques validables par l'humain.
 */
export function generateAutoMatchProposals(
  needs: BACNeed[],
  donations: BACDonation[],
  hubs: BACHub[]
): BACProposal[] {
  const proposals: BACProposal[] = [];
  const openNeeds = needs.filter(n => n.status === 'OPEN' || n.status === 'PARTIALLY' || n.status === 'PARTIALLY_SATISFIED');

  for (const need of openNeeds) {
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

  return proposals.slice(0, 5);
}

/**
 * 2. Signalements non destructifs & Déduplication prudente (§2.1)
 * La déduplication propose des regroupements sans jamais détruire les signalements d'origine.
 * En cas de contradiction forte (ex: quantités divergentes > 70%), propose une vérification humaine au lieu de fusionner.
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

          // Vérifier contradiction potentielle
          const ratio = Math.max(a.requested, b.requested) / Math.max(1, Math.min(a.requested, b.requested));
          const hasContradiction = ratio > 2.5;

          if (hasContradiction) {
            proposals.push({
              id: `prop-contradiction-${a.id}-${b.id}`,
              type: 'VERIFY_NEED_URGENT',
              title: `Contradiction de signalement (§2.1) : ${a.location} vs ${b.location}`,
              reason: `Écart de quantité important (${a.requested} ${a.unit} vs ${b.requested} ${b.unit}) à ${dist.toFixed(1)} km. La règle interdit la fusion automatique : vérification terrain demandée.`,
              score: 95,
              status: 'PENDING',
              createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              payload: {
                sourceNeedIds: [a.id, b.id],
                needId: a.id
              }
            });
          } else {
            proposals.push({
              id: `prop-dedup-${a.id}-${b.id}`,
              type: 'DEDUPLICATION_MERGE',
              title: `Détection Doublon : ${a.location} & ${b.location}`,
              reason: `Signalements cohérents dans la même zone (${dist.toFixed(1)} km). Proposer regroupement non-destructif (§2.1).`,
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
  }

  return proposals;
}

/**
 * Détection de saturation des hubs (>85%) et délestage automatique.
 */
export function detectHubSaturationProposals(hubs: BACHub[]): BACProposal[] {
  const proposals: BACProposal[] = [];
  const saturatedHubs = hubs.filter(h => h.capacityPercent > 85);

  for (const saturated of saturatedHubs) {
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
        reason: `Seuil critique dépassé (>85%). Rediriger les flux vers ${target.name.split(':')[0]} (${target.capacityPercent}% plein, à ${availableHubs[0].distance.toFixed(1)} km).`,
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
 * Générateur de convois pour besoins prioritaires.
 */
export function generateConvoyDispatchProposals(needs: BACNeed[], hubs: BACHub[]): BACProposal[] {
  const proposals: BACProposal[] = [];
  const criticalUncovered = needs.filter(n => n.urgency >= 4 && n.status !== 'SATISFIED');

  for (const need of criticalUncovered) {
    const closestHub = hubs
      .map(h => ({
        hub: h,
        distance: calculateHaversineDistance(need.lat, need.lon, h.lat, h.lon)
      }))
      .sort((a, b) => a.distance - b.distance)[0];

    if (closestHub) {
      const vehicle = need.isEnclaved ? 'Toyota Hilux 4x4 Tout-Terrain' : 'Fourgon Utilitaire Bâché 3.5T';

      proposals.push({
        id: `prop-convoy-${need.id}`,
        type: 'DISPATCH_CONVOY',
        title: `Convoi suggéré vers ${need.location} (${closestHub.distance.toFixed(1)} km)`,
        reason: `Besoin prioritaire (gravité ${need.priorityAssessment?.gravity || 4}/5). Départ recommandé depuis ${closestHub.hub.name.split(':')[0]}.`,
        score: 92,
        status: 'PENDING',
        createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        payload: {
          needId: need.id,
          hubId: closestHub.hub.id,
          destination: `${need.location} (${need.commune})`,
          vehicleType: vehicle,
          suggestedCargo: `${need.quantityNeeded || `${need.requested} ${need.unit}`} (${need.type})`
        }
      });
    }
  }

  return proposals.slice(0, 3);
}
