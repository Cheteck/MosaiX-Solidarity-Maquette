/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Solidarity Intelligent Crisis Engine — BAC (@apps/solidarity) Standard
 */

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  HeartHandshake, 
  Flame, 
  MapPin, 
  PhoneCall, 
  CheckCircle2, 
  Plus, 
  Palette,
  ShieldCheck,
  AlertTriangle,
  Layers,
  Sparkles
} from 'lucide-react';
import { 
  INITIAL_NEEDS, 
  INITIAL_DONATIONS, 
  INITIAL_HUBS, 
  INITIAL_MISSIONS, 
  CRISIS_SCENARIOS 
} from './data/mockCrisisData';
import { 
  NeedItem, 
  DonationItem, 
  Hub, 
  Mission, 
  UserRole, 
  AppLanguage, 
  NeedCategory, 
  CrisisPriority,
  CrisisScenario,
  CrisisType,
  HubInventoryItem,
  MissionChecklistItem
} from './types/crisis';
import { 
  BACProposal,
  BACNeed,
  BACDonation,
  BACHub,
  TAXONOMY_MAP,
  calculateCoveragePercent
} from './domain/models';
import { 
  assessNeedPriority,
  computeNeedPriorityScore, 
  generateTrackingCode, 
  generateBeneficiaryHash,
  generateMissionCode,
  generateAutoMatchProposals,
  detectDeduplicationProposals,
  detectHubSaturationProposals,
  generateConvoyDispatchProposals
} from './domain/rulesEngine';
import { globalAuditTrail } from './domain/merkleAudit';
import { globalOfflineQueue } from './domain/offlineQueue';

import { DesktopNavbar, NavTabType } from './components/desktop/DesktopNavbar';
import { DesktopSidebar } from './components/desktop/DesktopSidebar';
import { DashboardView } from './components/desktop/DashboardView';
import { MapView } from './components/desktop/MapView';
import { NeedsView } from './components/desktop/NeedsView';
import { DonationsView } from './components/desktop/DonationsView';
import { HubsView } from './components/desktop/HubsView';
import { MissionsView } from './components/desktop/MissionsView';
import { SettingsView } from './components/desktop/SettingsView';
import { AutomationsView } from './components/desktop/AutomationsView';
import { NationalOverviewView } from './components/desktop/NationalOverviewView';
import { VolunteersView } from './components/desktop/VolunteersView';
import { HXLReportsView } from './components/desktop/HXLReportsView';

import { NeedPledgeModal } from './components/NeedPledgeModal';
import { ReportNeedModal } from './components/ReportNeedModal';
import { DeliveryConfirmModal } from './components/DeliveryConfirmModal';
import { DesignTokensModal } from './components/DesignTokensModal';
import { CrisisSelectorModal } from './components/CrisisSelectorModal';
import { CopilotModal } from './components/CopilotModal';
import { CopilotOption } from './services/geminiService';

export default function App() {
  // Multi-Active Crisis Engine
  const [activeScenario, setActiveScenario] = useState<CrisisScenario>(CRISIS_SCENARIOS[0]);
  const [activeCrisisIds, setActiveCrisisIds] = useState<string[]>([CRISIS_SCENARIOS[0].id, CRISIS_SCENARIOS[1].id]);
  const [allScenarios, setAllScenarios] = useState<CrisisScenario[]>(CRISIS_SCENARIOS);
  const [isCrisisSelectorOpen, setIsCrisisSelectorOpen] = useState(false);

  // Navigation State
  const [activeTab, setActiveTab] = useState<NavTabType>('dashboard');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('solidarity_sidebar_collapsed');
      if (saved !== null) return saved === 'true';
      return typeof window !== 'undefined' ? window.innerWidth >= 1024 && window.innerWidth < 1280 : false;
    } catch {
      return false;
    }
  });
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);

  // Core Data State
  const [needs, setNeeds] = useState<NeedItem[]>(INITIAL_NEEDS);
  const [donations, setDonations] = useState<DonationItem[]>(INITIAL_DONATIONS);
  const [hubs, setHubs] = useState<Hub[]>(INITIAL_HUBS);
  const [missions, setMissions] = useState<Mission[]>(INITIAL_MISSIONS);
  const [language, setLanguage] = useState<AppLanguage>('fr');
  const [isOffline, setIsOffline] = useState<boolean>(false);
  const [offlinePendingCount, setOfflinePendingCount] = useState<number>(() => globalOfflineQueue.getPendingCount());
  const [userRole, setUserRole] = useState<UserRole>('reporter');

  // Proposals & Merkle Audit Trail
  const [proposals, setProposals] = useState<BACProposal[]>([]);
  const [auditBlocks, setAuditBlocks] = useState(globalAuditTrail.getBlocks());
  const [isChainValid, setIsChainValid] = useState(true);

  // Modals State
  const [isPledgeModalOpen, setIsPledgeModalOpen] = useState(false);
  const [targetNeedForPledge, setTargetNeedForPledge] = useState<NeedItem | null>(null);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isDeliveryModalOpen, setIsDeliveryModalOpen] = useState(false);
  const [activeMissionForDelivery, setActiveMissionForDelivery] = useState<Mission | null>(null);
  const [isTokensModalOpen, setIsTokensModalOpen] = useState(false);
  const [copilotNeed, setCopilotNeed] = useState<NeedItem | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3800);
  }, []);

  const handleToggleSidebar = useCallback(() => {
    setIsSidebarCollapsed(prev => {
      const next = !prev;
      try {
        localStorage.setItem('solidarity_sidebar_collapsed', String(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  const handleOpenMobileSidebar = useCallback(() => setIsMobileSidebarOpen(true), []);
  const handleCloseMobileSidebar = useCallback(() => setIsMobileSidebarOpen(false), []);
  const handleToggleOffline = useCallback(() => setIsOffline(prev => !prev), []);
  const handleToggleLanguage = useCallback(() => setLanguage(prev => (prev === 'fr' ? 'ar' : 'fr')), []);
  const handleOpenReportNeed = useCallback(() => setIsReportModalOpen(true), []);
  const handleOpenCrisisSelector = useCallback(() => setIsCrisisSelectorOpen(true), []);

  // Keyboard shortcuts (Ctrl+B / Cmd+B to toggle sidebar, Escape to close mobile drawer) & resize listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        handleToggleSidebar();
      } else if (e.key === 'Escape' && isMobileSidebarOpen) {
        setIsMobileSidebarOpen(false);
      }
    };

    const handleResize = () => {
      if (window.innerWidth >= 1024 && isMobileSidebarOpen) {
        setIsMobileSidebarOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, [handleToggleSidebar, isMobileSidebarOpen]);

  // Lock body scroll when mobile sidebar drawer is open
  useEffect(() => {
    if (isMobileSidebarOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileSidebarOpen]);

  const badgeCounts = useMemo(() => ({
    uncoveredNeeds: needs.filter(n => n.coverageStatus !== 'covered').length,
    inTransitDonations: donations.filter(d => d.status === 'in_transit' || d.status === 'hub_received').length,
    activeMissions: missions.filter(m => m.status === 'in_route').length,
    pendingProposals: proposals.filter(p => p.status === 'PENDING').length
  }), [needs, donations, missions, proposals]);

  // Run Rules Engine periodically or on data changes to generate proposals
  const refreshRules = () => {
    const bacNeeds: BACNeed[] = needs.map(n => {
      const req = n.requested ?? 100;
      const dist = n.distributed ?? (n.coverageStatus === 'covered' ? 100 : n.coverageStatus === 'partial' ? 40 : 0);
      const assessment = n.priorityAssessment || assessNeedPriority({
        category: TAXONOMY_MAP.toBACNeedType(n.category),
        requested: req,
        distributed: dist,
        urgency: n.priority === 'critical' ? 5 : n.priority === 'high' ? 4 : 3,
        isEnclaved: n.isEnclaved,
        verifiedAt: n.verifiedAt
      });

      return {
        id: n.id,
        incidentId: n.crisisId || activeScenario.id,
        type: TAXONOMY_MAP.toBACNeedType(n.category),
        title: n.title,
        titleAr: n.titleAr,
        status: n.coverageStatus === 'covered' ? 'SATISFIED' : n.coverageStatus === 'partial' ? 'PARTIALLY' : 'OPEN',
        urgency: n.priority === 'critical' ? 5 : n.priority === 'high' ? 4 : 3,
        priorityAssessment: assessment,
        priorityScore: computeNeedPriorityScore({
          urgency: n.priority === 'critical' ? 5 : n.priority === 'high' ? 4 : 3,
          isEnclaved: n.isEnclaved,
          requested: req,
          distributed: dist,
          verifiedAt: n.verifiedAt
        }),
        requested: req,
        reserved: n.reserved ?? 0,
        inTransit: n.inTransit ?? 0,
        distributed: dist,
        remaining: n.remaining ?? Math.max(0, req - dist),
        unit: n.unit || 'L',
        reportIds: n.reportIds || [],
        reportedAt: n.reportedAt || n.timestamp,
        verifiedAt: n.verifiedAt,
        updatedAt: n.updatedAt || n.timestamp,
        reviewDueAt: n.reviewDueAt || new Date().toISOString(),
        expiresAt: n.expiresAt || new Date().toISOString(),
        quantityNeeded: n.quantityNeeded,
        quantityNumeric: req,
        quantityCoveredNumeric: dist,
        location: n.location,
        commune: n.commune,
        wilayaCode: '18',
        lat: n.lat,
        lon: n.lng,
        isEnclaved: n.isEnclaved,
        beneficiaryHash: generateBeneficiaryHash(n.commune, 5),
        householdSize: 5,
        createdAt: n.timestamp
      };
    });

    const bacDonations: BACDonation[] = donations.map(d => ({
      id: d.id,
      incidentId: d.crisisId || activeScenario.id,
      trackingCode: d.trackingCode,
      donorHash: 'DONOR-CITIZEN',
      donorDisplayName: d.donorName,
      donorCity: d.donorCity,
      type: TAXONOMY_MAP.toBACNeedType(d.category),
      description: d.description,
      quantity: d.quantity,
      quantityNumeric: 50,
      targetHubId: d.targetHubId,
      status: d.status === 'distributed' ? 'DISTRIBUTED' : d.status === 'in_transit' ? 'IN_TRANSIT' : d.status === 'hub_received' ? 'HUB_RECEIVED' : 'INTENT',
      matchedNeedId: d.matchedNeedId,
      progressPercent: d.progressPercent,
      createdAt: d.createdAt,
      updatedAt: d.updatedAt
    }));

    const bacHubs: BACHub[] = hubs.map(h => ({
      id: h.id,
      name: h.name,
      commune: h.commune,
      wilayaCode: '18',
      lat: h.lat,
      lon: h.lng,
      capacityPercent: h.capacityPercent,
      isSaturated: h.isSaturated,
      inventory: h.inventory.map((inv: HubInventoryItem) => ({
        type: TAXONOMY_MAP.toBACNeedType(inv.category),
        name: inv.name,
        currentStock: inv.currentStock,
        maxCapacity: inv.maxCapacity,
        unit: inv.unit,
        isCriticalLow: inv.status === 'critical_low',
        isSaturated: inv.isSaturated
      })),
      movementsCount: h.recentMovements.length
    }));

    const matchProps = generateAutoMatchProposals(bacNeeds, bacDonations, bacHubs);
    const dedupProps = detectDeduplicationProposals(bacNeeds);
    const hubProps = detectHubSaturationProposals(bacHubs);
    const convoyProps = generateConvoyDispatchProposals(bacNeeds, bacHubs);

    const merged = [...matchProps, ...dedupProps, ...hubProps, ...convoyProps];
    setProposals(merged);
  };

  useEffect(() => {
    refreshRules();
    const verification = globalAuditTrail.verifyChain();
    setIsChainValid(verification.isValid);
    setAuditBlocks(globalAuditTrail.getBlocks());
  }, [needs.length, donations.length, hubs.length]);

  // Handle Accepting a Rule / AI Proposal
  const handleAcceptProposal = (proposal: BACProposal) => {
    if (proposal.type === 'AUTO_MATCH' && proposal.payload.needId && proposal.payload.donationId) {
      setDonations(prev => prev.map(d => {
        if (d.id === proposal.payload.donationId) {
          return { ...d, matchedNeedId: proposal.payload.needId, status: 'in_transit', progressPercent: 65 };
        }
        return d;
      }));

      setNeeds(prev => prev.map(n => {
        if (n.id === proposal.payload.needId) {
          return { ...n, coverageStatus: 'partial', quantityCovered: 'Lot assigné par auto-matching' };
        }
        return n;
      }));

      globalAuditTrail.append(
        'PROPOSAL_AUTO_MATCH_ACCEPTED',
        proposal.id,
        userRole.toUpperCase(),
        `Matching exécuté : Don ${proposal.payload.donationId} vers Besoin ${proposal.payload.needId}`
      );
      showToast(`Proposition de matching validée avec succès.`);
    } 
    else if (proposal.type === 'DISPATCH_CONVOY' && proposal.payload.needId) {
      const targetNeed = needs.find(n => n.id === proposal.payload.needId);
      const newMission: Mission = {
        id: `miss-${Date.now()}`,
        crisisType: targetNeed?.crisisType || activeScenario.type,
        code: generateMissionCode('18'),
        title: `Convoi d'urgence vers ${proposal.payload.destination}`,
        type: 'convoy',
        status: 'in_route',
        departureHub: hubs.find(h => h.id === proposal.payload.hubId)?.name || 'Hub Taher',
        destination: proposal.payload.destination || 'Zone sinistrée',
        destCommune: targetNeed?.commune || 'Jijel',
        lat: targetNeed?.lat || 36.7214,
        lng: targetNeed?.lng || 5.7928,
        distanceKm: 21.4,
        difficulty: targetNeed?.isEnclaved ? 'piste_4x4' : 'accessible',
        volunteersCount: 3,
        leadVolunteer: 'Secouriste Référent Convoi',
        leadPhone: '0550 88 77 66',
        vehicleType: proposal.payload.vehicleType || 'Toyota Hilux 4x4',
        cargoSummary: proposal.payload.suggestedCargo || 'Ravitaillement prioritaire',
        checklist: [
          { id: 'c-1', text: 'Vérification inventaire lot et radio VHF', done: true },
          { id: 'c-2', text: 'Autorisation couloir sécurisé Protection Civile', done: true },
          { id: 'c-3', text: 'Émargement et signature à l’arrivée', done: false }
        ],
        eta: 'Dans 35 min',
        startedAt: 'À l’instant'
      };

      setMissions([newMission, ...missions]);
      globalAuditTrail.append(
        'PROPOSAL_CONVOY_DISPATCH_ACCEPTED',
        newMission.code,
        userRole.toUpperCase(),
        `Convoi déployé : ${newMission.code} vers ${newMission.destination}`
      );
      showToast(`Mission ${newMission.code} créée et déployée.`);
    }
    else if (proposal.type === 'DEDUPLICATION_MERGE' && proposal.payload.sourceNeedIds) {
      const [idA, idB] = proposal.payload.sourceNeedIds;
      setNeeds(prev => {
        const itemA = prev.find(n => n.id === idA);
        const itemB = prev.find(n => n.id === idB);
        if (!itemA || !itemB) return prev;

        // Non-destructif (§2.1) : les signalements bruts d'origine sont consolidés sans suppression
        const consolidatedReports = Array.from(new Set([...(itemA.reportIds || []), ...(itemB.reportIds || [])]));
        const merged: NeedItem = {
          ...itemA,
          title: `${itemA.title} (Consolidé avec ${itemB.location})`,
          reportIds: consolidatedReports,
          description: `${itemA.description} | Consolidation non-destructive (§2.1) du signalement ${itemB.id} (${itemB.location})`
        };

        // On conserve itemB avec statut consolidé/relié au lieu de l'effacer
        return prev.map(n => {
          if (n.id === idA) return merged;
          if (n.id === idB) return { ...n, coverageStatus: 'covered', description: `[Consolidé non-destructif vers ${idA}] ${n.description}` };
          return n;
        });
      });

      globalAuditTrail.append(
        'PROPOSAL_DEDUPLICATION_CONSOLIDATED_NON_DESTRUCTIVE',
        proposal.id,
        userRole.toUpperCase(),
        `Consolidation non-destructive (§2.1) exécutée pour ${idA} et ${idB}`
      );
      showToast(`Signalements consolidés sans perte de données d'origine (§2.1).`);
    }
    else if (proposal.type === 'VERIFY_NEED_URGENT' && proposal.payload.needId) {
      const targetId = proposal.payload.needId;
      setNeeds(prev => prev.map(n => {
        if (n.id === targetId) {
          const updatedAssessment = n.priorityAssessment ? {
            ...n.priorityAssessment,
            confidence: 5 as const,
            verifyUrgently: false,
            reasons: [...n.priorityAssessment.reasons, 'Vérification de terrain confirmée par coordination humaine']
          } : undefined;

          return {
            ...n,
            verifiedAt: new Date().toISOString(),
            priorityAssessment: updatedAssessment
          };
        }
        return n;
      }));

      globalAuditTrail.append(
        'NEED_VERIFIED_HUMAN_IN_THE_LOOP',
        targetId,
        userRole.toUpperCase(),
        `Vérification formelle terrain confirmée pour le besoin ${targetId}`
      );
      showToast(`Besoin vérifié et validé sur le terrain.`);
    }
    else if (proposal.type === 'HUB_REROUTE' && proposal.payload.hubId) {
      setHubs(prev => prev.map(h => {
        if (h.id === proposal.payload.hubId) {
          return { ...h, capacityPercent: 78, isSaturated: false };
        }
        return h;
      }));

      globalAuditTrail.append(
        'PROPOSAL_HUB_REROUTED',
        proposal.payload.hubId,
        userRole.toUpperCase(),
        `Délestage ordonné vers le hub secondaire ${proposal.payload.rerouteHubId}`
      );
      showToast(`Délestage et réacheminement effectués.`);
    }

    setProposals(prev => prev.map(p => p.id === proposal.id ? { ...p, status: 'ACCEPTED' } : p));
    setAuditBlocks(globalAuditTrail.getBlocks());
    setIsChainValid(globalAuditTrail.verifyChain().isValid);
  };

  const handleRejectProposal = (proposalId: string) => {
    setProposals(prev => prev.map(p => p.id === proposalId ? { ...p, status: 'REJECTED' } : p));
    globalAuditTrail.append(
      'PROPOSAL_REJECTED',
      proposalId,
      userRole.toUpperCase(),
      `Proposition rejetée par l'opérateur humain`
    );
    setAuditBlocks(globalAuditTrail.getBlocks());
    showToast(`Proposition archivée/rejetée.`);
  };

  // Actions
  const handleOpenPledge = (need?: NeedItem) => {
    setTargetNeedForPledge(need || null);
    setIsPledgeModalOpen(true);
  };

  const handleCreateDonation = (donationData: {
    donorName: string;
    donorPhone: string;
    donorCity: string;
    category: NeedCategory;
    description: string;
    quantity: string;
    targetHubId: string;
    matchedNeedId?: string;
  }) => {
    const newDonation: DonationItem = {
      id: `don-${Date.now()}`,
      crisisId: activeScenario.id,
      crisisType: activeScenario.type,
      trackingCode: generateTrackingCode(activeScenario.wilayaCode.replace('DZ-', '')),
      donorName: donationData.donorName,
      donorCity: donationData.donorCity,
      donorPhone: donationData.donorPhone,
      category: donationData.category,
      description: donationData.description,
      quantity: donationData.quantity,
      targetHubId: donationData.targetHubId,
      status: 'intent',
      matchedNeedId: donationData.matchedNeedId,
      createdAt: 'À l’instant',
      updatedAt: 'À l’instant',
      progressPercent: 25
    };

    setDonations([newDonation, ...donations]);

    if (isOffline) {
      globalOfflineQueue.enqueue('PLEDGE_DONATION', newDonation);
      setOfflinePendingCount(globalOfflineQueue.getPendingCount());
    }

    globalAuditTrail.append(
      'DONATION_INTENT_CREATED',
      newDonation.trackingCode,
      `DONOR_${donationData.donorCity}`,
      `Don déclaré : ${newDonation.quantity} (${newDonation.category}) pour Hub ${newDonation.targetHubId}`
    );

    setAuditBlocks(globalAuditTrail.getBlocks());
    setIsChainValid(globalAuditTrail.verifyChain().isValid);

    if (donationData.matchedNeedId) {
      setNeeds(prev => prev.map(n => {
        if (n.id === donationData.matchedNeedId) {
          return {
            ...n,
            coverageStatus: 'partial',
            quantityCovered: `${donationData.quantity} (lot en route)`
          };
        }
        return n;
      }));
    }

    showToast(`Don ${newDonation.trackingCode} enregistré avec succès au Hub.`);
  };

  const handleReportNeed = (needData: {
    crisisType: CrisisType;
    title: string;
    category: NeedCategory;
    priority: CrisisPriority;
    location: string;
    commune: string;
    lat: number;
    lng: number;
    isEnclaved: boolean;
    quantityNeeded: string;
    contactPerson: string;
    phone: string;
    description: string;
  }) => {
    const newNeed: NeedItem = {
      id: `need-${Date.now()}`,
      crisisId: activeScenario.id,
      crisisType: needData.crisisType,
      title: needData.title,
      titleAr: needData.title,
      category: needData.category,
      priority: needData.priority,
      location: needData.location,
      commune: needData.commune,
      lat: needData.lat,
      lng: needData.lng,
      isEnclaved: needData.isEnclaved,
      quantityNeeded: needData.quantityNeeded,
      quantityCovered: '0',
      coverageStatus: 'uncovered',
      contactPerson: needData.contactPerson,
      phone: needData.phone,
      timestamp: 'À l’instant',
      description: needData.description
    };

    setNeeds([newNeed, ...needs]);

    if (isOffline) {
      globalOfflineQueue.enqueue('DECLARE_NEED', newNeed);
      setOfflinePendingCount(globalOfflineQueue.getPendingCount());
    }

    globalAuditTrail.append(
      'NEED_DECLARED',
      newNeed.id,
      `REPORTER_${needData.commune}`,
      `Besoin : ${newNeed.title} à ${newNeed.location} (${newNeed.quantityNeeded})`
    );

    setAuditBlocks(globalAuditTrail.getBlocks());
    setIsChainValid(globalAuditTrail.verifyChain().isValid);

    showToast(`Besoin d'urgence diffusé pour ${newNeed.location} (${newNeed.commune})`);
  };

  const handleConfirmDelivery = (missionId: string, recipientName: string, signature: string) => {
    setMissions(prev => prev.map(m => {
      if (m.id === missionId) {
        return {
          ...m,
          status: 'completed',
          checklist: m.checklist.map((c: MissionChecklistItem) => ({ ...c, done: true })),
          proofDelivered: {
            signatureName: signature || recipientName,
            photoAttached: true,
            timestamp: 'À l’instant'
          }
        };
      }
      return m;
    }));

    globalAuditTrail.append(
      'MISSION_DELIVERED_CERTIFIED',
      missionId,
      userRole.toUpperCase(),
      `Preuve de remise signée par ${recipientName || 'Bénéficiaire'}`
    );

    setAuditBlocks(globalAuditTrail.getBlocks());
    setIsChainValid(globalAuditTrail.verifyChain().isValid);

    showToast(`Mission ${missionId} certifiée livrée avec signature & accusé Merkle.`);
  };

  const handleToggleChecklistItem = (missionId: string, itemId: string) => {
    setMissions(prev => prev.map(m => {
      if (m.id === missionId) {
        return {
          ...m,
          checklist: m.checklist.map((c: MissionChecklistItem) => c.id === itemId ? { ...c, done: !c.done } : c)
        };
      }
      return m;
    }));
  };

  const handleCreateDistributionMission = (hubId: string) => {
    const hub = hubs.find(h => h.id === hubId) || hubs[0];
    const newMission: Mission = {
      id: `miss-${Date.now()}`,
      crisisId: activeScenario.id,
      crisisType: activeScenario.type,
      code: generateMissionCode(activeScenario.wilayaCode.replace('DZ-', '')),
      title: `Ravitaillement d'urgence (${activeScenario.name}) depuis ${hub.name.split(':')[0]}`,
      type: 'convoy',
      status: 'in_route',
      departureHub: hub.name,
      destination: `Secteur d'urgence ${activeScenario.region.split('(')[0]}`,
      destCommune: hub.commune,
      lat: 36.7214,
      lng: 5.7928,
      distanceKm: 18.2,
      difficulty: 'piste_4x4',
      volunteersCount: 4,
      leadVolunteer: 'Équipe d’Intervention Tout-Terrain',
      leadPhone: '0550 14 20 26',
      vehicleType: 'Véhicule d’Intervention 4x4',
      cargoSummary: `Lot prioritaire d'urgence (${activeScenario.primaryNeedsSummary.split(',')[0]})`,
      checklist: [
        { id: 'c-n1', text: 'Vérification inventaire lot & scellés', done: true },
        { id: 'c-n2', text: 'Liaison radio et couloir sécurisé Protection Civile', done: true },
        { id: 'c-n3', text: 'Accusé de réception et émargement signature à l’arrivée', done: false }
      ],
      eta: 'Dans 30 min',
      startedAt: 'À l’instant'
    };

    setMissions([newMission, ...missions]);
    globalAuditTrail.append(
      'MISSION_CONVOY_DISPATCHED',
      newMission.code,
      userRole.toUpperCase(),
      `Départ convoi depuis ${hub.name} vers ${newMission.destination}`
    );
    setAuditBlocks(globalAuditTrail.getBlocks());
    setIsChainValid(globalAuditTrail.verifyChain().isValid);

    setActiveTab('missions');
    showToast(`Ordre de convoi ${newMission.code} déclenché.`);
  };

  const handleSelectScenario = (sc: CrisisScenario) => {
    setActiveScenario(sc);
    if (!activeCrisisIds.includes(sc.id)) {
      setActiveCrisisIds([...activeCrisisIds, sc.id]);
    }
    showToast(`Théâtre d'opérations basculé sur : ${sc.name} (${sc.region})`);
  };

  const handleToggleCrisisActive = (id: string) => {
    if (activeCrisisIds.includes(id)) {
      if (activeCrisisIds.length > 1) {
        setActiveCrisisIds(activeCrisisIds.filter(cid => cid !== id));
      }
    } else {
      setActiveCrisisIds([...activeCrisisIds, id]);
    }
  };

  const handleApplyCopilotOption = (option: CopilotOption, need: NeedItem) => {
    const newMission: Mission = {
      id: `miss-copilot-${Date.now()}`,
      crisisId: activeScenario.id,
      crisisType: activeScenario.type,
      code: generateMissionCode('18'),
      title: `${option.title} (${need.title.slice(0, 30)})`,
      type: 'convoy',
      status: 'in_route',
      departureHub: option.recommendedHub,
      destination: `${need.location} (${need.commune})`,
      destCommune: need.commune,
      lat: need.lat,
      lng: need.lng,
      distanceKm: 14.5,
      difficulty: need.isEnclaved ? 'piste_4x4' : 'accessible',
      volunteersCount: 3,
      leadVolunteer: 'Équipe Copilote Opérationnel',
      leadPhone: '0550 14 20 26',
      vehicleType: option.transportMode,
      cargoSummary: need.quantityNeeded,
      checklist: [
        { id: 'cp-1', text: `Option IA retenue : ${option.title}`, done: true },
        { id: 'cp-2', text: `Mitigation : ${option.riskMitigation}`, done: true },
        { id: 'cp-3', text: 'Accusé de réception émargé à destination', done: false }
      ],
      eta: option.estimatedDelay,
      startedAt: 'À l’instant'
    };

    setMissions([newMission, ...missions]);
    globalAuditTrail.append(
      'COPILOT_STRATEGY_EXECUTED',
      newMission.code,
      userRole.toUpperCase(),
      `Stratégie IA approuvée par l'opérateur pour ${need.id} : ${option.title}`
    );
    setAuditBlocks(globalAuditTrail.getBlocks());
    setIsChainValid(globalAuditTrail.verifyChain().isValid);
    showToast(`Option de désenclavement déployée : ${option.title}`);
  };

  const handleSyncOffline = () => {
    const res = globalOfflineQueue.syncAll();
    setOfflinePendingCount(globalOfflineQueue.getPendingCount());
    setAuditBlocks(globalAuditTrail.getBlocks());
    setIsChainValid(globalAuditTrail.verifyChain().isValid);
    showToast(`File synchronisée : ${res.syncedCount} action(s) réconciliées dans le registre BAC.`);
  };

  const handleOpenDonate = useCallback(() => handleOpenPledge(), []);

  return (
    <div className="min-h-screen bg-[#F4F6F8] text-slate-900 flex font-sans selection:bg-teal-100 selection:text-teal-900">
      {/* Collapsible & Minimizable Left Sidebar (Desktop Sticky + Mobile Drawer) */}
      <DesktopSidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        collapsed={isSidebarCollapsed}
        onToggleCollapse={handleToggleSidebar}
        mobileOpen={isMobileSidebarOpen}
        onCloseMobile={handleCloseMobileSidebar}
        language={language}
        badgeCounts={badgeCounts}
        activeScenario={activeScenario}
        onOpenCrisisSelector={handleOpenCrisisSelector}
      />

      {/* Main Content Area with Top Navbar */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen overflow-x-hidden">
        {/* Top Navbar */}
        <DesktopNavbar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          isOffline={isOffline}
          onToggleOffline={handleToggleOffline}
          offlinePendingCount={offlinePendingCount}
          language={language}
          onToggleLanguage={handleToggleLanguage}
          onOpenReportNeed={handleOpenReportNeed}
          onOpenDonate={handleOpenDonate}
          activeScenario={activeScenario}
          onOpenCrisisSelector={handleOpenCrisisSelector}
          badgeCounts={badgeCounts}
          isSidebarCollapsed={isSidebarCollapsed}
          onToggleSidebar={handleToggleSidebar}
          onOpenMobileSidebar={handleOpenMobileSidebar}
        />

        {/* Main Content Viewport */}
        <main className="flex-1 px-3 sm:px-6 lg:px-8 py-4 sm:py-6">
        {activeTab === 'dashboard' && (
          <DashboardView
            needs={needs}
            hubs={hubs}
            missions={missions}
            donations={donations}
            language={language}
            isOffline={isOffline}
            userRole={userRole}
            activeScenario={activeScenario}
            onOpenCrisisSelector={() => setIsCrisisSelectorOpen(true)}
            onNavigateTab={setActiveTab}
            onOpenReportNeed={() => setIsReportModalOpen(true)}
            onOpenPledgeModal={handleOpenPledge}
            onSelectNeed={() => setActiveTab('needs')}
          />
        )}

        {activeTab === 'national' && (
          <NationalOverviewView
            scenarios={allScenarios}
            activeCrisisIds={activeCrisisIds}
            onToggleCrisisActive={handleToggleCrisisActive}
            needs={needs}
            hubs={hubs}
            missions={missions}
            donations={donations}
          />
        )}

        {activeTab === 'automations' && (
          <AutomationsView
            proposals={proposals}
            onAcceptProposal={handleAcceptProposal}
            onRejectProposal={handleRejectProposal}
            onRefreshProposals={refreshRules}
            auditBlocks={auditBlocks}
            isChainValid={isChainValid}
            onOpenCopilotForNeed={needId => {
              const target = needs.find(n => n.id === needId);
              if (target) setCopilotNeed(target);
            }}
          />
        )}

        {activeTab === 'map' && (
          <MapView
            needs={needs}
            hubs={hubs}
            missions={missions}
            language={language}
            onSelectNeed={need => handleOpenPledge(need)}
            onOpenPledgeModal={need => handleOpenPledge(need)}
          />
        )}

        {activeTab === 'needs' && (
          <NeedsView
            needs={needs}
            language={language}
            activeScenario={activeScenario}
            onOpenReportNeed={() => setIsReportModalOpen(true)}
            onOpenPledgeModal={handleOpenPledge}
            onSelectNeed={need => setCopilotNeed(need)}
          />
        )}

        {activeTab === 'donations' && (
          <DonationsView
            donations={donations}
            language={language}
            onOpenDonateModal={() => handleOpenPledge()}
          />
        )}

        {activeTab === 'hubs' && (
          <HubsView
            hubs={hubs}
            language={language}
            onCreateDistributionMission={handleCreateDistributionMission}
          />
        )}

        {activeTab === 'missions' && (
          <MissionsView
            missions={missions}
            language={language}
            onOpenConfirmDelivery={mission => {
              setActiveMissionForDelivery(mission);
              setIsDeliveryModalOpen(true);
            }}
            onToggleChecklistItem={handleToggleChecklistItem}
          />
        )}

        {activeTab === 'volunteers' && (
          <VolunteersView
            language={language}
          />
        )}

        {activeTab === 'reports_ocha' && (
          <HXLReportsView
            language={language}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            userRole={userRole}
            onChangeRole={setUserRole}
            isOffline={isOffline}
            onToggleOffline={() => setIsOffline(!isOffline)}
            language={language}
            onChangeLanguage={setLanguage}
            onSyncNow={handleSyncOffline}
            onOpenDesignTokens={() => setIsTokensModalOpen(true)}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-12 py-8 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-teal-700 text-white flex items-center justify-center font-bold text-xs">
              S
            </div>
            <span className="font-bold text-slate-800">Solidarity · Moteur BAC National</span>
            <span className="text-slate-300">·</span>
            <span>Algorithme de Matching Déterministe & Traçabilité Merkle</span>
          </div>

          <div className="flex items-center gap-4 text-slate-600 flex-wrap justify-center">
            <button
              onClick={() => setIsTokensModalOpen(true)}
              className="hover:text-slate-900 transition-colors"
            >
              Charte & Contrats BAC
            </button>
            <span className="text-slate-300">·</span>
            <span className="text-slate-700 font-semibold">
              Merkle Audit : {isChainValid ? 'Intégrité 100% OK' : 'Anomalie'}
            </span>
            <span className="text-slate-300">·</span>
            <span className="text-teal-700 font-semibold">{activeScenario.region}</span>
          </div>
        </div>
      </footer>
      </div>

      {/* Global Modals */}
      <CrisisSelectorModal
        isOpen={isCrisisSelectorOpen}
        onClose={() => setIsCrisisSelectorOpen(false)}
        activeScenario={activeScenario}
        onSelectScenario={handleSelectScenario}
        onAddCustomScenario={sc => {
          setAllScenarios([sc, ...allScenarios]);
          setActiveScenario(sc);
          showToast(`Nouvelle crise ${sc.name} activée.`);
        }}
      />

      <NeedPledgeModal
        isOpen={isPledgeModalOpen}
        onClose={() => setIsPledgeModalOpen(false)}
        targetNeed={targetNeedForPledge}
        hubs={hubs}
        onSubmitDonation={handleCreateDonation}
      />

      <ReportNeedModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        hubs={hubs}
        defaultCrisisType={activeScenario.type}
        onSubmitNeed={handleReportNeed}
      />

      {activeMissionForDelivery && (
        <DeliveryConfirmModal
          isOpen={isDeliveryModalOpen}
          onClose={() => setIsDeliveryModalOpen(false)}
          mission={activeMissionForDelivery}
          onConfirmDelivery={handleConfirmDelivery}
        />
      )}

      {copilotNeed && (
        <CopilotModal
          isOpen={!!copilotNeed}
          onClose={() => setCopilotNeed(null)}
          need={copilotNeed}
          hubs={hubs}
          onApplyCopilotOption={handleApplyCopilotOption}
        />
      )}

      <DesignTokensModal
        isOpen={isTokensModalOpen}
        onClose={() => setIsTokensModalOpen(false)}
      />

      {/* Floating Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-xl border border-slate-700 text-xs flex items-center gap-2.5 animate-in slide-in-from-bottom duration-200">
          <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
