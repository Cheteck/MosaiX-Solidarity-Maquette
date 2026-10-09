export type CrisisType = 
  | 'wildfire'      // Feux de forêts / Incendies
  | 'earthquake'    // Séisme & Déblaiement
  | 'flood'         // Inondations & Crues subites
  | 'snowstorm'     // Tempête de neige & Isolement grand froid
  | 'humanitarian'  // Crise humanitaire & Déplacés / Abris
  | 'epidemic';     // Crise sanitaire & Épidémie

export type CrisisPriority = 'critical' | 'high' | 'medium';

export type NeedCategory = 
  | 'medical'
  | 'water'
  | 'food'
  | 'shelter'
  | 'hygiene'
  | 'livestock'
  | 'equipment'
  | 'rescue'
  | 'clothing';

export type CoverageStatus = 'uncovered' | 'partial' | 'covered';

export interface NeedItem {
  id: string;
  crisisId?: string;
  crisisType: CrisisType;
  title: string;
  titleAr: string;
  category: NeedCategory;
  priority: CrisisPriority;
  location: string;
  commune: string;
  lat: number;
  lng: number;
  isEnclaved: boolean; // Zone enclavée / accès difficile
  quantityNeeded: string;
  quantityCovered: string;
  coverageStatus: CoverageStatus;
  contactPerson: string;
  phone: string;
  timestamp: string;
  description: string;
  // BAC responsibilities.md §2.2 strict counters & explanation
  requested?: number;
  reserved?: number;
  inTransit?: number;
  distributed?: number;
  remaining?: number;
  unit?: string;
  reportedAt?: string;
  verifiedAt?: string;
  updatedAt?: string;
  reviewDueAt?: string;
  expiresAt?: string;
  reportIds?: string[];
  priorityAssessment?: {
    gravity: 1 | 2 | 3 | 4 | 5;
    deficit: 1 | 2 | 3 | 4 | 5;
    confidence: 1 | 2 | 3 | 4 | 5;
    reasons: string[];
    verifyUrgently: boolean;
  };
}

export type DonationStatus = 'intent' | 'hub_received' | 'in_transit' | 'distributed';

export interface DonationItem {
  id: string;
  crisisId?: string;
  crisisType: CrisisType;
  trackingCode: string;
  donorName: string;
  donorCity: string;
  donorPhone: string;
  category: NeedCategory;
  description: string;
  quantity: string;
  targetHubId: string;
  status: DonationStatus;
  matchedNeedId?: string;
  createdAt: string;
  updatedAt: string;
  progressPercent: number;
}

export interface HubInventoryItem {
  name: string;
  category: NeedCategory;
  currentStock: number;
  maxCapacity: number;
  unit: string;
  isSaturated: boolean;
  status: 'critical_low' | 'optimal' | 'saturated';
}

export interface Hub {
  id: string;
  crisisId?: string;
  name: string;
  commune: string;
  address: string;
  lat: number;
  lng: number;
  manager: string;
  phone: string;
  capacityPercent: number;
  isSaturated: boolean;
  inventory: HubInventoryItem[];
  recentMovements: {
    id: string;
    type: 'in' | 'out';
    description: string;
    quantity: string;
    time: string;
    actor: string;
  }[];
}

export type MissionType = 'convoy' | 'distribution' | 'assessment' | 'evacuation' | 'rescue' | 'clearing';
export type MissionStatus = 'prep' | 'in_route' | 'distributing' | 'completed';

export interface MissionChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface Mission {
  id: string;
  crisisId?: string;
  crisisType: CrisisType;
  code: string;
  title: string;
  type: MissionType;
  status: MissionStatus;
  departureHub: string;
  destination: string;
  destCommune: string;
  lat: number;
  lng: number;
  distanceKm: number;
  difficulty: 'accessible' | 'piste_4x4' | 'degraded_road' | 'snowbound' | 'flooded_path';
  volunteersCount: number;
  leadVolunteer: string;
  leadPhone: string;
  vehicleType: string;
  cargoSummary: string;
  checklist: MissionChecklistItem[];
  eta: string;
  startedAt: string;
  proofDelivered?: {
    signatureName?: string;
    photoAttached?: boolean;
    timestamp?: string;
  };
}

export interface CrisisScenario {
  id: string;
  type: CrisisType;
  name: string;
  nameAr: string;
  region: string;
  wilayaCode: string;
  tagline: string;
  alertLevel: 'critical' | 'high' | 'warning';
  weatherConditions: string;
  keyRisks: string[];
  primaryNeedsSummary: string;
  emergencyHotlines: { label: string; number: string }[];
  defaultZoomLat: number;
  defaultZoomLng: number;
}

export type UserRole = 'reporter' | 'hub_manager' | 'mission_leader' | 'civil_protection';

export type AppLanguage = 'fr' | 'ar';
