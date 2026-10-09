import React, { useState } from 'react';
import { 
  Truck, 
  CheckCircle2, 
  Circle, 
  MapPin, 
  Users, 
  Phone, 
  Clock, 
  Navigation, 
  Camera, 
  PenTool, 
  ShieldCheck, 
  AlertTriangle,
  ChevronRight
} from 'lucide-react';
import { Mission, AppLanguage } from '../../types/crisis';

interface MissionScreenProps {
  missions: Mission[];
  language: AppLanguage;
  onOpenConfirmDelivery: (mission: Mission) => void;
  onToggleChecklistItem: (missionId: string, itemId: string) => void;
}

export const MissionScreen: React.FC<MissionScreenProps> = ({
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
    <div className={`flex flex-col h-full bg-neutral-100 ${isArabic ? 'font-arabic text-right' : ''}`}>
      {/* Top Mission Switcher Tabs */}
      <div className="p-3 bg-white border-b border-slate-200/80 space-y-2 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Truck className="w-4 h-4 text-sky-600" />
            <h2 className="text-xs font-bold text-slate-900">
              {isArabic ? 'قوافل وتفاصيل المهام' : 'Convois de Secours & Missions'}
            </h2>
          </div>
          <span className="text-[10px] font-semibold text-slate-500">
            {missions.length} missions
          </span>
        </div>

        {/* Horizontal Missions Badges */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar text-[10px]">
          {missions.map(m => (
            <button
              key={m.id}
              onClick={() => setSelectedMissionId(m.id)}
              className={`px-2.5 py-1.5 rounded-xl whitespace-nowrap transition-all border flex items-center gap-1.5 ${
                selectedMissionId === m.id
                  ? 'bg-sky-700 text-white border-sky-700 font-bold shadow-xs'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <span>{m.code}</span>
              <span className="text-[9px] opacity-80">· {m.destCommune}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Mission Body Content */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3 custom-scrollbar">
        {/* Main Mission Card */}
        <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono font-extrabold text-xs text-sky-800 bg-sky-50 px-2 py-0.5 rounded">
                  MISSION {mission.code}
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  isCompleted
                    ? 'bg-teal-100 text-teal-800'
                    : mission.status === 'in_route'
                    ? 'bg-sky-100 text-sky-800'
                    : 'bg-amber-100 text-amber-800'
                }`}>
                  {isCompleted ? 'Terminée & Livrée' : mission.status === 'in_route' ? 'En acheminement' : 'En préparation'}
                </span>
              </div>
              <h3 className="text-xs font-bold text-slate-900 mt-1">{mission.title}</h3>
            </div>
          </div>

          {/* Route & Distance Graphic Strip */}
          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70 space-y-2 text-xs">
            <div className="flex items-center justify-between text-[11px] text-slate-600">
              <span className="font-medium text-slate-500">Départ :</span>
              <strong className="text-slate-800">{mission.departureHub}</strong>
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-600">
              <span className="font-medium text-slate-500">Destination :</span>
              <strong className="text-slate-800">{mission.destination}</strong>
            </div>

            <div className="pt-1.5 border-t border-slate-200/60 flex items-center justify-between text-[10px]">
              <span className="flex items-center gap-1 text-slate-500">
                <Navigation className="w-3 h-3 text-sky-600" />
                Distance : <strong className="text-slate-800">{mission.distanceKm} km</strong>
              </span>
              <span className="font-semibold text-amber-800 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                {mission.difficulty === 'piste_4x4' ? '⚠️ Piste tout-terrain 4x4' : 'Route goudronnée'}
              </span>
            </div>
          </div>

          {/* Cargo & Vehicle */}
          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70 text-[11px] space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Véhicule engagé :</span>
              <strong className="text-slate-800">{mission.vehicleType}</strong>
            </div>
            <div className="text-slate-500">
              <span>Cargaison : </span>
              <strong className="text-slate-800">{mission.cargoSummary}</strong>
            </div>
          </div>

          {/* Team / Volunteers */}
          <div className="flex items-center justify-between text-[11px] px-1">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-xs">
                {mission.volunteersCount}
              </div>
              <div>
                <p className="font-medium text-slate-800 leading-tight">{mission.leadVolunteer}</p>
                <p className="text-[10px] text-slate-400">Responsable de bord</p>
              </div>
            </div>
            <a
              href={`tel:${mission.leadPhone}`}
              className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg"
              title="Appeler l'équipage"
            >
              <Phone className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Interactive Checklist */}
        <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-800">Checklist Opérationnelle Sécurité</span>
            <span className="text-[10px] text-slate-400">
              {mission.checklist.filter(c => c.done).length} / {mission.checklist.length}
            </span>
          </div>

          <div className="space-y-1.5">
            {mission.checklist.map(item => (
              <div
                key={item.id}
                onClick={() => onToggleChecklistItem(mission.id, item.id)}
                className={`p-2 rounded-xl border flex items-center gap-2.5 text-[11px] cursor-pointer transition-colors ${
                  item.done
                    ? 'bg-teal-50/60 border-teal-200 text-teal-900'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {item.done ? (
                  <CheckCircle2 className="w-4 h-4 text-teal-700 shrink-0" />
                ) : (
                  <Circle className="w-4 h-4 text-slate-400 shrink-0" />
                )}
                <span className={item.done ? 'line-through text-slate-500' : 'font-medium'}>
                  {item.text}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Delivery Confirmation Trigger Button */}
        <div className="pt-1">
          {isCompleted ? (
            <div className="p-3 bg-teal-50 border border-teal-300 rounded-2xl flex items-center gap-2.5 text-teal-900 text-xs">
              <ShieldCheck className="w-6 h-6 text-teal-700 shrink-0" />
              <div>
                <p className="font-bold">Mission clôturée & Preuve validée</p>
                <p className="text-[10px] text-teal-700">
                  Réceptionné par : {mission.proofDelivered?.signatureName || 'Dr. Amine Boumaza'} · Horodaté
                </p>
              </div>
            </div>
          ) : (
            <button
              onClick={() => onOpenConfirmDelivery(mission)}
              className="w-full py-2.5 bg-sky-700 hover:bg-sky-800 active:scale-98 text-white font-bold rounded-2xl text-xs flex items-center justify-center gap-2 shadow-sm transition-transform"
            >
              <PenTool className="w-4 h-4" />
              <span>Confirmer la distribution (Signature & Photo)</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
