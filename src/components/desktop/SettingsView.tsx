import React from 'react';
import { 
  UserCheck, 
  Wifi, 
  WifiOff, 
  Globe, 
  PhoneCall, 
  RefreshCw, 
  Check, 
  ShieldAlert, 
  Palette,
  FileText
} from 'lucide-react';
import { UserRole, AppLanguage } from '../../types/crisis';
import { CRISIS_INFO } from '../../data/mockCrisisData';

interface SettingsViewProps {
  userRole: UserRole;
  onChangeRole: (role: UserRole) => void;
  isOffline: boolean;
  onToggleOffline: () => void;
  language: AppLanguage;
  onChangeLanguage: (lang: AppLanguage) => void;
  onSyncNow: () => void;
  onOpenDesignTokens: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  userRole,
  onChangeRole,
  isOffline,
  onToggleOffline,
  language,
  onChangeLanguage,
  onSyncNow,
  onOpenDesignTokens
}) => {
  const isArabic = language === 'ar';

  const rolesList: { id: UserRole; labelFr: string; labelAr: string; desc: string }[] = [
    { 
      id: 'reporter', 
      labelFr: 'Citoyen / Signalant Bénévole', 
      labelAr: 'مواطن / مبلغ عن الاحتياج', 
      desc: 'Signalement des besoins d’urgence et déclaration des intentions de don citoyen.' 
    },
    { 
      id: 'hub_manager', 
      labelFr: 'Responsable de Hub & Entrepôt', 
      labelAr: 'مسؤول مستودع الإغاثة', 
      desc: 'Pointage des réceptions, gestion des capacités et alertes de saturation palettes.' 
    },
    { 
      id: 'mission_leader', 
      labelFr: 'Chef de Mission & Convoi 4x4', 
      labelAr: 'قائد قافلة ميدانية', 
      desc: 'Coordination des pistes d’accès, validation checklist et émargement de livraison.' 
    },
    { 
      id: 'civil_protection', 
      labelFr: 'Protection Civile & Croissant Rouge', 
      labelAr: 'الحماية المدنية / الهلال الأحمر', 
      desc: 'Supervision générale des feux, validation des couloirs de circulation et sécurisation.' 
    },
  ];

  return (
    <div className={`space-y-6 max-w-7xl mx-auto ${isArabic ? 'font-arabic text-right' : ''}`}>
      {/* Top Header */}
      <div className="pb-2 border-b border-slate-200">
        <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
          <UserCheck className="w-5 h-5 text-teal-700" />
          <span>{isArabic ? 'إعدادات المنظومة ومرونة الطوارئ' : 'Profil, Rôles Opérationnels & Résilience Réseau'}</span>
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Configuration des autorisations d’accès, bascule hors-ligne PWA et répertoires d'alerte.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left Column: Roles & Resilience (7 cols) */}
        <div className="xl:col-span-7 space-y-5">
          {/* Active Role Selector */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-teal-700" />
              <span>Attribution du Rôle Opérationnel Actif</span>
            </h3>

            <div className="space-y-2.5">
              {rolesList.map(r => (
                <div
                  key={r.id}
                  onClick={() => onChangeRole(r.id)}
                  className={`p-4 rounded-2xl border flex items-center justify-between cursor-pointer transition-all ${
                    userRole === r.id
                      ? 'bg-teal-50 border-teal-500 ring-2 ring-teal-500/20'
                      : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-slate-900">
                      {isArabic ? r.labelAr : r.labelFr}
                    </p>
                    <p className="text-[11px] text-slate-500">{r.desc}</p>
                  </div>

                  {userRole === r.id && (
                    <div className="w-6 h-6 rounded-full bg-teal-700 text-white flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Offline Mode PWA */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {isOffline ? (
                  <WifiOff className="w-5 h-5 text-amber-600" />
                ) : (
                  <Wifi className="w-5 h-5 text-teal-700" />
                )}
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Mode Hors-Ligne Résilient (PWA Offline-First)
                  </h3>
                  <p className="text-xs text-slate-500">
                    Stockage local sur appareil pour les zones blanches de montagne privées de réseau GSM.
                  </p>
                </div>
              </div>

              <button
                onClick={onToggleOffline}
                className={`w-12 h-6 rounded-full transition-colors relative p-0.5 shrink-0 ${
                  isOffline ? 'bg-amber-600' : 'bg-slate-300'
                }`}
              >
                <div className={`w-5 h-5 rounded-full bg-white transition-transform ${isOffline ? 'translate-x-6' : 'translate-x-0'}`} />
              </button>
            </div>

            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 text-xs text-slate-600 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span>Statut de la file de synchronisation locale : <strong>prête pour resynchronisation</strong></span>
              <button
                onClick={onSyncNow}
                className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 hover:bg-slate-100 flex items-center gap-1.5 shrink-0 self-start sm:self-auto"
              >
                <RefreshCw className="w-3.5 h-3.5 text-teal-700" />
                <span>Forcer la synchronisation</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Language, Emergency Numbers & Design Tokens (5 cols) */}
        <div className="xl:col-span-5 space-y-5">
          {/* Language Switch */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Globe className="w-4 h-4 text-teal-700" />
              <span>Langue d’affichage (لغة الواجهة)</span>
            </h3>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <button
                onClick={() => onChangeLanguage('fr')}
                className={`py-2.5 rounded-xl text-center font-bold border transition-colors ${
                  language === 'fr'
                    ? 'bg-teal-700 text-white border-teal-700'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                Français (FR)
              </button>
              <button
                onClick={() => onChangeLanguage('ar')}
                className={`py-2.5 rounded-xl text-center font-bold border transition-colors font-arabic ${
                  language === 'ar'
                    ? 'bg-teal-700 text-white border-teal-700'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                العربية (AR)
              </button>
            </div>
          </div>

          {/* Emergency Hotlines */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-3">
            <h3 className="text-sm font-bold text-red-700 flex items-center gap-2">
              <PhoneCall className="w-4 h-4 text-red-600" />
              <span>Numéros d'Urgence Immédiate (Jijel)</span>
            </h3>

            <div className="space-y-2 text-xs">
              {CRISIS_INFO.emergencyHotlines.map((hotline, idx) => (
                <div key={idx} className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl">
                  <span className="text-slate-800 font-medium">{hotline.label}</span>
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

          {/* Design Specs Trigger */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-2xs space-y-2 text-xs">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Palette className="w-4 h-4 text-teal-700" />
              <span>Spécifications & Charte Graphique</span>
            </h3>
            <p className="text-slate-500 text-[11px]">
              Consultez les codes couleurs (#0D9488, #F97316), la typographie et la charte humanitaire.
            </p>
            <button
              onClick={onOpenDesignTokens}
              className="w-full mt-2 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl transition-colors"
            >
              Voir la charte graphique complète
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
