/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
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
  Layers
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
  CrisisType 
} from './types/crisis';
import { DesktopNavbar } from './components/desktop/DesktopNavbar';
import { DashboardView } from './components/desktop/DashboardView';
import { MapView } from './components/desktop/MapView';
import { NeedsView } from './components/desktop/NeedsView';
import { DonationsView } from './components/desktop/DonationsView';
import { HubsView } from './components/desktop/HubsView';
import { MissionsView } from './components/desktop/MissionsView';
import { SettingsView } from './components/desktop/SettingsView';
import { NeedPledgeModal } from './components/NeedPledgeModal';
import { ReportNeedModal } from './components/ReportNeedModal';
import { DeliveryConfirmModal } from './components/DeliveryConfirmModal';
import { DesignTokensModal } from './components/DesignTokensModal';
import { CrisisSelectorModal } from './components/CrisisSelectorModal';

export default function App() {
  // Active Crisis Scenario (Multi-Crisis Engine)
  const [activeScenario, setActiveScenario] = useState<CrisisScenario>(CRISIS_SCENARIOS[0]);
  const [allScenarios, setAllScenarios] = useState<CrisisScenario[]>(CRISIS_SCENARIOS);
  const [isCrisisSelectorOpen, setIsCrisisSelectorOpen] = useState(false);

  // Navigation State
  const [activeTab, setActiveTab] = useState<'dashboard' | 'map' | 'needs' | 'donations' | 'hubs' | 'missions' | 'settings'>('dashboard');

  // Crisis Data State
  const [needs, setNeeds] = useState<NeedItem[]>(INITIAL_NEEDS);
  const [donations, setDonations] = useState<DonationItem[]>(INITIAL_DONATIONS);
  const [hubs, setHubs] = useState<Hub[]>(INITIAL_HUBS);
  const [missions, setMissions] = useState<Mission[]>(INITIAL_MISSIONS);
  const [language, setLanguage] = useState<AppLanguage>('fr');
  const [isOffline, setIsOffline] = useState<boolean>(false);
  const [userRole, setUserRole] = useState<UserRole>('reporter');

  // Modals State
  const [isPledgeModalOpen, setIsPledgeModalOpen] = useState(false);
  const [targetNeedForPledge, setTargetNeedForPledge] = useState<NeedItem | null>(null);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isDeliveryModalOpen, setIsDeliveryModalOpen] = useState(false);
  const [activeMissionForDelivery, setActiveMissionForDelivery] = useState<Mission | null>(null);
  const [isTokensModalOpen, setIsTokensModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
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
      trackingCode: `DZ-${activeScenario.wilayaCode.replace('DZ-', '')}-${Math.floor(1000 + Math.random() * 9000)}`,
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

    showToast(`Don ${newDonation.trackingCode} enregistré avec succès au Hub de destination.`);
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
    showToast(`Nouveau besoin d'urgence diffusé pour ${newNeed.location} (${newNeed.commune})`);
  };

  const handleConfirmDelivery = (missionId: string, recipientName: string, signature: string) => {
    setMissions(prev => prev.map(m => {
      if (m.id === missionId) {
        return {
          ...m,
          status: 'completed',
          checklist: m.checklist.map(c => ({ ...c, done: true })),
          proofDelivered: {
            signatureName: signature || recipientName,
            photoAttached: true,
            timestamp: 'À l’instant'
          }
        };
      }
      return m;
    }));

    showToast(`Mission ${missionId.toUpperCase()} certifiée livrée avec signature & accusé de réception`);
  };

  const handleToggleChecklistItem = (missionId: string, itemId: string) => {
    setMissions(prev => prev.map(m => {
      if (m.id === missionId) {
        return {
          ...m,
          checklist: m.checklist.map(c => c.id === itemId ? { ...c, done: !c.done } : c)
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
      code: `CONVOI-${Math.floor(10 + Math.random() * 89)}`,
      title: `Ravitaillement d'urgence (${activeScenario.name}) depuis ${hub.name.split(':')[0]}`,
      type: 'convoy',
      status: 'in_route',
      departureHub: hub.name,
      destination: `Zone sinistrée ${activeScenario.region.split('(')[0]}`,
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
    setActiveTab('missions');
    showToast(`Ordre de convoi ${newMission.code} déclenché pour la crise ${activeScenario.name}.`);
  };

  const handleSelectScenario = (sc: CrisisScenario) => {
    setActiveScenario(sc);
    showToast(`Théâtre d'opérations basculé sur : ${sc.name} (${sc.region})`);
  };

  const handleAddCustomScenario = (sc: CrisisScenario) => {
    setAllScenarios([sc, ...allScenarios]);
    setActiveScenario(sc);
    showToast(`Nouvelle cellule de crise ${sc.name} activée avec succès.`);
  };

  return (
    <div className="min-h-screen bg-[#F4F6F8] text-slate-900 flex flex-col font-sans selection:bg-teal-100 selection:text-teal-900">
      {/* Real Responsive Desktop / Mobile Navigation Bar with Multi-Crisis Switcher */}
      <DesktopNavbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        isOffline={isOffline}
        onToggleOffline={() => setIsOffline(!isOffline)}
        language={language}
        onToggleLanguage={() => setLanguage(language === 'fr' ? 'ar' : 'fr')}
        onOpenReportNeed={() => setIsReportModalOpen(true)}
        onOpenDonate={() => handleOpenPledge()}
        activeScenario={activeScenario}
        onOpenCrisisSelector={() => setIsCrisisSelectorOpen(true)}
        badgeCounts={{
          uncoveredNeeds: needs.filter(n => n.coverageStatus !== 'covered').length,
          inTransitDonations: donations.filter(d => d.status === 'in_transit' || d.status === 'hub_received').length,
          activeMissions: missions.filter(m => m.status === 'in_route').length
        }}
      />

      {/* Main Content Viewport */}
      <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6">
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
            onSelectNeed={need => {
              setActiveTab('needs');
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
            onSelectNeed={need => handleOpenPledge(need)}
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

        {activeTab === 'settings' && (
          <SettingsView
            userRole={userRole}
            onChangeRole={setUserRole}
            isOffline={isOffline}
            onToggleOffline={() => setIsOffline(!isOffline)}
            language={language}
            onChangeLanguage={setLanguage}
            onSyncNow={() => showToast('Cache local PWA synchronisé (0 requête en attente)')}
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
            <span className="font-bold text-slate-800">Solidarity · Plateforme Multi-Crises</span>
            <span className="text-slate-300">·</span>
            <span>Coordination Humanitaire, Secours Telluriques & Aléas Météo</span>
          </div>

          <div className="flex items-center gap-4 text-slate-600 flex-wrap justify-center">
            <button
              onClick={() => setIsTokensModalOpen(true)}
              className="hover:text-slate-900 transition-colors"
            >
              Charte UI & Architecture
            </button>
            <span className="text-slate-300">·</span>
            <a href="tel:14" className="text-red-700 font-bold hover:underline">
              Protection Civile : 14 / 1021
            </a>
            <span className="text-slate-300">·</span>
            <a href="tel:1055" className="text-slate-700 font-semibold hover:underline">
              Gendarmerie : 1055
            </a>
            <span className="text-slate-300">·</span>
            <span className="text-teal-700 font-semibold">{activeScenario.region}</span>
          </div>
        </div>
      </footer>

      {/* Global Modals */}
      <CrisisSelectorModal
        isOpen={isCrisisSelectorOpen}
        onClose={() => setIsCrisisSelectorOpen(false)}
        activeScenario={activeScenario}
        onSelectScenario={handleSelectScenario}
        onAddCustomScenario={handleAddCustomScenario}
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
