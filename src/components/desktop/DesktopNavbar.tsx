import React from 'react';
import { 
  HeartHandshake, 
  ChevronDown,
  Wifi, 
  WifiOff, 
  Globe, 
  Plus,
  Flame, 
  Activity,
  Waves,
  Snowflake,
  ShieldAlert,
  PanelLeftClose,
  PanelLeftOpen,
  Menu
} from 'lucide-react';
import { AppLanguage, CrisisScenario, CrisisType } from '../../types/crisis';

export type NavTabType = 
  | 'dashboard' 
  | 'national'
  | 'map' 
  | 'needs' 
  | 'donations' 
  | 'hubs' 
  | 'missions' 
  | 'volunteers'
  | 'reports_ocha'
  | 'automations' 
  | 'settings';

interface DesktopNavbarProps {
  activeTab: NavTabType;
  onSelectTab: (tab: NavTabType) => void;
  isOffline: boolean;
  onToggleOffline: () => void;
  offlinePendingCount?: number;
  language: AppLanguage;
  onToggleLanguage: () => void;
  onOpenReportNeed: () => void;
  onOpenDonate: () => void;
  activeScenario: CrisisScenario;
  onOpenCrisisSelector: () => void;
  badgeCounts: {
    uncoveredNeeds: number;
    inTransitDonations: number;
    activeMissions: number;
    pendingProposals: number;
  };
  isSidebarCollapsed: boolean;
  onToggleSidebar: () => void;
  onOpenMobileSidebar: () => void;
}

export const DesktopNavbar: React.FC<DesktopNavbarProps> = React.memo(({
  activeTab,
  isOffline,
  onToggleOffline,
  offlinePendingCount = 0,
  language,
  onToggleLanguage,
  onOpenReportNeed,
  onOpenDonate,
  activeScenario,
  onOpenCrisisSelector,
  badgeCounts,
  isSidebarCollapsed,
  onToggleSidebar,
  onOpenMobileSidebar
}) => {
  const isArabic = language === 'ar';

  const getCrisisIcon = (type: CrisisType) => {
    switch (type) {
      case 'wildfire': return <Flame className="w-3.5 h-3.5 text-orange-500 shrink-0" />;
      case 'earthquake': return <Activity className="w-3.5 h-3.5 text-amber-500 shrink-0" />;
      case 'flood': return <Waves className="w-3.5 h-3.5 text-sky-500 shrink-0" />;
      case 'snowstorm': return <Snowflake className="w-3.5 h-3.5 text-blue-400 shrink-0" />;
      case 'humanitarian': return <HeartHandshake className="w-3.5 h-3.5 text-teal-500 shrink-0" />;
      case 'epidemic': return <ShieldAlert className="w-3.5 h-3.5 text-purple-500 shrink-0" />;
    }
  };

  const getTabLabel = (tab: NavTabType) => {
    switch(tab) {
      case 'dashboard': return isArabic ? 'لوحة التحكم' : 'Tableau de bord Opérationnel';
      case 'national': return isArabic ? 'العمليات الوطنية' : 'Opérations Nationales Multi-Wilayas';
      case 'map': return isArabic ? 'الخريطة والمطابقة' : 'Carte & Géolocalisation Intelligente';
      case 'needs': return isArabic ? 'الاحتياجات' : 'Registre des Besoins (§2.2)';
      case 'donations': return isArabic ? 'التبرعات' : 'Dons & Ressources Physiques (§2.3)';
      case 'hubs': return isArabic ? 'المستودعات' : 'Hubs Logistiques & Capacité';
      case 'missions': return isArabic ? 'قوافل الإغاثة' : 'Convois & Planification (§2.4)';
      case 'volunteers': return isArabic ? 'المتطوعون' : 'Bénévoles & Sécurité (§2.6)';
      case 'reports_ocha': return isArabic ? 'تقارير أوتشا' : 'Synthèse Situation OCHA / HXL (§2.11)';
      case 'automations': return isArabic ? 'الأتمتة والضمانات' : 'Garanties & Règles BAC (§2, §7, §8)';
      case 'settings': return isArabic ? 'الإعدادات' : 'Paramètres du Système';
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200/90 shadow-2xs">
      <div className="px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-3 h-14 sm:h-16">
        
        {/* Left Side: Mobile Menu Button / Desktop Sidebar Toggle + Title */}
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
          {/* Mobile Menu Hamburger */}
          <button
            onClick={onOpenMobileSidebar}
            className="lg:hidden p-2 rounded-xl text-slate-700 hover:text-slate-900 hover:bg-slate-100 active:scale-95 border border-slate-200 transition-all shrink-0"
            title="Ouvrir le menu de navigation"
            aria-label="Ouvrir le menu de navigation"
          >
            <Menu className="w-5 h-5 text-slate-700" />
          </button>

          {/* Desktop Toggle Button */}
          <button
            onClick={onToggleSidebar}
            className="hidden lg:flex p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 active:scale-95 border border-slate-200/80 transition-all shrink-0"
            title={isSidebarCollapsed ? "Déplier la sidebar (Ctrl+B)" : "Réduire la sidebar (Ctrl+B)"}
            aria-label="Basculer la barre latérale"
          >
            {isSidebarCollapsed ? (
              <PanelLeftOpen className="w-5 h-5 text-slate-700" />
            ) : (
              <PanelLeftClose className="w-5 h-5 text-slate-700" />
            )}
          </button>

          {/* Current Page Title & Context */}
          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              <h1 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                {getTabLabel(activeTab)}
              </h1>
              <span className="hidden sm:inline-block w-1 h-1 rounded-full bg-slate-300 shrink-0" />
              <button
                onClick={onOpenCrisisSelector}
                className="flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-2 py-0.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-[11px] sm:text-xs font-semibold transition-colors shrink-0"
                title="Changer de crise active"
              >
                {getCrisisIcon(activeScenario.type)}
                <span className="max-w-[75px] sm:max-w-[120px] truncate">{activeScenario.name}</span>
                <ChevronDown className="w-3 h-3 text-slate-500" />
              </button>
            </div>
            <span className="text-[10px] sm:text-[11px] text-slate-500 font-medium truncate">
              Wilaya {activeScenario.wilayaCode} • {activeScenario.region.split('(')[0].trim()}
            </span>
          </div>
        </div>

        {/* Center: Live Pulse Status */}
        <div className="hidden xl:flex items-center gap-3 text-xs text-slate-600 shrink-0">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200/90 font-medium">
            <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse" />
            <span className="font-semibold text-slate-800">Moteur BAC</span>
            <span className="text-slate-300">•</span>
            <span>{badgeCounts.uncoveredNeeds} besoins</span>
            <span className="text-slate-300">•</span>
            <span>{badgeCounts.activeMissions} convois</span>
          </div>
        </div>

        {/* Right Side: Resiliency controls, Language, Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Offline indicator toggle */}
          <button
            onClick={onToggleOffline}
            title={isOffline ? 'Mode Hors-Ligne actif (file locale synchrone)' : 'Connecté au réseau'}
            className={`relative flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
              isOffline
                ? 'bg-amber-50 text-amber-900 border-amber-300 shadow-2xs'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            {isOffline ? <WifiOff className="w-3.5 h-3.5 text-amber-600" /> : <Wifi className="w-3.5 h-3.5 text-teal-600" />}
            <span className="hidden sm:inline font-mono text-[11px]">{isOffline ? 'OFFLINE' : 'ONLINE'}</span>
            {offlinePendingCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-amber-600 text-white text-[10px] font-bold">
                {offlinePendingCount}
              </span>
            )}
          </button>

          {/* Language Toggle */}
          <button
            onClick={onToggleLanguage}
            className="px-2 sm:px-2.5 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1 transition-colors"
            title="Changer la langue (FR / AR)"
          >
            <Globe className="w-3.5 h-3.5 text-teal-600" />
            <span>{language === 'fr' ? 'AR' : 'FR'}</span>
          </button>

          {/* Primary Action Button (Signaler Besoin) */}
          <button
            onClick={onOpenReportNeed}
            className="hidden md:flex px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold rounded-xl text-xs border border-slate-300 transition-colors items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5 text-slate-600" />
            <span>Signaler</span>
          </button>

          {/* Primary Action Button (Faire un Don) */}
          <button
            onClick={onOpenDonate}
            className="px-2.5 sm:px-3.5 py-1.5 bg-teal-700 hover:bg-teal-800 text-white font-bold rounded-xl text-xs shadow-xs transition-transform active:scale-95 flex items-center gap-1.5"
          >
            <HeartHandshake className="w-3.5 h-3.5 text-teal-100" />
            <span className="hidden sm:inline">Proposer Don</span>
            <span className="sm:hidden">Don</span>
          </button>
        </div>
      </div>
    </header>
  );
});
