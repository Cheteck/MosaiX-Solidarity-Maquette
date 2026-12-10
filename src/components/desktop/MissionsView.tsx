import React, { useState } from 'react';
import { 
  Truck, 
  CheckCircle2, 
  Circle, 
  MapPin, 
  Navigation, 
  Phone, 
  PenTool, 
  ShieldCheck, 
  Users, 
  Clock, 
  AlertTriangle,
  Plus
} from 'lucide-react';
import { Mission, AppLanguage } from '../../types/crisis';

interface MissionsViewProps {
  missions: Mission[];
  language: AppLanguage;
  onOpenConfirmDelivery: (mission: Mission) => void;
  onToggleChecklistItem: (missionId: string, itemId: string) => void;
}

export const MissionsView: React.FC<MissionsViewProps> = ({
  missions,
  language,
  onOpenConfirmDelivery,
  onToggleChecklistItem
}) => {
  const isArabic = language === 'ar';
  const [selectedMissionId, setSelectedMissionId] = useState<string>(missions[0]?.id || 'miss-1');
  const mission = missions.find(m => m.id === selectedMissionId) || missions[0];

  const isCompleted = mission.status === 'completed';

  return (
    <div className={`space-y-6 max-w-7xl mx-auto ${isArabic ? 'font-arabic text-right' : ''}`}>
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Truck className="w-5 h-5 text-sky-600" />
            <span>{isArabic ? 'إدارة قوافل الإغاثة والمهام الميدانية' : 'Missions de Ravitaillement & Convois Tout-Terrain'}</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Coordination des liaisons 4x4 vers les douars enclavés, contrôle de sécurité et validation avec signature numérique.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="bg-sky-50 text-sky-800 border border-sky-200 px-3 py-1.5 rounded-xl font-bold">
            {missions.filter(m => m.status === 'in_route').length} convois sur le terrain
          </span>
        </div>
      </div>

      {/* Missions Roster & Detail 2-Column Split */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left Column: Missions Selector List (4 cols) */}
        <div className="xl:col-span-4 space-y-3">
          <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider px-1">
            Convois Répertoriés ({missions.length})
          </h3>

          <div className="space-y-2.5">
            {missions.map(m => {
              const isSelected = selectedMissionId === m.id;
              const isDone = m.status === 'completed';

              return (
                <div
                  key={m.id}
                  onClick={() => setSelectedMissionId(m.id)}
                  className={`p-4 rounded-3xl border transition-all cursor-pointer space-y-2 ${
                    isSelected
                      ? 'bg-white border-sky-600 shadow-md ring-2 ring-sky-600/20'
                      : 'bg-white border-slate-200 shadow-2xs hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-black text-sky-800 bg-sky-50 px-2 py-0.5 rounded">
                      {m.code}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      isDone
                        ? 'bg-teal-50 text-teal-800 border border-teal-200'
                        : m.status === 'in_route'
                        ? 'bg-sky-50 text-sky-800 border border-sky-200'
                        : 'bg-amber-50 text-amber-800 border border-amber-200'
                    }`}>
                      {isDone ? 'Distribué' : m.status === 'in_route' ? 'En route' : 'Préparation'}
                    </span>
                  </div>

                  <h4 className="text-xs font-bold text-slate-900 leading-snug">{m.title}</h4>
                  
                  <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                    <span>Vers : <strong>{m.destCommune}</strong></span>
                    <span className="font-mono">{m.distanceKm} km</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Mission Control & Proof of Delivery (8 cols) */}
        <div className="xl:col-span-8 bg-white p-4 sm:p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-6">
          {/* Header Banner */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm font-black text-sky-800 bg-sky-50 px-2.5 py-1 rounded-lg">
                  ORDRE DE CONVOI : {mission.code}
                </span>
                <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                  isCompleted
                    ? 'bg-teal-100 text-teal-900'
                    : mission.status === 'in_route'
                    ? 'bg-sky-100 text-sky-900'
                    : 'bg-amber-100 text-amber-900'
                }`}>
                  {isCompleted ? 'Mission Terminée & Certifiée' : mission.status === 'in_route' ? 'Convoi en acheminement' : 'En préparation'}
                </span>
              </div>
              <h3 className="text-base font-extrabold text-slate-900 mt-2">{mission.title}</h3>
            </div>

            <div className="text-left sm:text-right text-xs text-slate-500">
              <span className="block text-[11px]">Départ : {mission.startedAt}</span>
              <span className="font-bold text-sky-700">Arrivée estimée : {mission.eta}</span>
            </div>
          </div>

          {/* Route & Cargo Specifications Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-2 text-xs">
              <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">Itinéraire Opérationnel</h4>
              <div className="space-y-1">
                <p className="text-slate-600">Base Départ : <strong className="text-slate-900">{mission.departureHub}</strong></p>
                <p className="text-slate-600">Point Arrivée : <strong className="text-slate-900">{mission.destination}</strong></p>
                <div className="flex items-center gap-2 text-[11px] pt-1 text-slate-700">
                  <span className="font-mono font-bold text-teal-700">Distance : {mission.distanceKm} km</span>
                  <span>·</span>
                  <span className="font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                    {mission.difficulty === 'piste_4x4' ? '⚠️ Piste difficile 4x4' : 'Route goudronnée'}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-2 text-xs">
              <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">Véhicule & Matériel Embarqué</h4>
              <div className="space-y-1">
                <p className="text-slate-600">Véhicule : <strong className="text-slate-900">{mission.vehicleType}</strong></p>
                <p className="text-slate-600">Cargaison : <strong className="text-slate-900">{mission.cargoSummary}</strong></p>
                <p className="text-slate-600">Équipage : <strong className="text-slate-900">{mission.volunteersCount} secouristes</strong> ({mission.leadVolunteer})</p>
              </div>
            </div>
          </div>

          {/* Interactive Security Checklist */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Checklist de Sécurité & Passage de Couloir (Cliquez pour valider)
              </h4>
              <span className="font-mono text-xs font-bold text-teal-700">
                {mission.checklist.filter(c => c.done).length} / {mission.checklist.length} validés
              </span>
            </div>

            <div className="space-y-2">
              {mission.checklist.map(item => (
                <div
                  key={item.id}
                  onClick={() => onToggleChecklistItem(mission.id, item.id)}
                  className={`p-3 rounded-2xl border flex items-center gap-3 text-xs cursor-pointer transition-all ${
                    item.done
                      ? 'bg-teal-50/70 border-teal-200 text-teal-950 font-medium'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {item.done ? (
                    <CheckCircle2 className="w-5 h-5 text-teal-700 shrink-0" />
                  ) : (
                    <Circle className="w-5 h-5 text-slate-400 shrink-0" />
                  )}
                  <span className={item.done ? 'line-through text-slate-500' : ''}>
                    {item.text}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Proof of Delivery / Confirmation Footer */}
          <div className="pt-2">
            {isCompleted ? (
              <div className="p-4 bg-teal-50 border border-teal-300 rounded-2xl flex items-center justify-between gap-4 text-teal-900">
                <div className="flex items-center gap-3">
                  <ShieldCheck className="w-8 h-8 text-teal-700 shrink-0" />
                  <div>
                    <h5 className="font-bold text-sm">Mission Clôturée & Accusé Enregistré</h5>
                    <p className="text-xs text-teal-800 mt-0.5">
                      Bordereau signé par : <strong>{mission.proofDelivered?.signatureName || 'Dr. Amine Boumaza'}</strong> · Photo de déchargement archivée.
                    </p>
                  </div>
                </div>
                <span className="text-xs font-mono font-bold text-teal-800 bg-white px-3 py-1.5 rounded-xl border border-teal-200">
                  Code Certifié DZ-JIL
                </span>
              </div>
            ) : (
              <button
                onClick={() => onOpenConfirmDelivery(mission)}
                className="w-full py-3.5 bg-sky-700 hover:bg-sky-800 active:scale-98 text-white font-extrabold rounded-2xl text-xs flex items-center justify-center gap-2 shadow-sm transition-all"
              >
                <PenTool className="w-4 h-4" />
                <span>Confirmer la distribution sur le terrain (Émargement signature & Photo)</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
