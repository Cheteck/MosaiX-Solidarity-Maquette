import React, { useState } from 'react';
import { 
  Sparkles, 
  X, 
  ArrowRight, 
  Check, 
  Truck, 
  Clock, 
  ShieldAlert, 
  RefreshCw 
} from 'lucide-react';
import { NeedItem, Hub } from '../types/crisis';
import { requestCopilotOptions, CopilotOption } from '../services/geminiService';

interface CopilotModalProps {
  isOpen: boolean;
  onClose: () => void;
  need: NeedItem | null;
  hubs: Hub[];
  onApplyCopilotOption: (option: CopilotOption, need: NeedItem) => void;
}

export const CopilotModal: React.FC<CopilotModalProps> = ({
  isOpen,
  onClose,
  need,
  hubs,
  onApplyCopilotOption
}) => {
  const [loading, setLoading] = useState(false);
  const [options, setOptions] = useState<CopilotOption[] | null>(null);

  if (!isOpen || !need) return null;

  const handleFetchOptions = async () => {
    setLoading(true);
    const result = await requestCopilotOptions(
      need.title,
      `${need.location} (${need.commune})`,
      need.priority === 'critical' ? 5 : need.priority === 'high' ? 4 : 3,
      need.category,
      hubs.map(h => ({ name: h.name, capacity: h.capacityPercent }))
    );
    setOptions(result);
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden text-xs max-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="bg-slate-900 p-5 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-teal-400" />
            <div>
              <h3 className="text-sm font-bold">Copilote Opérateur d'Aide à la Décision</h3>
              <p className="text-[11px] text-slate-400">Analyse de contournement des blocages logistiques</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4 overflow-y-auto custom-scrollbar flex-1">
          {/* Target Need Summary */}
          <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
              Besoin ciblé :
            </span>
            <h4 className="text-sm font-black text-slate-900">{need.title}</h4>
            <div className="text-xs text-slate-600 flex items-center gap-2">
              <span>Lieu : <strong>{need.location} ({need.commune})</strong></span>
              <span>·</span>
              <span className="text-teal-700 font-bold">{need.quantityNeeded}</span>
              {need.isEnclaved && <span className="text-amber-800 font-bold bg-amber-100 px-1.5 py-0.2 rounded text-[10px]">Zone enclavée</span>}
            </div>
          </div>

          {!options ? (
            <div className="py-6 text-center space-y-3">
              <p className="text-xs text-slate-600 max-w-md mx-auto">
                Le copilote formule 3 stratégies de désenclavement et de livraison en croisant la disponibilité des entrepôts et l'état des routes.
              </p>
              <button
                onClick={handleFetchOptions}
                disabled={loading}
                className="px-5 py-2.5 bg-teal-700 hover:bg-teal-800 text-white font-bold rounded-xl text-xs flex items-center gap-2 mx-auto shadow-xs transition-colors"
              >
                {loading ? <RefreshCw className="w-4 h-4 animate-spin text-teal-200" /> : <Sparkles className="w-4 h-4 text-teal-200" />}
                <span>{loading ? 'Calcul des options...' : 'Générer les 3 options de couverture'}</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-1">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Options Stratégiques Recommandées
                </span>
                <button
                  onClick={handleFetchOptions}
                  disabled={loading}
                  className="text-xs text-teal-700 font-semibold hover:underline flex items-center gap-1"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Régénérer</span>
                </button>
              </div>

              {options.map(opt => (
                <div
                  key={opt.optionId}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200 hover:border-teal-500 hover:bg-teal-50/20 transition-all space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h5 className="font-bold text-slate-900 text-xs">
                      Option {opt.optionId} : {opt.title}
                    </h5>
                    <span className="text-[10px] font-mono text-teal-700 font-bold bg-white px-2 py-0.5 rounded border border-slate-200 shrink-0">
                      {opt.estimatedDelay}
                    </span>
                  </div>

                  <div className="text-[11px] text-slate-600 space-y-0.5">
                    <p>Hub source : <strong>{opt.recommendedHub}</strong> · Transport : <strong>{opt.transportMode}</strong></p>
                    <p className="text-slate-500 italic">Mesure de mitigation : {opt.riskMitigation}</p>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      onClick={() => {
                        onApplyCopilotOption(opt, need);
                        onClose();
                      }}
                      className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-[11px] flex items-center gap-1.5 shadow-2xs transition-colors"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Retenir cette stratégie</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
