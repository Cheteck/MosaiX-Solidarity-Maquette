import React, { useState } from 'react';
import { 
  Warehouse, 
  AlertTriangle, 
  TrendingUp, 
  TrendingDown, 
  Truck, 
  Phone, 
  MapPin, 
  PackageCheck,
  PlusCircle,
  ArrowUpRight,
  ArrowDownLeft
} from 'lucide-react';
import { Hub, AppLanguage } from '../../types/crisis';

interface HubScreenProps {
  hubs: Hub[];
  language: AppLanguage;
  onCreateDistributionMission: (hubId: string) => void;
}

export const HubScreen: React.FC<HubScreenProps> = ({
  hubs,
  language,
  onCreateDistributionMission
}) => {
  const isArabic = language === 'ar';
  const [selectedHubId, setSelectedHubId] = useState<string>(hubs[0]?.id || 'hub-taher');
  const currentHub = hubs.find(h => h.id === selectedHubId) || hubs[0];

  return (
    <div className={`flex flex-col h-full bg-neutral-100 ${isArabic ? 'font-arabic text-right' : ''}`}>
      {/* Top Hub Selector Bar */}
      <div className="p-3 bg-white border-b border-slate-200/80 space-y-2.5 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Warehouse className="w-4 h-4 text-teal-700" />
            <h2 className="text-xs font-bold text-slate-900">
              {isArabic ? 'إدارة المستودعات ومخزون الأزمة' : 'Entrepôts & Gestion des Stocks'}
            </h2>
          </div>
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
            currentHub.isSaturated 
              ? 'bg-amber-100 text-amber-800 border border-amber-300'
              : 'bg-teal-50 text-teal-800 border border-teal-200'
          }`}>
            {currentHub.capacityPercent}% Occupé
          </span>
        </div>

        {/* Hubs Selector Carousel Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar text-[10px]">
          {hubs.map(hub => (
            <button
              key={hub.id}
              onClick={() => setSelectedHubId(hub.id)}
              className={`px-2.5 py-1.5 rounded-xl whitespace-nowrap transition-all border flex items-center gap-1.5 ${
                selectedHubId === hub.id
                  ? 'bg-slate-900 text-white border-slate-900 font-bold shadow-xs'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <span>{hub.commune}</span>
              {hub.isSaturated && (
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Hub Detail & Stock List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3 custom-scrollbar">
        {/* Hub Banner & Address */}
        <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-2xs space-y-2">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-xs font-bold text-slate-900">{currentHub.name}</h3>
              <p className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-slate-400" />
                {currentHub.address}
              </p>
            </div>
            <div className="text-right text-[10px] text-slate-500">
              <p>Resp : <strong className="text-slate-700">{currentHub.manager}</strong></p>
              <p className="text-teal-700 font-mono font-medium">{currentHub.phone}</p>
            </div>
          </div>

          {/* Saturation Alert Banner */}
          {currentHub.isSaturated && (
            <div className="p-2 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 text-[11px] flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                <strong>Alerte saturation :</strong> Espace palettes eau saturé. Rediriger les convois vers le Hub 2 (Jijel Port).
              </span>
            </div>
          )}

          {/* Dispatch CTA Button */}
          <button
            onClick={() => onCreateDistributionMission(currentHub.id)}
            className="w-full py-2 bg-teal-700 hover:bg-teal-800 active:scale-98 text-white font-semibold rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all"
          >
            <Truck className="w-3.5 h-3.5" />
            <span>Créer mission de distribution au départ de ce Hub</span>
          </button>
        </div>

        {/* Real-Time Stock Inventory Gauges */}
        <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-2xs space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-800">Niveaux de stock en temps réel</span>
            <span className="text-[10px] text-slate-400">Jauge / Capacité max</span>
          </div>

          <div className="space-y-2.5">
            {currentHub.inventory.map((item, idx) => {
              const ratio = Math.min(100, Math.round((item.currentStock / item.maxCapacity) * 100));
              const isCriticalLow = item.status === 'critical_low';
              const isSaturatedItem = item.status === 'saturated';

              return (
                <div key={idx} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <div className="flex items-center gap-1.5">
                      <span className="font-medium text-slate-800">{item.name}</span>
                      {isCriticalLow && (
                        <span className="text-[9px] font-bold text-red-600 bg-red-50 px-1 rounded">Rupture</span>
                      )}
                      {isSaturatedItem && (
                        <span className="text-[9px] font-bold text-amber-600 bg-amber-50 px-1 rounded">Plein</span>
                      )}
                    </div>
                    <span className="font-mono text-slate-600 text-[10px] tabular-nums">
                      <strong>{item.currentStock}</strong> / {item.maxCapacity} {item.unit}
                    </span>
                  </div>

                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isCriticalLow
                          ? 'bg-red-500'
                          : isSaturatedItem
                          ? 'bg-amber-500'
                          : 'bg-teal-600'
                      }`}
                      style={{ width: `${ratio}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent In/Out Flow Log */}
        <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-800">Mouvements récents d'articles</span>
            <span className="text-[10px] text-slate-400">Journal des flux</span>
          </div>

          <div className="space-y-1.5">
            {currentHub.recentMovements.map(mov => (
              <div
                key={mov.id}
                className="p-2 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-[11px]"
              >
                <div className="flex items-center gap-2">
                  <div className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                    mov.type === 'in' ? 'bg-teal-100 text-teal-800' : 'bg-sky-100 text-sky-800'
                  }`}>
                    {mov.type === 'in' ? (
                      <ArrowDownLeft className="w-3.5 h-3.5" />
                    ) : (
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-slate-800 line-clamp-1">{mov.description}</p>
                    <p className="text-[9px] text-slate-400">{mov.actor}</p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className={`font-mono font-bold ${mov.type === 'in' ? 'text-teal-700' : 'text-sky-700'}`}>
                    {mov.quantity}
                  </span>
                  <p className="text-[9px] text-slate-400">{mov.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
