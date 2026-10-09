/**
 * Mock data strictly adhering to apps/solidarity/responsibilities.md (§2, §7, §8, §10):
 * - §2.1 NeedReport (non-destructive reports)
 * - §2.2 BACNeed counters & test cases (e.g. 1000L requested, 200L distributed => 20%)
 * - §2.3/§2.4 ResourceStock & ResourceOffer (available = physical - reserved)
 * - §2.6/§7.4 VolunteerProfile (2-stage matching, operational restrictions, no continuous GPS)
 */

import { 
  NeedReport, 
  ResourceStock, 
  ResourceOffer, 
  VolunteerProfile,
  DistributionRecord,
  NeedAllocation
} from '../domain/models';

export const INITIAL_NEED_REPORTS: NeedReport[] = [
  {
    id: 'rep-001',
    source: 'Poste Médical Avancé Texenna (Dr. Boumaza)',
    trust: 5,
    observedAt: '2026-10-09T08:45:00Z',
    location: 'Douar Tamesguida',
    category: 'MEDICAL',
    quantity: 60,
    unit: 'kits',
    details: '60 kits brûlures d’urgence requis immédiatement. 14 civils et 4 pompiers soignés pour brûlures 2e degré.'
  },
  {
    id: 'rep-002',
    source: 'Appel d’urgence Relais Citoyen Babors',
    trust: 3,
    observedAt: '2026-10-09T09:10:00Z',
    location: 'Douar Beni Foughal (Hauteurs)',
    category: 'WATER',
    quantity: 1000,
    unit: 'L',
    details: 'Conduite communale sectionnée par chute d’arbre calciné. 95 familles sans eau potable.'
  },
  {
    id: 'rep-003',
    source: 'Protection Civile Unité Taher (Lieutenant Merbah)',
    trust: 5,
    observedAt: '2026-10-09T09:30:00Z',
    location: 'Douar Beni Foughal (Hauteurs)',
    category: 'WATER',
    quantity: 1000,
    unit: 'L',
    details: 'Confirmation sur site : besoin d’une citerne mobile 1000L d’eau potable pour ravitaillement d’urgence.'
  },
  {
    id: 'rep-004',
    source: 'Appel 14 non vérifié (Civile Anonyme)',
    trust: 2,
    observedAt: '2026-10-09T09:42:00Z',
    location: 'Douar Tamesguida Ouest',
    category: 'MEDICAL',
    quantity: 120,
    unit: 'kits',
    contradictionFlag: true,
    details: 'Signalement affirmant un besoin de 120 kits (contradiction avec rapport Dr. Boumaza de 60 kits).'
  }
];

export const INITIAL_RESOURCE_STOCKS: ResourceStock[] = [
  {
    id: 'stock-jijel-eau',
    hubId: 'hub-1', // Hub Port Jijel
    category: 'WATER',
    itemName: 'Eau potable en citernes & packs homologués',
    unit: 'L',
    physical: 5000,
    reserved: 1200,
    available: 3800, // invariant: 5000 - 1200
    unusable: 0,
    lastMovedAt: '2026-10-09T09:00:00Z'
  },
  {
    id: 'stock-jijel-kits-brulures',
    hubId: 'hub-1',
    category: 'MEDICAL',
    itemName: 'Kits pansements Biafine & compresses stériles',
    unit: 'kits',
    physical: 150,
    reserved: 40,
    available: 110,
    unusable: 5,
    lastMovedAt: '2026-10-09T08:30:00Z'
  },
  {
    id: 'stock-taher-fourrage',
    hubId: 'hub-2', // Hub Taher
    category: 'LIVESTOCK',
    itemName: 'Bottes de foin sec & luzerne',
    unit: 'bottes',
    physical: 300,
    reserved: 80,
    available: 220,
    unusable: 0,
    lastMovedAt: '2026-10-09T07:15:00Z'
  },
  {
    id: 'stock-mila-tentes',
    hubId: 'hub-4', // Hub Mila
    category: 'SHELTER',
    itemName: 'Tentes familiales 6 places 4 saisons',
    unit: 'tentes',
    physical: 80,
    reserved: 30,
    available: 50,
    unusable: 2,
    lastMovedAt: '2026-10-09T08:00:00Z'
  }
];

export const INITIAL_RESOURCE_OFFERS: ResourceOffer[] = [
  {
    id: 'off-01',
    source: 'Groupe Agroalimentaire Soummam',
    contactHash: 'DONOR-SOU-88',
    category: 'WATER',
    description: 'Don de 3000L eau minérale en bouteilles 1.5L avec transport affrété',
    quantity: 3000,
    unit: 'L',
    status: 'VALIDATED',
    createdAt: '2026-10-09T08:15:00Z'
  },
  {
    id: 'off-02',
    source: 'Ordre des Pharmaciens de Constantine',
    contactHash: 'DONOR-PHARM-12',
    category: 'MEDICAL',
    description: '100 flacons sérum physiologique + 200 tubes Biafine',
    quantity: 100,
    unit: 'kits',
    status: 'VALIDATED',
    createdAt: '2026-10-09T08:40:00Z'
  }
];

/**
 * Bénévoles avec profil d'aptitude opérationnelle (§2.6, §7.4)
 * - RefOpaque RGPD
 * - Compétences déclarées vs vérifiées
 * - Restrictions opérationnelles (santé, charge)
 * - Période de repos physiologique
 * - Briefing validé par aléa
 */
export const INITIAL_VOLUNTEERS: VolunteerProfile[] = [
  {
    id: 'vol-001',
    refOpaque: 'VOL-8491-DZ',
    displayNameMasked: 'Karim B. (Secouriste CRA)',
    skillsDeclared: ['PREMIERS_SECOURS', 'GESTION_LOGISTIQUE', 'CONDUITE_4X4'],
    skillsVerified: ['PREMIERS_SECOURS', 'CONDUITE_4X4'],
    availability: 'AVAILABLE',
    lastConfirmation: '2026-10-09T09:15:00Z',
    mobility: '4X4',
    restrictionsOperationnelles: [],
    currentActiveMissionsCount: 1,
    maxMissionsPerWeek: 4,
    briefedCrisisTypes: ['wildfire', 'earthquake', 'flood']
  },
  {
    id: 'vol-002',
    refOpaque: 'VOL-3290-DZ',
    displayNameMasked: 'Amel M. (Infirmière)',
    skillsDeclared: ['SOINS_URGENCE', 'TRIAGE_MEDICAL', 'SOUTIEN_PSY'],
    skillsVerified: ['SOINS_URGENCE', 'TRIAGE_MEDICAL'],
    availability: 'AVAILABLE',
    lastConfirmation: '2026-10-09T08:30:00Z',
    mobility: 'VEHICULE_LEGER',
    restrictionsOperationnelles: ['PAS_DE_PORT_CHARGE_LOURDE'],
    currentActiveMissionsCount: 0,
    maxMissionsPerWeek: 3,
    briefedCrisisTypes: ['wildfire', 'humanitarian', 'epidemic']
  },
  {
    id: 'vol-003',
    refOpaque: 'VOL-5521-DZ',
    displayNameMasked: 'Samir T. (Chauffeur Poids Lourd)',
    skillsDeclared: ['PERMIS_POIDS_LOURD', 'MECANIQUE_URGENCE'],
    skillsVerified: ['PERMIS_POIDS_LOURD'],
    availability: 'RESTING', // Période de repos obligatoire active !
    lastConfirmation: '2026-10-09T06:00:00Z',
    mobility: 'POIDS_LOURD',
    restrictionsOperationnelles: [],
    currentActiveMissionsCount: 3,
    maxMissionsPerWeek: 3,
    briefedCrisisTypes: ['wildfire', 'flood']
  },
  {
    id: 'vol-004',
    refOpaque: 'VOL-9944-DZ',
    displayNameMasked: 'Yacine R. (Bénévole Logistique)',
    skillsDeclared: ['MANUTENTION', 'DISTRIBUTION_VIVRES'],
    skillsVerified: ['DISTRIBUTION_VIVRES'],
    availability: 'AVAILABLE',
    lastConfirmation: '2026-10-09T07:45:00Z',
    mobility: 'PIED',
    // Restriction médicale formelle : asthme => proscrit en zone de fumée d'incendie !
    restrictionsOperationnelles: ['ASTHME_PAS_DE_FUMEE'],
    currentActiveMissionsCount: 0,
    maxMissionsPerWeek: 2,
    briefedCrisisTypes: ['flood', 'humanitarian'] // NON briefé pour wildfire !
  }
];

export const INITIAL_DISTRIBUTION_RECORDS: DistributionRecord[] = [
  {
    id: 'dist-rec-001',
    needId: 'need-1',
    quantity: 15,
    unit: 'kits',
    distributedAt: '2026-10-09T08:50:00Z',
    actor: 'Agent CRA Poste Texenna (Dr. Boumaza)',
    proofType: 'MINIMAL_ATTESTATION',
    proofJustification: undefined,
    beneficiaryAcknowledgment: 'Émargement registre terrain CRA ref #TEX-014',
    idempotencyKey: 'idem-dist-texenna-kits-001'
  },
  {
    id: 'dist-rec-002',
    needId: 'need-test-water',
    quantity: 200,
    unit: 'L',
    distributedAt: '2026-10-09T09:10:00Z',
    actor: 'Protection Civile (Chauffeur Citerne Merbah)',
    proofType: 'MINIMAL_ATTESTATION',
    beneficiaryAcknowledgment: 'Bon de réception délivré au président du comité de village',
    idempotencyKey: 'idem-dist-water-200l-test'
  }
];

export const INITIAL_ALLOCATIONS: NeedAllocation[] = [
  {
    id: 'alloc-001',
    needId: 'need-1',
    stockId: 'stock-jijel-kits-brulures',
    hubId: 'hub-1',
    quantity: 25,
    unit: 'kits',
    status: 'CONFIRMED',
    createdAt: '2026-10-09T09:00:00Z',
    idempotencyKey: 'idem-alloc-kits-hub1-need1'
  },
  {
    id: 'alloc-002',
    needId: 'need-test-water',
    stockId: 'stock-jijel-eau',
    hubId: 'hub-1',
    quantity: 300,
    unit: 'L',
    status: 'CONFIRMED',
    createdAt: '2026-10-09T09:05:00Z',
    idempotencyKey: 'idem-alloc-water-300l-test'
  }
];
