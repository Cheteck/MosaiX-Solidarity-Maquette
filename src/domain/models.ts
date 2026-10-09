/**
 * Solidarity Core Domain Models & BAC (@apps/solidarity) Contracts
 * Unifies taxonomy between maquette and BAC incident management system.
 */

export type BACIncidentType = 
  | 'FIRE'
  | 'EARTHQUAKE'
  | 'FLOOD'
  | 'COLD_WAVE'
  | 'DISPLACED_PERSONS'
  | 'EPIDEMIC';

export type BACIncidentSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
export type BACIncidentStatus = 'DECLARED' | 'ACTIVE' | 'CONTAINED' | 'RESOLVED';

export type BACNeedType = 
  | 'MEDICAL'
  | 'WATER'
  | 'FOOD'
  | 'SHELTER'
  | 'HYGIENE'
  | 'LIVESTOCK'
  | 'EQUIPMENT'
  | 'SEARCH_AND_RESCUE'
  | 'CLOTHING';

export type BACNeedStatus = 'OPEN' | 'MATCHED' | 'PARTIALLY_SATISFIED' | 'SATISFIED';
export type BACDonationStatus = 'INTENT' | 'HUB_RECEIVED' | 'IN_TRANSIT' | 'DISTRIBUTED';
export type BACMissionStatus = 'CREATED' | 'IN_TRANSIT' | 'DISTRIBUTING' | 'DELIVERED' | 'COMPLETED';

// Taxonomic conversion tables
export const TAXONOMY_MAP = {
  toBACIncidentType: (type: string): BACIncidentType => {
    switch (type) {
      case 'wildfire': return 'FIRE';
      case 'earthquake': return 'EARTHQUAKE';
      case 'flood': return 'FLOOD';
      case 'snowstorm': return 'COLD_WAVE';
      case 'humanitarian': return 'DISPLACED_PERSONS';
      case 'epidemic': return 'EPIDEMIC';
      default: return 'FIRE';
    }
  },
  fromBACIncidentType: (bacType: BACIncidentType): string => {
    switch (bacType) {
      case 'FIRE': return 'wildfire';
      case 'EARTHQUAKE': return 'earthquake';
      case 'FLOOD': return 'flood';
      case 'COLD_WAVE': return 'snowstorm';
      case 'DISPLACED_PERSONS': return 'humanitarian';
      case 'EPIDEMIC': return 'epidemic';
    }
  },
  toBACNeedType: (cat: string): BACNeedType => {
    switch (cat) {
      case 'medical': return 'MEDICAL';
      case 'water': return 'WATER';
      case 'food': return 'FOOD';
      case 'shelter': return 'SHELTER';
      case 'hygiene': return 'HYGIENE';
      case 'livestock': return 'LIVESTOCK';
      case 'equipment': return 'EQUIPMENT';
      case 'rescue': return 'SEARCH_AND_RESCUE';
      case 'clothing': return 'CLOTHING';
      default: return 'MEDICAL';
    }
  },
  fromBACNeedType: (bacCat: BACNeedType): string => {
    switch (bacCat) {
      case 'MEDICAL': return 'medical';
      case 'WATER': return 'water';
      case 'FOOD': return 'food';
      case 'SHELTER': return 'shelter';
      case 'HYGIENE': return 'hygiene';
      case 'LIVESTOCK': return 'livestock';
      case 'EQUIPMENT': return 'equipment';
      case 'SEARCH_AND_RESCUE': return 'rescue';
      case 'CLOTHING': return 'clothing';
    }
  }
};

export interface BACIncident {
  id: string;
  type: BACIncidentType;
  name: string;
  nameAr: string;
  wilayaCode: string; // e.g. "18" (Jijel), "43" (Mila)
  communeCodeONS: string;
  geoZone: string;
  status: BACIncidentStatus;
  severity: BACIncidentSeverity;
  lat: number;
  lon: number;
  weatherConditions: string;
  evacuatedPersonsCount: number;
  primaryNeedsSummary: string;
  createdAt: string;
}

export interface BACNeed {
  id: string;
  incidentId: string;
  type: BACNeedType;
  title: string;
  titleAr: string;
  status: BACNeedStatus;
  urgency: 1 | 2 | 3 | 4 | 5; // 5 = critical danger to life
  priorityScore: number;      // Calculated by rules engine (0..100)
  quantityNeeded: string;
  quantityNumeric: number;
  quantityCoveredNumeric: number;
  unit: string;
  location: string;
  commune: string;
  wilayaCode: string;
  lat: number;
  lon: number;
  isEnclaved: boolean;
  beneficiaryHash: string; // Pseudonymized RGPD hash (e.g. "BENEF-7F3A9C")
  householdSize: number;
  createdAt: string;
  mergedFromNeedIds?: string[];
}

export interface BACDonation {
  id: string;
  incidentId: string;
  trackingCode: string;    // e.g. "DZ-18-2026-0042"
  donorHash: string;       // e.g. "DONOR-A98C"
  donorDisplayName: string;
  donorCity: string;
  type: BACNeedType;
  description: string;
  quantity: string;
  quantityNumeric: number;
  targetHubId: string;
  status: BACDonationStatus;
  matchedNeedId?: string;
  progressPercent: number;
  createdAt: string;
  updatedAt: string;
}

export interface BACHubStockItem {
  type: BACNeedType;
  name: string;
  currentStock: number;
  maxCapacity: number;
  unit: string;
  isCriticalLow: boolean;
  isSaturated: boolean;
}

export interface BACHub {
  id: string;
  name: string;
  commune: string;
  wilayaCode: string;
  lat: number;
  lon: number;
  capacityPercent: number;
  isSaturated: boolean; // >85% capacity threshold
  inventory: BACHubStockItem[];
  movementsCount: number;
}

export interface BACMission {
  id: string;
  code: string;            // e.g. "CONVOY-DZ-18-07"
  incidentId: string;
  status: BACMissionStatus;
  departureHubId: string;
  destinationName: string;
  destCommune: string;
  wilayaCode: string;
  lat: number;
  lon: number;
  distanceKm: number;
  difficulty: 'accessible' | 'piste_4x4' | 'degraded_road' | 'snowbound' | 'flooded_path';
  vehicleType: string;
  cargoSummary: string;
  volunteersCount: number;
  leadVolunteer: string;
  checklist: Array<{ id: string; text: string; done: boolean }>;
  eta: string;
  startedAt: string;
  proofDelivered?: {
    signatureHash: string;
    photoGeoHash: string;
    timestamp: string;
  };
  auditHash: string;
}

// Proposals Queue (Deterministic Rules & LLM Recommendations with Human-in-the-Loop)
export type BACProposalType = 
  | 'AUTO_MATCH'
  | 'DISPATCH_CONVOY'
  | 'DEDUPLICATION_MERGE'
  | 'HUB_REROUTE';

export interface BACProposal {
  id: string;
  type: BACProposalType;
  title: string;
  reason: string;
  score: number; // 0..100 confidence
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  createdAt: string;
  payload: {
    needId?: string;
    donationId?: string;
    hubId?: string;
    rerouteHubId?: string;
    sourceNeedIds?: string[];
    suggestedCargo?: string;
    vehicleType?: string;
    destination?: string;
  };
}

// Merkle Audit Block
export interface MerkleAuditBlock {
  index: number;
  timestamp: string;
  action: string;
  entityId: string;
  actor: string;
  prevHash: string;
  hash: string;
  dataSummary: string;
}
