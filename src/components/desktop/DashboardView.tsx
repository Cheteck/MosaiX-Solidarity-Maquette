import React from 'react';
import { 
  Flame, 
  Activity,
  Waves,
  Snowflake,
  HeartHandshake, 
  Warehouse, 
  Truck, 
  AlertTriangle, 
  ShieldAlert, 
  MapPin, 
  Clock, 
  ArrowRight, 
  Phone,
  Plus,
  Compass,
  Layers
} from 'lucide-react';
import { NeedItem, Hub, Mission, DonationItem, AppLanguage, UserRole, CrisisScenario, CrisisType } from '../../types/crisis';
import { JijelMap } from '../JijelMap';

interface DashboardViewProps {
  needs: NeedItem[];
  hubs: Hub[];
  missions: Mission[];
  donations: DonationItem[];
  language: AppLanguage;
  isOffline: boolean;
  userRole: UserRole;
  activeScenario: CrisisScenario;
  onOpenCrisisSelector: () => void;
  onNavigateTab: (tab: 'dashboard' | 'map' | 'needs' | 'donations' | 'hubs' | 'missions' | 'settings') => void;
  onOpenReportNeed: () => void;
  onOpenPledgeModal: (need?: NeedItem) => void;
  onSelectNeed: (need: NeedItem) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  needs,
  hubs,
  missions,
  donations,
  language,
  isOffline,
  userRole,
  activeScenario,
  onOpenCrisisSelector,
  onNavigateTab,
  onOpenReportNeed,
  onOpenPledgeModal,
  onSelectNeed
}) => {
  const isArabic = language === 'ar';
  
  // Filter items matching active crisis type or show all
  const crisisNeeds = needs.filter(n => !n.crisisType || n.crisisType === activeScenario.type);
  const displayNeeds = crisisNeeds.length > 0 ? crisisNeeds : needs;

  const uncoveredNeeds = displayNeeds.filter(n => n.coverageStatus !== 'covered');
  const inTransitDonations = donations.filter(d => d.status === 'in_transit' || d.status === 'hub_received');
  const saturatedHubs = hubs.filter(h => h.isSaturated);
  const activeMissions = missions.filter(m => m.status === 'in_route');

  const getCrisisIcon = (type: CrisisType) => {
    switch (type) {
      case 'wildfire': return <Flame className="w-4 h-4 text-orange-400 animate-pulse" />;
      case 'earthquake': return <Activity className="w-4 h-4 text-amber-400 animate-pulse" />;
      case 'flood': return <Waves className="w-4 h-4 text-sky-400 animate-pulse" />;
      case 'snowstorm': return <Snowflake className="w-4 h-4 text-blue-300 animate-pulse" />;
      case 'humanitarian': return <HeartHandshake className="w-4 h-4 text-teal-300 animate-pulse" />;
      case 'epidemic': return <ShieldAlert className="w-4 h-4 text-purple-400 animate-pulse" />;
    }
  };

  return (
    <div className={`space-y-6 max-w-7xl mx-auto ${isArabic ? 'font-arabic text-right' : ''}`}>
      {/* Crisis Context Hero Strip */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white rounded-3xl p-6 shadow-md border border-slate-700/60 relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-96 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-teal-500/10 via-transparent to-transparent pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap text-xs">
              <button
                onClick={onOpenCrisisSelector}
                className="bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold px-3 py-1 rounded-full border border-slate-600 flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                {getCrisisIcon(activeScenario.type)}
                <span>{activeScenario.name} ({activeScenario.region})</span>
                <span className="text-teal-400 ml-1 text-[11px] underline">Changer d'aléa</span>
              </button>
              <span className="text-slate-400">·</span>
              <span className="text-slate-300 font-medium">{activeScenario.weatherConditions}</span>
            </div>

            <h1 className="text-xl md:text-2xl font-black tracking-tight text-white">
              {isArabic ? activeScenario.nameAr : activeScenario.name} · {activeScenario.region}
            </h1>
            <p className="text-xs md:text-sm text-slate-300 max-w-3xl leading-relaxed">
              {activeScenario.tagline}. {activeScenario.primaryNeedsSummary}. Plateforme de solidarité et de secours opérationnel Solidarity.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 shrink-0">
            <button
              onClick={onOpenReportNeed}
              className="px-4 py-2.5 bg-orange-600 hover:bg-orange-500 active:scale-95 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-sm transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>{isArabic ? 'إبلاغ عن حاجة عاجلة' : 'Signaler un besoin'}</span>
            </button>
            <button
              onClick={() => onOpenPledgeModal()}
              className="px-4 py-2.5 bg-teal-600 hover:bg-teal-500 active:scale-95 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-sm transition-all"
            >
              <HeartHandshake className="w-4 h-4" />
              <span>{isArabic ? 'تقديم نية تبرع' : 'Proposer un don'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Synthesis 4 KPI Cards Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Card 1: Besoins non couverts */}
        <div 
          onClick={() => onNavigateTab('needs')}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs hover:border-orange-300 hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span className="font-semibold text-slate-700">
              {isArabic ? 'احتياجات غير مغطاة' : 'Besoins Non Couverts'}
            </span>
            <div className="w-8 h-8 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900 tabular-nums">
            {uncoveredNeeds.length}
            <span className="text-sm font-normal text-slate-400 ml-1.5">/ {displayNeeds.length} recensés</span>
          </div>
          <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
            <span className="text-orange-700 font-bold">Urgences sur {activeScenario.region}</span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-orange-600 transition-colors" />
          </div>
        </div>

        {/* Card 2: Dons en cours de transit */}
        <div 
          onClick={() => onNavigateTab('donations')}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs hover:border-teal-300 hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span className="font-semibold text-slate-700">
              {isArabic ? 'تبرعات في المسار' : 'Dons en Acheminement'}
            </span>
            <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center group-hover:scale-110 transition-transform">
              <HeartHandshake className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900 tabular-nums">
            {inTransitDonations.length}
            <span className="text-sm font-normal text-slate-400 ml-1.5">lots actifs</span>
          </div>
          <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
            <span className="text-teal-700 font-bold">Traçabilité QR à 100%</span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-teal-700 transition-colors" />
          </div>
        </div>

        {/* Card 3: Hubs & Saturation */}
        <div 
          onClick={() => onNavigateTab('hubs')}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs hover:border-amber-300 hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span className="font-semibold text-slate-700">
              {isArabic ? 'حالة مستودعات الإغاثة' : 'Hubs & Entrepôts'}
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Warehouse className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900 tabular-nums">
            {saturatedHubs.length}
            <span className="text-sm font-normal text-slate-400 ml-1.5">/ {hubs.length} saturé</span>
          </div>
          <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
            <span className="text-amber-800 font-bold">Taher à 88% (Rediriger flux)</span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-amber-600 transition-colors" />
          </div>
        </div>

        {/* Card 4: Missions Actives */}
        <div 
          onClick={() => onNavigateTab('missions')}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs hover:border-sky-300 hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span className="font-semibold text-slate-700">
              {isArabic ? 'قوافل الإغاثة الميدانية' : 'Missions Actives'}
            </span>
            <div className="w-8 h-8 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Truck className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900 tabular-nums">
            {activeMissions.length}
            <span className="text-sm font-normal text-slate-400 ml-1.5">convois déployés</span>
          </div>
          <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
            <span className="text-sky-700 font-bold">Convois tout-terrain en route</span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-sky-600 transition-colors" />
          </div>
        </div>
      </div>

      {/* 2-Column Main Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left Column: Interactive Map & Rapid Actions (7 cols) */}
        <div className="xl:col-span-7 space-y-4">
          <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-2xs space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Compass className="w-4 h-4 text-teal-700 shrink-0" />
                  <span>Cartographie Opérationnelle : {activeScenario.region}</span>
                </h3>
                <p className="text-[11px] text-slate-500">
                  Massifs forestiers, vallées inondables, zones d'enclavement et couloirs de convoi
                </p>
              </div>

              <button
                onClick={() => onNavigateTab('map')}
                className="px-3 py-1.5 text-xs font-semibold text-teal-700 hover:text-teal-900 hover:bg-teal-50 rounded-xl transition-colors flex items-center gap-1 self-start sm:self-auto shrink-0"
              >
                <span>Ouvrir en plein écran</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Map Container */}
            <div className="h-80 w-full rounded-2xl overflow-hidden border border-slate-200">
              <JijelMap
                needs={displayNeeds}
                hubs={hubs}
                missions={missions}
                compact={false}
                interactive={true}
                onSelectNeed={onSelectNeed}
              />
            </div>
          </div>

          {/* Rapid Action Cards Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              onClick={onOpenReportNeed}
              className="p-4 bg-white rounded-2xl border border-slate-200 hover:border-orange-400 shadow-2xs hover:shadow-sm text-left transition-all group"
            >
              <div className="w-8 h-8 rounded-xl bg-orange-100 text-orange-700 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                <ShieldAlert className="w-4 h-4" />
              </div>
              <h4 className="text-xs font-bold text-slate-900">Signaler un besoin</h4>
              <p className="text-[11px] text-slate-500 mt-0.5">Ajouter une zone sinistrée ou une rupture d'urgence</p>
            </button>

            <button
              onClick={() => onOpenPledgeModal()}
              className="p-4 bg-white rounded-2xl border border-slate-200 hover:border-teal-400 shadow-2xs hover:shadow-sm text-left transition-all group"
            >
              <div className="w-8 h-8 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                <HeartHandshake className="w-4 h-4" />
              </div>
              <h4 className="text-xs font-bold text-slate-900">Proposer un don</h4>
              <p className="text-[11px] text-slate-500 mt-0.5">Enregistrer une intention et obtenir un code QR</p>
            </button>

            <button
              onClick={() => onNavigateTab('missions')}
              className="p-4 bg-white rounded-2xl border border-slate-200 hover:border-sky-400 shadow-2xs hover:shadow-sm text-left transition-all group"
            >
              <div className="w-8 h-8 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                <Truck className="w-4 h-4" />
              </div>
              <h4 className="text-xs font-bold text-slate-900">Voir les convois</h4>
              <p className="text-[11px] text-slate-500 mt-0.5">Suivre l'acheminement et valider les distributions</p>
            </button>
          </div>
        </div>

        {/* Right Column: Critical Needs & Hub Status (5 cols) */}
        <div className="xl:col-span-5 space-y-4">
          {/* Critical Urgent Needs Feed */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-red-600" />
                <span>Besoins Prioritaires : {activeScenario.name}</span>
              </h3>
              <button
                onClick={() => onNavigateTab('needs')}
                className="text-[11px] font-semibold text-teal-700 hover:underline"
              >
                Voir tous ({displayNeeds.length})
              </button>
            </div>

            <div className="space-y-2.5">
              {displayNeeds.slice(0, 3).map(need => (
                <div
                  key={need.id}
                  onClick={() => onSelectNeed(need)}
                  className="p-3 bg-slate-50 hover:bg-slate-100/80 rounded-2xl border border-slate-200 transition-all cursor-pointer space-y-1.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${need.priority === 'critical' ? 'bg-red-600' : 'bg-orange-500'}`} />
                        <h4 className="text-xs font-bold text-slate-900 leading-snug">
                          {isArabic ? need.titleAr : need.title}
                        </h4>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        <span>{need.location} ({need.commune})</span>
                      </p>
                    </div>

                    {need.isEnclaved && (
                      <span className="text-[9px] font-bold text-amber-800 bg-amber-100 border border-amber-200 px-1.5 py-0.5 rounded whitespace-nowrap">
                        ⚠️ 4x4 requis
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-200/60">
                    <span className="font-semibold text-teal-800">{need.quantityNeeded}</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenPledgeModal(need);
                      }}
                      className="px-2.5 py-1 bg-teal-700 hover:bg-teal-800 text-white font-medium rounded-lg text-[10px] shadow-2xs"
                    >
                      Matcher ce don
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Hubs Saturation Gauges */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <Warehouse className="w-4 h-4 text-teal-700" />
                <span>Niveaux de Remplissage des Hubs</span>
              </h3>
              <button
                onClick={() => onNavigateTab('hubs')}
                className="text-[11px] font-semibold text-teal-700 hover:underline"
              >
                Gérer les stocks
              </button>
            </div>

            <div className="space-y-3">
              {hubs.map(hub => (
                <div key={hub.id} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-slate-800">{hub.name}</span>
                    <span className="font-mono text-slate-600 font-bold">
                      {hub.capacityPercent}% {hub.isSaturated && <span className="text-amber-600 font-bold">(Saturé)</span>}
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        hub.isSaturated ? 'bg-amber-500' : 'bg-teal-600'
                      }`}
                      style={{ width: `${hub.capacityPercent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
