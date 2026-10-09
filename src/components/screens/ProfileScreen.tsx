import React from 'react';
import { 
  UserCheck, 
  Wifi, 
  WifiOff, 
  Globe, 
  PhoneCall, 
  Shield, 
  RefreshCw, 
  FileText, 
  HelpCircle,
  Flame,
  Check
} from 'lucide-react';
import { UserRole, AppLanguage } from '../../types/crisis';
import { CRISIS_INFO } from '../../data/mockCrisisData';

interface ProfileScreenProps {
  userRole: UserRole;
  onChangeRole: (role: UserRole) => void;
  isOffline: boolean;
  onToggleOffline: () => void;
  language: AppLanguage;
  onChangeLanguage: (lang: AppLanguage) => void;
  onSyncNow: () => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  userRole,
  onChangeRole,
  isOffline,
  onToggleOffline,
  language,
  onChangeLanguage,
  onSyncNow
}) => {
  const isArabic = language === 'ar';

  const rolesList: { id: UserRole; labelFr: string; labelAr: string; desc: string }[] = [
    { id: 'reporter', labelFr: 'Citoyen / Signalant', labelAr: 'مواطن / مبلغ عن الاحتياج', desc: 'Signaler des besoins et proposer des dons' },
    { id: 'hub_manager', labelFr: 'Responsable de Hub', labelAr: 'مسؤول مستودع الإغاثة', desc: 'Gestion des stocks, réceptions & saturation' },
    { id: 'mission_leader', labelFr: 'Chef de Mission Convoi', labelAr: 'قائد قافلة ميدانية', desc: 'Acheminement 4x4, checklist & livraisons' },
    { id: 'civil_protection', labelFr: 'Protection Civile / CRA', labelAr: 'الحماية المدنية / الهلال الأحمر', desc: 'Coordination générale & axes sécurisés' },
  ];

  return (
    <div className={`flex flex-col h-full bg-neutral-100 ${isArabic ? 'font-arabic text-right' : ''}`}>
      {/* Header */}
      <div className="p-3 bg-white border-b border-slate-200/80 shrink-0">
        <h2 className="text-xs font-bold text-slate-900">
          {isArabic ? 'الملف الشخصي وإعدادات الطوارئ' : 'Profil & Paramètres de Résilience'}
        </h2>
        <p className="text-[11px] text-slate-500">Configuration opérationnelle Solidarity</p>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-3 custom-scrollbar text-xs">
        {/* User Role Switcher */}
        <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-2xs space-y-2">
          <div className="flex items-center gap-1.5 text-slate-800 font-bold">
            <UserCheck className="w-4 h-4 text-teal-700" />
            <span>Rôle Opérationnel Actif</span>
          </div>

          <div className="space-y-1.5">
            {rolesList.map(r => (
              <div
                key={r.id}
                onClick={() => onChangeRole(r.id)}
                className={`p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition-colors ${
                  userRole === r.id
                    ? 'bg-teal-50 border-teal-300 text-teal-950 font-semibold'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <div>
                  <p className="text-[11px] font-bold">{isArabic ? r.labelAr : r.labelFr}</p>
                  <p className="text-[10px] text-slate-500 font-normal">{r.desc}</p>
                </div>
                {userRole === r.id && (
                  <div className="w-5 h-5 rounded-full bg-teal-700 text-white flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Offline & Sync Options */}
        <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-2xs space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 font-bold text-slate-800">
              {isOffline ? <WifiOff className="w-4 h-4 text-amber-600" /> : <Wifi className="w-4 h-4 text-teal-700" />}
              <span>Mode Hors-Ligne Résilient (PWA)</span>
            </div>
            <button
              onClick={onToggleOffline}
              className={`w-10 h-5 rounded-full transition-colors relative p-0.5 ${
                isOffline ? 'bg-amber-600' : 'bg-slate-300'
              }`}
            >
              <div className={`w-4 h-4 rounded-full bg-white transition-transform ${isOffline ? 'translate-x-5' : 'translate-x-0'}`} />
            </button>
          </div>

          <p className="text-[10px] text-slate-500">
            Permet la saisie des fiches et la consultation des cartes même en cas de coupure des antennes réseau dans les massifs de Jijel.
          </p>

          <button
            onClick={onSyncNow}
            className="w-full py-2 bg-slate-100 hover:bg-slate-200 active:scale-98 text-slate-800 font-medium rounded-xl text-[11px] flex items-center justify-center gap-1.5 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5 text-teal-700" />
            <span>Synchroniser le cache local maintenant</span>
          </button>
        </div>

        {/* Language Selection */}
        <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-2xs space-y-2">
          <div className="flex items-center gap-1.5 font-bold text-slate-800">
            <Globe className="w-4 h-4 text-teal-700" />
            <span>Langue d’affichage (اللغة)</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => onChangeLanguage('fr')}
              className={`py-2 rounded-xl text-center font-medium border text-xs transition-colors ${
                language === 'fr'
                  ? 'bg-teal-700 text-white border-teal-700 font-bold'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              Français (FR)
            </button>
            <button
              onClick={() => onChangeLanguage('ar')}
              className={`py-2 rounded-xl text-center font-medium border text-xs transition-colors font-arabic ${
                language === 'ar'
                  ? 'bg-teal-700 text-white border-teal-700 font-bold'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              العربية (AR)
            </button>
          </div>
        </div>

        {/* Emergency Hotlines Directory */}
        <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-2xs space-y-2">
          <div className="flex items-center gap-1.5 font-bold text-red-700">
            <PhoneCall className="w-4 h-4 text-red-600" />
            <span>Numéros d'Urgence Immédiate (Jijel)</span>
          </div>

          <div className="space-y-1.5 text-[11px]">
            {CRISIS_INFO.emergencyHotlines.map((hotline, idx) => (
              <div key={idx} className="flex items-center justify-between p-1.5 bg-slate-50 rounded-lg">
                <span className="text-slate-700">{hotline.label}</span>
                <a
                  href={`tel:${hotline.number.split('/')[0].trim()}`}
                  className="font-mono font-bold text-red-700 hover:underline"
                >
                  {hotline.number}
                </a>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
