import React from 'react';
import { Palette, X, Layers, Compass, ShieldAlert, HeartHandshake, CheckCircle2 } from 'lucide-react';

interface DesignTokensModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DesignTokensModal: React.FC<DesignTokensModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden text-xs max-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="bg-slate-900 p-5 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <Palette className="w-5 h-5 text-teal-400" />
            <div>
              <h3 className="text-sm font-bold">Charte Graphique & Spécifications UI/UX "Solidarity"</h3>
              <p className="text-[11px] text-slate-400">Design System Humanitaire · Incendies de Forêts Jijel 2026</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 overflow-y-auto custom-scrollbar flex-1">
          {/* Color Palette Tokens */}
          <div className="space-y-2">
            <h4 className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-teal-600" />
              Palette Chromatique & Hiérarchie Émotionnelle
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="p-3 rounded-2xl bg-teal-50 border border-teal-200 space-y-1">
                <div className="w-full h-8 rounded-lg bg-[#0D9488]" />
                <p className="font-bold text-teal-950">Vert Émeraude</p>
                <p className="text-[10px] font-mono text-teal-700">#0D9488</p>
                <p className="text-[10px] text-slate-500">Solidarité, espoir & hubs validés</p>
              </div>

              <div className="p-3 rounded-2xl bg-orange-50 border border-orange-200 space-y-1">
                <div className="w-full h-8 rounded-lg bg-[#F97316]" />
                <p className="font-bold text-orange-950">Orange Alerte</p>
                <p className="text-[10px] font-mono text-orange-700">#F97316</p>
                <p className="text-[10px] text-slate-500">Alertes, feux & urgences prioritaires</p>
              </div>

              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <div className="w-full h-8 rounded-lg bg-[#F8FAFC] border border-slate-300" />
                <p className="font-bold text-slate-900">Fond Neutre</p>
                <p className="text-[10px] font-mono text-slate-600">#F8FAFC / #F1F5F9</p>
                <p className="text-[10px] text-slate-500">Repos visuel en situation de stress</p>
              </div>

              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <div className="w-full h-8 rounded-lg bg-[#0F172A]" />
                <p className="font-bold text-slate-900">Texte Sombre</p>
                <p className="text-[10px] font-mono text-slate-600">#0F172A / #1E293B</p>
                <p className="text-[10px] text-slate-500">Contraste WCAG AA en plein soleil</p>
              </div>
            </div>
          </div>

          {/* Ergonomie & Principes Clés */}
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
              <h5 className="font-bold text-slate-800 flex items-center gap-1.5">
                <Compass className="w-4 h-4 text-teal-700" />
                Algorithme Haversine & Géomatching
              </h5>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                Calcul en temps réel de la distance orthodromique entre les entrepôts de transit (ex: Taher, Jijel Port) et les douars isolés (Texenna, Beni Foughal). Intégration du drapeau "Zone enclavée" pour orienter les convois 4x4.
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
              <h5 className="font-bold text-slate-800 flex items-center gap-1.5">
                <HeartHandshake className="w-4 h-4 text-teal-700" />
                Traçabilité des Dons en 4 Jalons
              </h5>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                1. Intention de don enregistrée → 2. Réception & scan QR au hub → 3. Chargement convoi d'urgence → 4. Distribution aux sinistrés avec signature tactile et photo horodatée.
              </p>
            </div>
          </div>

          {/* Résilience Réseau */}
          <div className="p-3.5 rounded-2xl bg-teal-50/60 border border-teal-200 space-y-1">
            <h5 className="font-bold text-teal-900 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-teal-700" />
              Architecture Offline-First (Résilience Incendies)
            </h5>
            <p className="text-[11px] text-teal-800 leading-relaxed">
              En cas de coupure des pylônes GSM par le feu, l'application fonctionne intégralement en mode déconnecté (PWA LocalStorage/IndexedDB). Les fiches créées sur le terrain sont mises en file d'attente sécurisée et synchronisées dès le rétablissement de la liaison.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-medium rounded-xl text-xs"
          >
            Fermer le guide
          </button>
        </div>
      </div>
    </div>
  );
};
