import React from 'react';
import { 
  Home, 
  Map, 
  ClipboardList, 
  HeartHandshake, 
  Truck, 
  Wifi, 
  WifiOff, 
  Maximize2,
  Minimize2,
  Flame
} from 'lucide-react';
import { AppLanguage } from '../types/crisis';

interface PhoneFrameProps {
  screenId: string;
  screenLabel: string;
  screenNumber: number;
  activeTab: 'home' | 'map' | 'needs' | 'donations' | 'missions';
  onTabChange?: (tab: 'home' | 'map' | 'needs' | 'donations' | 'missions') => void;
  isOffline?: boolean;
  language?: AppLanguage;
  badgeCounts?: {
    needs?: number;
    donations?: number;
    missions?: number;
  };
  children: React.ReactNode;
  onMaximize?: () => void;
  isMaximized?: boolean;
}

export const PhoneFrame: React.FC<PhoneFrameProps> = ({
  screenId,
  screenLabel,
  screenNumber,
  activeTab,
  onTabChange,
  isOffline = false,
  language = 'fr',
  badgeCounts = { needs: 4, donations: 3, missions: 2 },
  children,
  onMaximize,
  isMaximized = false
}) => {
  const isArabic = language === 'ar';

  const tabLabels = {
    fr: {
      home: 'Accueil',
      map: 'Carte',
      needs: 'Besoins',
      donations: 'Dons',
      missions: 'Missions'
    },
    ar: {
      home: 'الرئيسية',
      map: 'الخريطة',
      needs: 'الاحتياجات',
      donations: 'التبرعات',
      missions: 'المهام'
    }
  }[language];

  return (
    <div className={`flex flex-col items-center ${isMaximized ? 'w-full max-w-md mx-auto' : 'w-[360px] shrink-0'}`}>
      {/* Device Header Tag (UI Mockup Figma Style Label) */}
      <div className="w-full flex items-center justify-between mb-2.5 px-2">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-[11px] font-bold flex items-center justify-center shadow-sm">
            0{screenNumber}
          </span>
          <span className="text-xs font-semibold text-slate-800 tracking-tight">
            {screenLabel}
          </span>
        </div>

        {onMaximize && (
          <button
            onClick={onMaximize}
            className="p-1 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 transition-colors"
            title={isMaximized ? 'Réduire' : 'Agrandir / Tester ce mobile'}
          >
            {isMaximized ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        )}
      </div>

      {/* Realistic Smartphone Chassis */}
      <div className="w-full h-[730px] bg-slate-950 p-[10px] rounded-[44px] phone-shadow relative flex flex-col border-[4px] border-slate-800/80">
        {/* Dynamic Island / Speaker Pill */}
        <div className="absolute top-[15px] left-1/2 -translate-x-1/2 z-40 bg-black w-24 h-5 rounded-full flex items-center justify-between px-2.5 shadow-sm">
          <div className="w-2.5 h-2.5 rounded-full bg-slate-900 border border-slate-800" />
          <div className="w-2.5 h-2.5 rounded-full bg-slate-900/90" />
        </div>

        {/* Screen Bezel Inside */}
        <div className="w-full h-full bg-neutral-50 rounded-[34px] overflow-hidden flex flex-col relative text-slate-800 select-none screen-shadow">
          
          {/* iOS / Android Status Bar */}
          <div className="w-full h-10 px-6 pt-2 flex items-center justify-between text-[11px] font-semibold text-slate-700 shrink-0 z-30 select-none">
            <span>09:57</span>
            <div className="flex items-center gap-1.5">
              {isOffline ? (
                <span className="flex items-center gap-1 text-amber-700 bg-amber-100/80 px-1.5 py-0.5 rounded text-[9px]">
                  <WifiOff className="w-2.5 h-2.5" /> Hors-ligne
                </span>
              ) : (
                <span className="flex items-center gap-0.5 text-slate-600">
                  <Wifi className="w-3 h-3 text-teal-700" /> 5G
                </span>
              )}
              <div className="w-5 h-2.5 border border-slate-700 rounded-sm p-0.5 flex items-center">
                <div className="h-full bg-slate-800 rounded-xs w-4/5" />
              </div>
            </div>
          </div>

          {/* Screen Scrollable Content Body */}
          <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col relative">
            {children}
          </div>

          {/* Bottom Fixed Navigation Bar (5 Tabs) */}
          <nav className="h-16 bg-white/95 backdrop-blur-md border-t border-slate-200/80 px-2 flex items-center justify-around shrink-0 z-30">
            {/* Tab 1: Accueil */}
            <button
              onClick={() => onTabChange && onTabChange('home')}
              className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
                activeTab === 'home' ? 'text-teal-700 font-semibold' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Home className="w-5 h-5" />
              <span className="text-[10px] mt-0.5">{tabLabels.home}</span>
            </button>

            {/* Tab 2: Carte */}
            <button
              onClick={() => onTabChange && onTabChange('map')}
              className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
                activeTab === 'map' ? 'text-teal-700 font-semibold' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Map className="w-5 h-5" />
              <span className="text-[10px] mt-0.5">{tabLabels.map}</span>
            </button>

            {/* Tab 3: Besoins */}
            <button
              onClick={() => onTabChange && onTabChange('needs')}
              className={`flex flex-col items-center justify-center flex-1 py-1 relative transition-colors ${
                activeTab === 'needs' ? 'text-teal-700 font-semibold' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <div className="relative">
                <ClipboardList className="w-5 h-5" />
                {badgeCounts.needs ? (
                  <span className="absolute -top-1 -right-2 bg-orange-600 text-white rounded-full text-[9px] w-4 h-4 flex items-center justify-center font-bold">
                    {badgeCounts.needs}
                  </span>
                ) : null}
              </div>
              <span className="text-[10px] mt-0.5">{tabLabels.needs}</span>
            </button>

            {/* Tab 4: Dons */}
            <button
              onClick={() => onTabChange && onTabChange('donations')}
              className={`flex flex-col items-center justify-center flex-1 py-1 relative transition-colors ${
                activeTab === 'donations' ? 'text-teal-700 font-semibold' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <div className="relative">
                <HeartHandshake className="w-5 h-5" />
                {badgeCounts.donations ? (
                  <span className="absolute -top-1 -right-2 bg-teal-600 text-white rounded-full text-[9px] w-4 h-4 flex items-center justify-center font-bold">
                    {badgeCounts.donations}
                  </span>
                ) : null}
              </div>
              <span className="text-[10px] mt-0.5">{tabLabels.donations}</span>
            </button>

            {/* Tab 5: Missions */}
            <button
              onClick={() => onTabChange && onTabChange('missions')}
              className={`flex flex-col items-center justify-center flex-1 py-1 relative transition-colors ${
                activeTab === 'missions' ? 'text-teal-700 font-semibold' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <div className="relative">
                <Truck className="w-5 h-5" />
                {badgeCounts.missions ? (
                  <span className="absolute -top-1 -right-2 bg-sky-600 text-white rounded-full text-[9px] w-4 h-4 flex items-center justify-center font-bold">
                    {badgeCounts.missions}
                  </span>
                ) : null}
              </div>
              <span className="text-[10px] mt-0.5">{tabLabels.missions}</span>
            </button>
          </nav>

          {/* iPhone Home Indicator bar */}
          <div className="w-full bg-white pb-1 pt-0.5 flex justify-center shrink-0">
            <div className="w-32 h-1 bg-slate-300 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
};
