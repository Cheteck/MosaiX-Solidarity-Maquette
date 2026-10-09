import React from 'react';
import { 
  HeartHandshake, 
  Flame, 
  AlertTriangle, 
  Warehouse, 
  Truck, 
  PlusCircle, 
  ChevronRight, 
  Clock, 
  ShieldAlert,
  Wifi,
  WifiOff
} from 'lucide-react';
import { NeedItem, Hub, Mission, DonationItem, AppLanguage, UserRole } from '../../types/crisis';
import { JijelMap } from '../JijelMap';

interface DashboardScreenProps {
  needs: NeedItem[];
  hubs: Hub[];
  missions: Mission[];
  donations: DonationItem[];
  language: AppLanguage;
  isOffline: boolean;
  userRole: UserRole;
  onNavigateTab: (tab: 'home' | 'map' | 'needs' | 'donations' | 'missions') => void;
  onOpenReportNeed: () => void;
  onOpenDonate: () => void;
  onSelectNeed: (need: NeedItem) => void;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  needs,
  hubs,
  missions,
  donations,
  language,
  isOffline,
  userRole,
  onNavigateTab,
  onOpenReportNeed,
  onOpenDonate,
  onSelectNeed
}) => {
  const isArabic = language === 'ar';
  const uncoveredCount = needs.filter(n => n.coverageStatus !== 'covered').length;
  const inTransitDonations = donations.filter(d => d.status === 'in_transit' || d.status === 'hub_received').length;
  const saturatedHubs = hubs.filter(h => h.isSaturated).length;
  const activeMissions = missions.filter(m => m.status === 'in_route').length;

  return (
    <div className={`p-4 space-y-4 pb-6 ${isArabic ? 'font-arabic text-right' : ''}`}>
      {/* Header Bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-teal-800 text-white flex items-center justify-center shadow-sm">
            <HeartHandshake className="w-5 h-5 text-teal-200" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="text-sm font-extrabold text-slate-900 tracking-tight">Solidarity</h1>
              <span className="text-[10px] font-medium text-orange-600 bg-orange-50 border border-orange-200 px-1.5 py-0.2 rounded">
                DZ-18
              </span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium">
              {isArabic ? 'حرائق غابات جيجل 2026' : 'Incendies Jijel 2026'}
            </p>
          </div>
        </div>

        {/* Offline / Online Sync Pill */}
        <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-medium border ${
          isOffline 
            ? 'bg-amber-50 text-amber-800 border-amber-200' 
            : 'bg-teal-50 text-teal-800 border-teal-200'
        }`}>
          {isOffline ? (
            <>
              <WifiOff className="w-2.5 h-2.5 text-amber-700" />
              <span>Hors-ligne (PWA)</span>
            </>
          ) : (
            <>
              <span className="w-1.5 h-1.5 rounded-full bg-teal-600 animate-pulse" />
              <span>Synchro en direct</span>
            </>
          )}
        </div>
      </div>

      {/* Synthesis Metric Grid (4 Cards) */}
      <div className="grid grid-cols-2 gap-2.5">
        {/* Card 1: Besoins non couverts */}
        <div 
          onClick={() => onNavigateTab('needs')}
          className="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-xs hover:border-orange-300 transition-colors cursor-pointer group"
        >
          <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
            <span className="font-medium">{isArabic ? 'احتياجات غير مغطاة' : 'Besoins non couverts'}</span>
            <Flame className="w-3.5 h-3.5 text-orange-600" />
          </div>
          <div className="text-xl font-extrabold text-slate-900 tabular-nums">
            {uncoveredCount}
            <span className="text-xs font-normal text-slate-400 ml-1">/ {needs.length}</span>
          </div>
          <p className="text-[10px] text-orange-700 font-medium mt-1">
            {isArabic ? '2 ذات أولوية قصوى' : '2 urgences critiques'}
          </p>
        </div>

        {/* Card 2: Dons en cours */}
        <div 
          onClick={() => onNavigateTab('donations')}
          className="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-xs hover:border-teal-300 transition-colors cursor-pointer group"
        >
          <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
            <span className="font-medium">{isArabic ? 'تبرعات في المسار' : 'Dons en transit'}</span>
            <HeartHandshake className="w-3.5 h-3.5 text-teal-700" />
          </div>
          <div className="text-xl font-extrabold text-slate-900 tabular-nums">
            {inTransitDonations}
            <span className="text-xs font-normal text-slate-400 ml-1">lots</span>
          </div>
          <p className="text-[10px] text-teal-700 font-medium mt-1">
            {isArabic ? 'تتبع فوري متاح' : 'Traçabilité active'}
          </p>
        </div>

        {/* Card 3: Hubs Saturés */}
        <div 
          onClick={() => onNavigateTab('map')}
          className="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-xs hover:border-amber-300 transition-colors cursor-pointer group"
        >
          <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
            <span className="font-medium">{isArabic ? 'مستودعات مشبعة' : 'Hubs saturés'}</span>
            <Warehouse className="w-3.5 h-3.5 text-amber-600" />
          </div>
          <div className="text-xl font-extrabold text-slate-900 tabular-nums">
            {saturatedHubs}
            <span className="text-xs font-normal text-slate-400 ml-1">/ {hubs.length}</span>
          </div>
          <p className="text-[10px] text-amber-700 font-medium mt-1">
            Taher à 88% capacité
          </p>
        </div>

        {/* Card 4: Missions Actives */}
        <div 
          onClick={() => onNavigateTab('missions')}
          className="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-xs hover:border-sky-300 transition-colors cursor-pointer group"
        >
          <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
            <span className="font-medium">{isArabic ? 'قوافل الإغاثة' : 'Missions actives'}</span>
            <Truck className="w-3.5 h-3.5 text-sky-600" />
          </div>
          <div className="text-xl font-extrabold text-slate-900 tabular-nums">
            {activeMissions}
            <span className="text-xs font-normal text-slate-400 ml-1">convois</span>
          </div>
          <p className="text-[10px] text-sky-700 font-medium mt-1">
            {missions[0]?.destination || 'En route'}
          </p>
        </div>
      </div>

      {/* Miniature Interactive Crisis Map */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-slate-800">
            {isArabic ? 'خريطة العمليات الميدانية' : 'Carte Opérationnelle de Crise'}
          </span>
          <button
            onClick={() => onNavigateTab('map')}
            className="text-teal-700 hover:text-teal-900 text-[11px] font-semibold flex items-center gap-0.5"
          >
            {isArabic ? 'تكبير الخريطة' : 'Plein écran'}
            <ChevronRight className="w-3 h-3" />
          </button>
        </div>
        <JijelMap
          needs={needs}
          hubs={hubs}
          missions={missions}
          compact={true}
          interactive={true}
          onSelectNeed={onSelectNeed}
        />
      </div>

      {/* Quick Action CTA Strip */}
      <div className="grid grid-cols-3 gap-2">
        <button
          onClick={onOpenReportNeed}
          className="p-2.5 bg-orange-600 hover:bg-orange-700 active:scale-95 text-white rounded-xl flex flex-col items-center justify-center text-center transition-all shadow-sm"
        >
          <Flame className="w-4 h-4 mb-1" />
          <span className="text-[10px] font-bold leading-tight">
            {isArabic ? 'إبلاغ عن حاجة' : 'Signaler un besoin'}
          </span>
        </button>

        <button
          onClick={onOpenDonate}
          className="p-2.5 bg-teal-700 hover:bg-teal-800 active:scale-95 text-white rounded-xl flex flex-col items-center justify-center text-center transition-all shadow-sm"
        >
          <HeartHandshake className="w-4 h-4 mb-1" />
          <span className="text-[10px] font-bold leading-tight">
            {isArabic ? 'اقتراح تبرع' : 'Proposer un don'}
          </span>
        </button>

        <button
          onClick={() => onNavigateTab('missions')}
          className="p-2.5 bg-slate-900 hover:bg-slate-800 active:scale-95 text-white rounded-xl flex flex-col items-center justify-center text-center transition-all shadow-sm"
        >
          <Truck className="w-4 h-4 mb-1" />
          <span className="text-[10px] font-bold leading-tight">
            {isArabic ? 'قوافل الإغاثة' : 'Voir les missions'}
          </span>
        </button>
      </div>

      {/* Critical Alert Spotlight */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-slate-800 flex items-center gap-1">
            <ShieldAlert className="w-3.5 h-3.5 text-red-600" />
            {isArabic ? 'تنبيهات ذات أولوية قصوى' : 'Besoins critiques prioritaires'}
          </span>
          <span className="text-[11px] text-slate-500">Jijel Relief</span>
        </div>

        <div className="space-y-2">
          {needs.slice(0, 2).map(need => (
            <div
              key={need.id}
              onClick={() => onSelectNeed(need)}
              className="bg-white p-3 rounded-xl border border-red-200 hover:border-red-400 transition-colors cursor-pointer shadow-2xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-red-600 shrink-0" />
                    <h4 className="text-xs font-bold text-slate-900 truncate">
                      {isArabic ? need.titleAr : need.title}
                    </h4>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-0.5 line-clamp-1">
                    {need.location} ({need.commune})
                  </p>
                </div>
                {need.isEnclaved && (
                  <span className="text-[9px] font-bold text-amber-800 bg-amber-100 px-1.5 py-0.5 rounded shrink-0">
                    4x4 requis
                  </span>
                )}
              </div>

              <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500">
                <span className="font-semibold text-teal-800">{need.quantityNeeded}</span>
                <span className="flex items-center gap-1 text-slate-400">
                  <Clock className="w-2.5 h-2.5" />
                  {need.timestamp}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
