import React from 'react';
import { 
  HeartHandshake, 
  Flame, 
  Activity,
  Waves,
  Snowflake,
  ShieldAlert, 
  ChevronDown,
  Wifi, 
  WifiOff, 
  Globe, 
  Plus,
  Layers,
  Cpu,
  Sparkles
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
}

export const DesktopNavbar: React.FC<DesktopNavbarProps> = ({
  activeTab,
  onSelectTab,
  isOffline,
  onToggleOffline,
  language,
  onToggleLanguage,
  onOpenReportNeed,
  onOpenDonate,
  activeScenario,
  onOpenCrisisSelector,
  badgeCounts
}) => {
  const isArabic = language === 'ar';

  const getCrisisIcon = (type: CrisisType) => {
    switch (type) {
      case 'wildfire': return <Flame className="w-3.5 h-3.5 text-orange-500" />;
      case 'earthquake': return <Activity className="w-3.5 h-3.5 text-amber-500" />;
      case 'flood': return <Waves className="w-3.5 h-3.5 text-sky-500" />;
      case 'snowstorm': return <Snowflake className="w-3.5 h-3.5 text-blue-400" />;
      case 'humanitarian': return <HeartHandshake className="w-3.5 h-3.5 text-teal-500" />;
      case 'epidemic': return <ShieldAlert className="w-3.5 h-3.5 text-purple-500" />;
    }
  };

  const navItems = [
    { id: 'dashboard' as const, labelFr: 'Dashboard', labelAr: 'لوحة التحكم', badge: null },
    { id: 'national' as const, labelFr: 'Opérations DZ', labelAr: 'العمليات الوطنية', badge: null },
    { id: 'map' as const, labelFr: 'Carte & Matching', labelAr: 'الخريطة والمطابقة', badge: null },
    { id: 'needs' as const, labelFr: 'Besoins', labelAr: 'الاحتياجات', badge: badgeCounts.uncoveredNeeds },
    { id: 'donations' as const, labelFr: 'Dons', labelAr: 'التبرعات', badge: badgeCounts.inTransitDonations },
    { id: 'hubs' as const, labelFr: 'Hubs', labelAr: 'المستودعات', badge: null },
    { id: 'missions' as const, labelFr: 'Convois', labelAr: 'قوافل الإغاثة', badge: badgeCounts.activeMissions },
    { id: 'volunteers' as const, labelFr: 'Bénévoles (§2.6)', labelAr: 'المتطوعون', badge: null },
    { id: 'reports_ocha' as const, labelFr: 'OCHA / HXL', labelAr: 'تقارير أوتشا', badge: null },
    { id: 'automations' as const, labelFr: 'Garanties & Règles', labelAr: 'الأتمتة والضمانات', badge: badgeCounts.pendingProposals, isAi: true },
    { id: 'settings' as const, labelFr: 'Paramètres', labelAr: 'الإعدادات', badge: null },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200/90 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-3 h-16">
        
        {/* Zone 1: Brand Wordmark + Multi-Crisis Context Switcher */}
        <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
          <div className="w-9 h-9 rounded-xl bg-teal-700 text-white flex items-center justify-center shadow-xs">
            <HeartHandshake className="w-5 h-5 text-teal-100" />
          </div>

          <button 
            onClick={() => onSelectTab('dashboard')} 
            className="text-left cursor-pointer mr-0.5"
          >
            <div className="flex items-center gap-1.5">
              <span className="text-lg font-black tracking-tight text-slate-900">
                Solidarity
              </span>
              <span className="text-[10px] font-bold text-teal-800 bg-teal-50 border border-teal-200 px-1.5 py-0.2 rounded hidden sm:inline">
                BAC Ready
              </span>
            </div>
          </button>

          {/* Active Crisis Switcher Button */}
          <button
            onClick={onOpenCrisisSelector}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200/90 text-xs font-bold transition-all shadow-2xs"
            title="Changer de crise active"
          >
            {getCrisisIcon(activeScenario.type)}
            <span className="max-w-[120px] truncate hidden md:inline">{activeScenario.name}</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
          </button>
        </div>

        {/* Zone 2: Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1">
          {navItems.map(item => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-all flex items-center gap-1.5 relative ${
                  isActive
                    ? 'bg-teal-50 text-teal-900 font-bold shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {item.isAi && <Sparkles className="w-3 h-3 text-teal-600" />}
                <span>{isArabic ? item.labelAr : item.labelFr}</span>
                {item.badge !== null && item.badge > 0 && (
                  <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${
                    isActive ? 'bg-teal-700 text-white' : item.isAi ? 'bg-teal-100 text-teal-800' : 'bg-slate-200 text-slate-700'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary Actions & Resilience Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Offline indicator toggle */}
          <button
            onClick={onToggleOffline}
            title={isOffline ? 'Mode Hors-Ligne actif' : 'En ligne'}
            className={`hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
              isOffline
                ? 'bg-amber-50 text-amber-800 border-amber-300'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            {isOffline ? <WifiOff className="w-3.5 h-3.5 text-amber-600" /> : <Wifi className="w-3.5 h-3.5 text-teal-600" />}
            <span className="hidden md:inline">{isOffline ? 'Offline' : 'Online'}</span>
          </button>

          {/* Language Toggle */}
          <button
            onClick={onToggleLanguage}
            className="px-2.5 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1 transition-colors"
          >
            <Globe className="w-3.5 h-3.5 text-teal-600" />
            <span>{language === 'fr' ? 'AR' : 'FR'}</span>
          </button>

          {/* Primary Action Button */}
          <button
            onClick={onOpenDonate}
            className="px-3.5 py-2 bg-teal-700 hover:bg-teal-800 text-white font-bold rounded-xl text-xs shadow-xs transition-colors flex items-center gap-1.5 active:scale-95"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Proposer un Don</span>
            <span className="sm:hidden">Don</span>
          </button>
        </div>
      </div>

      {/* Mobile Secondary Tab Navigation Strip */}
      <div className="lg:hidden flex items-center gap-1 px-4 py-2 bg-slate-50 border-t border-slate-200 overflow-x-auto custom-scrollbar text-xs">
        {navItems.map(item => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`px-3 py-1 rounded-lg font-semibold whitespace-nowrap transition-colors flex items-center gap-1 ${
                isActive ? 'bg-teal-700 text-white font-bold' : 'text-slate-600 hover:bg-slate-200'
              }`}
            >
              <span>{isArabic ? item.labelAr : item.labelFr}</span>
              {item.badge !== null && item.badge > 0 && (
                <span className={`text-[9px] font-bold px-1 rounded-full ${isActive ? 'bg-white text-teal-800' : 'bg-slate-200 text-slate-700'}`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </header>
  );
};
