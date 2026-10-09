import React, { useState } from 'react';
import { 
  Flame, 
  Activity, 
  Waves, 
  Snowflake, 
  HeartHandshake, 
  ShieldAlert, 
  X, 
  Check, 
  Plus, 
  AlertTriangle,
  MapPin,
  Clock
} from 'lucide-react';
import { CrisisScenario, CrisisType } from '../types/crisis';
import { CRISIS_SCENARIOS } from '../data/mockCrisisData';

interface CrisisSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeScenario: CrisisScenario;
  onSelectScenario: (scenario: CrisisScenario) => void;
  onAddCustomScenario?: (scenario: CrisisScenario) => void;
}

export const CrisisSelectorModal: React.FC<CrisisSelectorModalProps> = ({
  isOpen,
  onClose,
  activeScenario,
  onSelectScenario,
  onAddCustomScenario
}) => {
  const [isCreatingCustom, setIsCreatingCustom] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customType, setCustomType] = useState<CrisisType>('flood');
  const [customRegion, setCustomRegion] = useState('');
  const [customWeather, setCustomWeather] = useState('');
  const [customNeeds, setCustomNeeds] = useState('');

  if (!isOpen) return null;

  const getCrisisIcon = (type: CrisisType) => {
    switch (type) {
      case 'wildfire': return <Flame className="w-5 h-5 text-orange-500" />;
      case 'earthquake': return <Activity className="w-5 h-5 text-amber-500" />;
      case 'flood': return <Waves className="w-5 h-5 text-sky-500" />;
      case 'snowstorm': return <Snowflake className="w-5 h-5 text-blue-400" />;
      case 'humanitarian': return <HeartHandshake className="w-5 h-5 text-teal-500" />;
      case 'epidemic': return <ShieldAlert className="w-5 h-5 text-purple-500" />;
    }
  };

  const handleCreateCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName || !customRegion) return;

    const newScenario: CrisisScenario = {
      id: `crisis-${Date.now()}`,
      type: customType,
      name: customName,
      nameAr: customName,
      region: customRegion,
      wilayaCode: 'DZ-LOC',
      tagline: `Coordination de crise d'urgence pour ${customName}`,
      alertLevel: 'critical',
      weatherConditions: customWeather || 'Alerte météo en cours',
      keyRisks: ['Secours d’urgence', 'Ravitaillement des populations'],
      primaryNeedsSummary: customNeeds || 'Eau, vivres et matériel d’urgence',
      defaultZoomLat: 36.75,
      defaultZoomLng: 5.80,
      emergencyHotlines: [
        { label: 'Protection Civile', number: '14' },
        { label: 'Gendarmerie', number: '1055' },
        { label: 'SAMU Urgences', number: '115' }
      ]
    };

    if (onAddCustomScenario) onAddCustomScenario(newScenario);
    onSelectScenario(newScenario);
    setIsCreatingCustom(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden text-xs max-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="bg-slate-900 p-5 text-white flex items-center justify-between shrink-0">
          <div>
            <h3 className="text-base font-extrabold flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-teal-400" />
              <span>Changer le Théâtre d'Opérations & Type de Crise</span>
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Solidarity est une plateforme modulaire s'adaptant à tout aléa naturel ou humanitaire.
            </p>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4 overflow-y-auto custom-scrollbar flex-1">
          {!isCreatingCustom ? (
            <>
              <div className="flex items-center justify-between pb-1">
                <span className="font-bold text-slate-700 uppercase tracking-wider text-[11px]">
                  Scénarios Opérationnels Configurés ({CRISIS_SCENARIOS.length})
                </span>
                <button
                  onClick={() => setIsCreatingCustom(true)}
                  className="px-3 py-1.5 bg-teal-50 hover:bg-teal-100 text-teal-800 font-bold rounded-xl flex items-center gap-1 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Déclarer une nouvelle crise</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {CRISIS_SCENARIOS.map(sc => {
                  const isSelected = activeScenario.id === sc.id;
                  return (
                    <div
                      key={sc.id}
                      onClick={() => {
                        onSelectScenario(sc);
                        onClose();
                      }}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer space-y-2 relative ${
                        isSelected
                          ? 'bg-teal-50/50 border-teal-600 ring-2 ring-teal-600/20 shadow-sm'
                          : 'bg-slate-50 border-slate-200 hover:bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0 shadow-2xs">
                            {getCrisisIcon(sc.type)}
                          </div>
                          <div>
                            <h4 className="font-bold text-slate-900 text-xs">{sc.name}</h4>
                            <p className="text-[10px] text-slate-500 font-medium">{sc.region}</p>
                          </div>
                        </div>

                        {isSelected && (
                          <div className="w-5 h-5 rounded-full bg-teal-700 text-white flex items-center justify-center shrink-0">
                            <Check className="w-3 h-3" />
                          </div>
                        )}
                      </div>

                      <p className="text-[11px] text-slate-600 line-clamp-2">
                        {sc.tagline}
                      </p>

                      <div className="pt-2 border-t border-slate-200/70 flex items-center justify-between text-[10px]">
                        <span className="font-semibold text-slate-700">{sc.weatherConditions.split('·')[0]}</span>
                        <span className={`font-bold px-1.5 py-0.2 rounded uppercase ${
                          sc.alertLevel === 'critical' ? 'text-red-700 bg-red-100' : 'text-amber-700 bg-amber-100'
                        }`}>
                          {sc.alertLevel}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <form onSubmit={handleCreateCustom} className="space-y-3.5 p-2">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <h4 className="font-bold text-slate-900 text-sm">Configurer une Nouvelle Cellule de Crise</h4>
                <button
                  type="button"
                  onClick={() => setIsCreatingCustom(false)}
                  className="text-xs text-slate-500 hover:text-slate-800"
                >
                  ← Retour à la liste
                </button>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Nom de l'évènement ou catastrophe *</label>
                <input
                  type="text"
                  required
                  value={customName}
                  onChange={e => setCustomName(e.target.value)}
                  placeholder="Ex: Séisme Chlef & Plaine du Chélif ou Glissement de terrain Azazga"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Type d'Aléa *</label>
                  <select
                    value={customType}
                    onChange={e => setCustomType(e.target.value as CrisisType)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600 bg-white"
                  >
                    <option value="earthquake">Séisme / Tremblement de terre</option>
                    <option value="flood">Inondation / Crue subite</option>
                    <option value="wildfire">Feux de forêts / Incendies</option>
                    <option value="snowstorm">Tempête de neige / Grand froid</option>
                    <option value="humanitarian">Crise humanitaire / Déplacés</option>
                    <option value="epidemic">Urgence sanitaire / Épidémie</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Région / Wilaya cible *</label>
                  <input
                    type="text"
                    required
                    value={customRegion}
                    onChange={e => setCustomRegion(e.target.value)}
                    placeholder="Ex: Wilaya de Chlef (02)"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Conditions météo / Terrain actuelles</label>
                <input
                  type="text"
                  value={customWeather}
                  onChange={e => setCustomWeather(e.target.value)}
                  placeholder="Ex: Tempête de vent 60km/h · Risque répliques"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Besoins logistiques prioritaires</label>
                <input
                  type="text"
                  value={customNeeds}
                  onChange={e => setCustomNeeds(e.target.value)}
                  placeholder="Ex: Tentes familiales, motopompes, attelles, eau potable..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCreatingCustom(false)}
                  className="px-3.5 py-2 text-slate-600 hover:text-slate-800 rounded-xl"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white font-bold rounded-xl shadow-xs"
                >
                  Activer cette cellule de crise
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
