/**
 * Solidarity Core Domain Models & BAC (@apps/solidarity) Contracts
 * Strictly aligned with apps/solidarity/responsibilities.md (§2, §7, §8, §10).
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

/**
 * Need Status according to responsibilities.md §2.2
 */
export type BACNeedStatus = 
  | 'OPEN' 
  | 'MATCHED' 
  | 'PARTIALLY' 
  | 'PARTIALLY_SATISFIED' // Backwards compatibility alias
  | 'SATISFIED' 
  | 'CLOSED' 
  | 'EXPIRED' 
  | 'REOPENED';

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

/**
 * Unit Homogeneity and Incompatible Unit Guard (§2.2)
 * Interdiction stricte de fusionner ou d'additionner des unités hétérogènes.
 */
export function normalizeUnit(unit: string): string {
  return unit.trim().toLowerCase();
}

export function areUnitsCompatible(unitA: string, unitB: string): boolean {
  const normA = normalizeUnit(unitA);
  const normB = normalizeUnit(unitB);
  if (normA === normB) return true;

  const volumeUnits = ['l', 'litre', 'litres', 'm3'];
  const massUnits = ['kg', 'kilo', 'kilogrammes', 'tonnes'];
  const countUnits = ['unites', 'unités', 'kits', 'lots', 'tentes', 'couvertures', 'boîtes', 'boites', 'rations', 'colis'];

  if (volumeUnits.includes(normA) && volumeUnits.includes(normB)) return true;
  if (massUnits.includes(normA) && massUnits.includes(normB)) return true;
  if (countUnits.includes(normA) && countUnits.includes(normB)) return true;

  return false;
}

export function assertUnitsCompatible(unitA: string, unitB: string, context?: string): void {
  if (!areUnitsCompatible(unitA, unitB)) {
    throw new Error(
      `Incompatibilité d'unités détectée [${context || 'opération'}]: impossible d'additionner ou transférer '${unitA}' avec '${unitB}'. Rejet strict (§2.2).`
    );
  }
}

/**
 * 1. Besoins explicables et compteurs (§2.2)
 * Pas de score opaque : décomposition en (gravité, déficit, confiance)
 * Un besoin vital non vérifié déclenche verifyUrgently=true et n'est JAMAIS déclassé silencieusement.
 */
export interface NeedPriorityAssessment {
  gravity: 1 | 2 | 3 | 4 | 5;    // Menace sur la vie / intégrité physique
  deficit: 1 | 2 | 3 | 4 | 5;    // Écart entre demandé et distribué
  confidence: 1 | 2 | 3 | 4 | 5; // Fiabilité de la source terrain
  reasons: string[];             // Explications transparentes en langage clair
  verifyUrgently: boolean;       // Vital non vérifié => alerte prioritaire immédiate
}

/**
 * 2. Signalements non destructifs (§2.1)
 * Chaque signalement brut est conservé avec sa source et son niveau de confiance.
 * La déduplication propose des regroupements sans jamais détruire les signalements d'origine.
 */
export interface NeedReport {
  id: string;
  source: string; // e.g. "Poste Médical Avancé Texenna", "Appel 14", "Croissant-Rouge"
  trust: 1 | 2 | 3 | 4 | 5;
  observedAt: string;
  location: string;
  category: BACNeedType | string;
  quantity: number;
  unit: string;
  details?: string;
  contact?: string;
  contradictionFlag?: boolean;
}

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

/**
 * BACNeed avec compteurs stricts (§2.2):
 * requested, reserved, inTransit, distributed, remaining
 * Couverture affichée = strictly distributed / requested (promesse et transit sans effet sur la couverture)
 */
export interface BACNeed {
  id: string;
  incidentId: string;
  type: BACNeedType;
  title: string;
  titleAr: string;
  status: BACNeedStatus;
  urgency: 1 | 2 | 3 | 4 | 5;
  
  // Besoins explicables (§2.2)
  priorityAssessment: NeedPriorityAssessment;
  priorityScore: number; // Score synthétique explicable (0..100) pour tri algorithmique

  // Compteurs stricts dans la même unité (§2.2)
  requested: number;
  reserved: number;
  inTransit: number;
  distributed: number;
  remaining: number; // requested - distributed (minimum 0)
  unit: string;

  // Signalements liés (§2.1)
  reportIds: string[];

  // Horodatages et cycle de vie (§2.2)
  reportedAt: string;
  verifiedAt?: string;
  updatedAt: string;
  reviewDueAt: string;
  expiresAt: string;

  // Localisation & Bénéficiaires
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

  // Backwards compatibility helpers
  quantityNeeded?: string;
  quantityNumeric?: number;
  quantityCoveredNumeric?: number;
}

/**
 * Règle de calcul de la couverture réelle selon §2.2:
 * "Couverture affichée = distributed/requested uniquement. Exemple test : 1000L demandés, 200L distribués => 20%, promesse+transit sans effet."
 */
export function calculateCoveragePercent(requested: number, distributed: number): number {
  if (requested <= 0) return 100;
  return Math.min(100, Math.round((distributed / requested) * 100));
}

/**
 * 3. Ressources et stocks sûrs (§2.3, §2.4, §8)
 * Séparation stricte : ResourceOffer / ResourceStock / NeedAllocation / Shipment / Distribution
 */
export interface ResourceOffer {
  id: string;
  source: string;
  contactHash: string;
  category: BACNeedType;
  description: string;
  quantity: number;
  unit: string;
  status: 'OFFERED' | 'VALIDATED' | 'REJECTED';
  createdAt: string;
}

export interface ResourceStock {
  id: string;
  hubId: string;
  category: BACNeedType;
  itemName: string;
  unit: string;
  physical: number;   // Stock physique effectivement présent dans l'entrepôt
  reserved: number;   // Stock réservé pour des allocations confirmées
  available: number;  // invariant: physical - reserved
  unusable: number;   // Stock détérioré / quarantaine
  lastMovedAt: string;
}

export interface NeedAllocation {
  id: string;
  needId: string;
  stockId: string;
  hubId: string;
  quantity: number;
  unit: string;
  status: 'PROPOSED' | 'CONFIRMED' | 'CANCELLED';
  createdAt: string;
  idempotencyKey: string;
}

export interface Shipment {
  id: string;
  code: string;
  departureHubId: string;
  destinationNeedId: string;
  allocationIds: string[];
  vehicleType: string;
  status: 'PREPARING' | 'IN_TRANSIT' | 'ARRIVED';
  dispatchedAt: string;
}

export type ProofLevel = 'MINIMAL_ATTESTATION' | 'SIGNATURE' | 'PHOTO_GEO';

export interface DistributionRecord {
  id: string;
  needId: string;
  shipmentId?: string;
  allocationId?: string;
  quantity: number;
  unit: string;
  distributedAt: string;
  actor: string;
  proofType: ProofLevel;
  proofJustification?: string; // Obligatoire si SIGNATURE ou PHOTO_GEO requis
  beneficiaryAcknowledgment: string; // Ex: Emargement simple ou code anonyme
  idempotencyKey: string;
  isCorrection?: boolean; // Signalement d'un correctif selon §2.7
  correctedRecordId?: string;
  correctionReason?: string;
}

/**
 * 4. Bénévoles et capacité opérationnelle (§2.6, §7.4)
 */
export type VolunteerAvailability = 'AVAILABLE' | 'RESTING' | 'DEPLOYED' | 'UNAVAILABLE';
export type VolunteerMobility = 'PIED' | 'VEHICULE_LEGER' | '4X4' | 'POIDS_LOURD';

export interface VolunteerProfile {
  id: string;
  refOpaque: string; // Pseudonyme non traçable (ex: "VOL-8491-DZ")
  displayNameMasked: string; // Ex: "Karim B. (Secouriste)"
  skillsDeclared: string[]; // Ex: ["PREMIERS_SECOURS", "CONDUITE_4X4"]
  skillsVerified: string[]; // Validés par le CRA ou Protection Civile
  availability: VolunteerAvailability;
  lastConfirmation: string; // Timestamp de dernière déclaration de dispo
  mobility: VolunteerMobility;
  restrictionsOperationnelles: string[]; // Ex: ["ASTHME_PAS_DE_FUMEE", "PAS_DE_PORT_CHARGE_LOURDE"]
  currentActiveMissionsCount: number;
  maxMissionsPerWeek: number;
  briefedCrisisTypes: string[]; // Ex: ["wildfire", "earthquake"]
}

export type AssignmentStatus = 'PROPOSEE' | 'ACCEPTEE' | 'REFUSEE' | 'ANNULEE' | 'EN_COURS' | 'TERMINEE';

export interface MissionAssignment {
  id: string;
  missionId: string;
  volunteerRefOpaque: string;
  status: AssignmentStatus;
  assignedAt: string;
  briefingConfirmed: boolean;
  prerequisValid: boolean;
  refusalReason?: string;
}

export interface MissionCheckIn {
  id: string;
  missionId: string;
  volunteerRefOpaque: string;
  timestamp: string;
  checkpointName: string; // Ex: "Passage Col de Texenna", "Arrivée Poste Avancé"
  statusOk: boolean;
  notes?: string;
  // Note: AUCUN GPS continu (§2.6), pointages discrets uniquement.
}

export interface VolunteerIncident {
  id: string;
  missionId: string;
  volunteerRefOpaque: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  description: string;
  reportedAt: string;
  accessRestricted: boolean; // Confidentialité RH opérationnelle (§7.4)
}

export interface VolunteerMatchEvaluation {
  volunteer: VolunteerProfile;
  eligible: boolean;
  eliminationReasons: string[];
  optimizationScore: number;
  scoreDetails: {
    skillMatchScore: number;
    fatigueWorkloadScore: number;
    mobilityFitScore: number;
  };
  explanation: string;
}

// Proposals Queue (Deterministic Rules & LLM Recommendations with Human-in-the-Loop)
export type BACProposalType = 
  | 'AUTO_MATCH'
  | 'DISPATCH_CONVOY'
  | 'DEDUPLICATION_MERGE'
  | 'HUB_REROUTE'
  | 'VERIFY_NEED_URGENT';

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
    allocationId?: string;
    idempotencyKey?: string;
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

export interface BACDonation {
  id: string;
  incidentId: string;
  trackingCode: string;
  donorHash: string;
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
  isSaturated: boolean;
  inventory: BACHubStockItem[];
  movementsCount: number;
}

export interface BACMission {
  id: string;
  code: string;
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

/**
 * 4. Équipes Opérationnelles (§2.6)
 * Équipes réutilisables mais ne valant jamais disponibilité permanente.
 */
export interface VolunteerTeam {
  id: string;
  name: string;
  nameAr?: string;
  leadVolunteerRefOpaque: string;
  members: Array<{ volunteerRefOpaque: string; role: string; lastConfirmedAt: string }>;
  collectiveSkills: string[];
  capacitySummary: string;
  vehicleInfo?: string;
  isAvailable: boolean;
  lastConfirmedAt: string;
}

export interface VolunteerDebrief {
  id: string;
  missionId: string;
  volunteerRefOpaque: string;
  equipmentReturned: boolean;
  physicalStatus: 'FIT' | 'TIRED' | 'NEEDS_SUPPORT';
  hoursContributed: number;
  observations: string;
  completedAt: string;
}

/**
 * Traçabilité des Évaluations de Besoins & Dérogations Humaines (§2.2)
 */
export interface NeedAssessment {
  id: string;
  needId: string;
  assessorActor: string;
  gravity: 1 | 2 | 3 | 4 | 5;
  deficit: 1 | 2 | 3 | 4 | 5;
  confidence: 1 | 2 | 3 | 4 | 5;
  reasons: string[];
  humanOverrideJustification?: string;
  decision: 'QUALIFIED' | 'REJECTED' | 'REQUEST_FIELD_CHECK' | 'ESCALATED';
  evaluatedAt: string;
}

/**
 * Interopérabilité OCHA & Balisage HXL (§2.11)
 */
export interface HXLExportRow {
  crisisName: string;        // #crisis+name
  wilayaCode: string;        // #adm1+code
  communeName: string;       // #adm2+name
  sectorCluster: string;     // #sector+cluster
  needItem: string;          // #item+name
  unit: string;              // #unit
  quantityNeeded: number;    // #indicator+num+needed
  quantityDistributed: number; // #indicator+num+distributed
  coveragePct: number;       // #indicator+pct+coverage
  statusCode: string;        // #status+code
  dateReported: string;      // #date+reported
  coordinatingOrg: string;   // #org+coordination
}

/**
 * Spécification des Capabilities MosaiX Layer 7 (§3, §4)
 */
export interface MosaiXCapability {
  name: string;
  description: string;
  layer: 'L7';
  category: 'INCIDENTS' | 'NEEDS' | 'STOCKS' | 'MISSIONS' | 'VOLUNTEERS' | 'DISTRIBUTIONS' | 'REPORTS';
  requiredRole: string;
  isSensitive: boolean;
  idempotent: boolean;
}

