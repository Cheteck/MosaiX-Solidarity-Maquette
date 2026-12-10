import React, { useState } from 'react';
import { 
  Warehouse, 
  AlertTriangle, 
  Truck, 
  MapPin, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Phone,
  Plus,
  PackageCheck,
  CheckCircle2
} from 'lucide-react';
import { Hub, AppLanguage } from '../../types/crisis';

interface HubsViewProps {
  hubs: Hub[];
  language: AppLanguage;
  onCreateDistributionMission: (hubId: string) => void;
}

export const HubsView: React.FC<HubsViewProps> = ({
  hubs,
  language,
  onCreateDistributionMission
}) => {
  const isArabic = language === 'ar';
  const [selectedHubId, setSelectedHubId] = useState<string>(hubs[0]?.id || 'hub-taher');
  const currentHub = hubs.find(h => h.id === selectedHubId) || hubs[0];

  return (
    <div className={`space-y-6 max-w-7xl mx-auto ${isArabic ? 'font-arabic text-right' : ''}`}>
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Warehouse className="w-5 h-5 text-teal-700" />
            <span>{isArabic ? 'شبكة مستودعات الإغاثة وإدارة المخزون' : 'Supervision des Hubs Logistiques & Stocks'}</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Suivi des capacités de stockage, alertes de saturation et expédition vers les convois de ravitaillement.
          </p>
        </div>

        <button
          onClick={() => onCreateDistributionMission(currentHub.id)}
          className="px-4 py-2.5 bg-teal-700 hover:bg-teal-800 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-xs transition-colors self-start md:self-auto"
        >
          <Truck className="w-4 h-4" />
          <span>Créer mission de distribution depuis ce Hub</span>
        </button>
      </div>

      {/* Hub Selection Cards Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {hubs.map(hub => {
          const isSelected = selectedHubId === hub.id;
          return (
            <div
              key={hub.id}
              onClick={() => setSelectedHubId(hub.id)}
              className={`p-4 rounded-3xl border transition-all cursor-pointer space-y-2 ${
                isSelected
                  ? 'bg-white border-teal-600 shadow-md ring-2 ring-teal-600/20'
                  : 'bg-white border-slate-200 shadow-2xs hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-bold text-slate-400">
                  {hub.commune.toUpperCase()}
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                  hub.isSaturated
                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                    : 'bg-teal-50 text-teal-800 border-teal-200'
                }`}>
                  {hub.capacityPercent}% Rempli
                </span>
              </div>

              <h3 className="text-sm font-extrabold text-slate-900 leading-tight">
                {hub.name.split(':')[1]?.trim() || hub.name}
              </h3>

              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${hub.isSaturated ? 'bg-amber-500' : 'bg-teal-600'}`}
                  style={{ width: `${hub.capacityPercent}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Hub Detail Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left Column: Stock Inventory Gauges (7 cols) */}
        <div className="xl:col-span-7 bg-white p-5 sm:p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-slate-900">{currentHub.name}</h3>
              <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                <span>{currentHub.address}</span>
              </p>
            </div>
            <div className="text-left sm:text-right text-xs">
              <span className="text-slate-400 block text-[10px]">Responsable du Dépôt :</span>
              <strong className="text-slate-800">{currentHub.manager}</strong> ({currentHub.phone})
            </div>
          </div>

          {currentHub.isSaturated && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-2xl text-amber-900 text-xs flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
              <div>
                <strong className="block font-bold">Alerte Saturation Imminente :</strong>
                Capacité palettes d'eau dépassée. Les nouveaux arrivages doivent être réorientés vers le Hub 2 (Jijel Port).
              </div>
            </div>
          )}

          {/* Inventory Items Gauges */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Niveaux de Stock par Catégorie Critique
            </h4>

            <div className="space-y-3.5">
              {currentHub.inventory.map((item, idx) => {
                const ratio = Math.min(100, Math.round((item.currentStock / item.maxCapacity) * 100));
                const isCriticalLow = item.status === 'critical_low';
                const isSaturated = item.status === 'saturated';

                return (
                  <div key={idx} className="space-y-1.5 p-3 rounded-2xl bg-slate-50 border border-slate-100">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">{item.name}</span>
                        {isCriticalLow && (
                          <span className="text-[10px] font-bold text-red-700 bg-red-100 px-2 py-0.5 rounded-full">
                            Rupture imminente
                          </span>
                        )}
                        {isSaturated && (
                          <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                            Palettes saturées
                          </span>
                        )}
                      </div>
                      <span className="font-mono text-slate-700 font-bold tabular-nums">
                        {item.currentStock} / {item.maxCapacity} {item.unit}
                      </span>
                    </div>

                    <div className="w-full bg-slate-200/80 h-2.5 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isCriticalLow
                            ? 'bg-red-500'
                            : isSaturated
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
        </div>

        {/* Right Column: In/Out Movement Log (5 cols) */}
        <div className="xl:col-span-5 bg-white p-5 sm:p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-900">Journal des Mouvements Récents</h3>
            <span className="text-xs text-slate-400">Entrées & Départs</span>
          </div>

          <div className="space-y-2.5">
            {currentHub.recentMovements.map(mov => (
              <div
                key={mov.id}
                className="p-3 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                    mov.type === 'in' ? 'bg-teal-100 text-teal-800' : 'bg-sky-100 text-sky-800'
                  }`}>
                    {mov.type === 'in' ? (
                      <ArrowDownLeft className="w-4 h-4" />
                    ) : (
                      <ArrowUpRight className="w-4 h-4" />
                    )}
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 leading-tight">{mov.description}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">{mov.actor}</p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className={`font-mono font-bold text-sm ${mov.type === 'in' ? 'text-teal-700' : 'text-sky-700'}`}>
                    {mov.quantity}
                  </span>
                  <p className="text-[10px] text-slate-400">{mov.time}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2">
            <button
              onClick={() => onCreateDistributionMission(currentHub.id)}
              className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-2xl text-xs flex items-center justify-center gap-2 shadow-xs transition-colors"
            >
              <Truck className="w-4 h-4" />
              <span>Générer un ordre de convoi depuis ce dépôt</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
