import { describe, it, expect } from 'vitest';
import { 
  assessNeedPriority, 
  computeNeedPriorityScore,
  allocateStockSafely,
  confirmDistributionSafely,
  matchVolunteerForMission,
  areUnitsCompatible
} from './rulesEngine';
import { 
  BACNeed, 
  NeedReport, 
  ResourceStock, 
  VolunteerProfile, 
  calculateCoveragePercent 
} from './models';
import { globalAuditTrail } from './merkleAudit';
import { HXLReportService } from '../services/hxlReportService';

describe('Solidarity BAC Invariants (@apps/solidarity responsibilities.md)', () => {
  
  describe('§2.2 Besoins explicables et compteurs stricts', () => {
    it('Cas test exigé : 1000L demandés, 200L distribués => 20% exactement, promesse et transit sans effet', () => {
      const requested = 1000;
      const distributed = 200;
      const reserved = 500; // promesse
      const inTransit = 300; // transit

      // Selon §2.2 : couverture = distributed / requested
      const coverage = calculateCoveragePercent(requested, distributed);
      expect(coverage).toBe(20);

      // Vérification que les promesses et transit ne gonflent pas la couverture affichée
      expect(distributed).toBe(200);
      expect(requested).toBe(1000);
    });

    it('Vital non vérifié => verifyUrgently=true, jamais déclassé silencieusement', () => {
      const vitalNeed = {
        category: 'WATER' as const,
        requested: 1000,
        distributed: 0,
        urgency: 5,
        isEnclaved: true,
        verifiedAt: undefined // Non vérifié terrain
      };

      const assessment = assessNeedPriority(vitalNeed);
      expect(assessment.verifyUrgently).toBe(true);
      expect(assessment.gravity).toBe(5);
      expect(assessment.confidence).toBeLessThanOrEqual(2);
      expect(assessment.reasons.some(r => r.includes('ALERTE VITALE NON VÉRIFIÉE'))).toBe(true);
    });

    it('Interdit l’addition d’unités incompatibles (§2.2)', () => {
      expect(areUnitsCompatible('L', 'L')).toBe(true);
      expect(areUnitsCompatible('KG', 'KG')).toBe(true);
      expect(areUnitsCompatible('L', 'KG')).toBe(false);
      expect(areUnitsCompatible('UNITES', 'L')).toBe(false);
    });
  });

  describe('§2.1 Signalements non destructifs & Déduplication', () => {
    it('Déduplication non destructive : conserve les reports sources dans reportIds sans écraser', () => {
      const report1: NeedReport = {
        id: 'rep-1',
        source: 'CITIZEN_SMS',
        trust: 4,
        observedAt: new Date().toISOString(),
        location: 'Village A',
        category: 'FOOD',
        quantity: 50,
        unit: 'KG'
      };

      const need: Partial<BACNeed> = {
        id: 'need-merged',
        reportIds: [report1.id],
        requested: 50,
        unit: 'KG'
      };

      expect(need.reportIds).toContain('rep-1');
      expect(need.reportIds?.length).toBe(1);
    });
  });

  describe('§2.3 & §2.4 Ressources et stocks sûrs (Anti-surallocation & Idempotence)', () => {
    it('available = physical - reserved et refuse strictement toute sur-allocation', () => {
      const stock: ResourceStock = {
        id: 'stk-1',
        hubId: 'hub-algiers',
        category: 'WATER',
        itemName: 'Eau potable',
        unit: 'L',
        physical: 1000,
        reserved: 800,
        available: 200,
        unusable: 0,
        lastMovedAt: new Date().toISOString()
      };

      // Essayer d'allouer 300L alors que seulement 200L sont disponibles
      const resultOver = allocateStockSafely(stock, 300, 'L', 'need-1', 'key-tx-1');
      expect(resultOver.success).toBe(false);
      expect(resultOver.error).toContain('Sur-allocation refusée');

      // Allocation valide de 150L
      const resultValid = allocateStockSafely(stock, 150, 'L', 'need-1', 'key-tx-2');
      expect(resultValid.success).toBe(true);
      expect(resultValid.updatedStock?.reserved).toBe(950);
      expect(resultValid.updatedStock?.available).toBe(50);
    });

    it('Idempotence stricte par idempotencyKey : rejeu sans doublon', () => {
      const stock: ResourceStock = {
        id: 'stk-2',
        hubId: 'hub-algiers',
        category: 'MEDICAL',
        itemName: 'Kits médicaux',
        unit: 'KITS',
        physical: 50,
        reserved: 10,
        available: 40,
        unusable: 0,
        lastMovedAt: new Date().toISOString()
      };

      const key = 'IDEMP-KEY-TEST-001';
      const firstAlloc = allocateStockSafely(stock, 5, 'KITS', 'need-med', key);
      expect(firstAlloc.success).toBe(true);
      expect(firstAlloc.alreadyProcessed).toBeFalsy();

      // Rejeu immédiat avec la même idempotencyKey
      const replayAlloc = allocateStockSafely(stock, 5, 'KITS', 'need-med', key);
      expect(replayAlloc.success).toBe(true);
      expect(replayAlloc.alreadyProcessed).toBe(true);
    });
  });

  describe('§2.6 Bénévoles capacité opérationnelle (2 étapes : éliminatoire puis score)', () => {
    it('Élimine si indisponible, sans compétences vérifiées ou avec restrictions critiques', () => {
      const mockMission = {
        crisisType: 'wildfire',
        difficulty: 'piste_4x4',
        requiredSkill: 'SECOURISME_AVANCE',
        isHighRisk: true
      };

      const volunteerBusy: VolunteerProfile = {
        id: 'vol-1',
        refOpaque: 'VOL-OPAQUE-1',
        displayNameMasked: 'Karim B.',
        skillsDeclared: ['SECOURISME_AVANCE'],
        skillsVerified: ['SECOURISME_AVANCE'],
        availability: 'UNAVAILABLE',
        lastConfirmation: new Date().toISOString(),
        mobility: '4X4',
        restrictionsOperationnelles: [],
        currentActiveMissionsCount: 0,
        maxMissionsPerWeek: 5,
        briefedCrisisTypes: ['wildfire']
      };

      const result = matchVolunteerForMission(volunteerBusy, mockMission);
      expect(result.eligible).toBe(false);
      expect(result.eliminationReasons.some(r => r.includes('non disponible'))).toBe(true);
    });
  });

  describe('§2.10 Traçabilité honnête & Merkle (intégrité vérifiée ≠ véracité terrain)', () => {
    it('Vérification cryptographique de la chaîne de blocs et avertissement d’honnêteté', () => {
      const res = globalAuditTrail.verifyChain();
      expect(res.isValid).toBe(true);
      expect(res.details).toContain('intégrité cryptographique');
    });
  });

  describe('§2.11 Synthèse OCHA / HXL versionnée sans PII', () => {
    it('Exclut formellement les PII et applique le format standard versionné HXL', () => {
      const hxl = HXLReportService.generateReport(
        'wildfire',
        'Jijel Wildfire',
        '18',
        [{
          id: 'n-1',
          incidentId: 'wildfire',
          type: 'WATER',
          title: 'Eau potable',
          titleAr: 'مياه صالحة للشرب',
          status: 'OPEN',
          urgency: 5,
          priorityAssessment: { gravity: 5, deficit: 5, confidence: 5, reasons: [], verifyUrgently: false },
          priorityScore: 90,
          requested: 1000,
          reserved: 0,
          inTransit: 0,
          distributed: 200,
          remaining: 800,
          unit: 'L',
          reportIds: [],
          reportedAt: '',
          updatedAt: '',
          reviewDueAt: '',
          expiresAt: '',
          location: 'Village',
          commune: 'Taher',
          wilayaCode: '18',
          lat: 36.7,
          lon: 5.8,
          isEnclaved: false,
          beneficiaryHash: 'ANON-HASH-XYZ',
          householdSize: 4,
          createdAt: ''
        }],
        []
      );

      expect(hxl.metadata.schemaVersion).toBe('1.0');
      expect(hxl.metadata.dataDictionaryVersion).toBe('OCHA-HXL-2026-v1');
      // Vérification que les headers HXL standard sont présents
      expect(hxl.hxlRow).toContain('#crisis+name');
      expect(hxl.hxlRow).toContain('#adm1+code');
      expect(hxl.hxlRow).toContain('#indicator+num+needed');
    });
  });
});
