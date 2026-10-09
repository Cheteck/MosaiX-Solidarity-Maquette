import React, { useState } from 'react';
import { NeedCategory, CrisisPriority, CrisisType, Hub } from '../types/crisis';
import { Flame, Activity, Waves, Snowflake, HeartHandshake, ShieldAlert, X, Plus, CheckCircle2 } from 'lucide-react';

interface ReportNeedModalProps {
  isOpen: boolean;
  onClose: () => void;
  hubs: Hub[];
  defaultCrisisType?: CrisisType;
  onSubmitNeed: (needData: {
    crisisType: CrisisType;
    title: string;
    category: NeedCategory;
    priority: CrisisPriority;
    location: string;
    commune: string;
    lat: number;
    lng: number;
    isEnclaved: boolean;
    quantityNeeded: string;
    contactPerson: string;
    phone: string;
    description: string;
  }) => void;
}

export const ReportNeedModal: React.FC<ReportNeedModalProps> = ({
  isOpen,
  onClose,
  hubs,
  defaultCrisisType = 'wildfire',
  onSubmitNeed
}) => {
  const [crisisType, setCrisisType] = useState<CrisisType>(defaultCrisisType);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<NeedCategory>('medical');
  const [priority, setPriority] = useState<CrisisPriority>('high');
  const [commune, setCommune] = useState('Texenna');
  const [location, setLocation] = useState('');
  const [isEnclaved, setIsEnclaved] = useState(true);
  const [quantityNeeded, setQuantityNeeded] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [phone, setPhone] = useState('');
  const [description, setDescription] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !location || !quantityNeeded) return;

    let lat = 36.7214;
    let lng = 5.7928;
    if (commune === 'Taher') { lat = 36.7725; lng = 5.8941; }
    else if (commune === 'El Aouana') { lat = 36.7758; lng = 5.6142; }
    else if (commune === 'Ziama Mansouriah') { lat = 36.6741; lng = 5.4853; }
    else if (commune === 'El Milia') { lat = 36.7512; lng = 6.2647; }
    else if (commune === 'Chekfa') { lat = 36.7811; lng = 5.9622; }
    else if (commune === 'Mila') { lat = 36.4510; lng = 6.2640; }
    else if (commune === 'Erraguene') { lat = 36.6320; lng = 5.5780; }

    onSubmitNeed({
      crisisType,
      title,
      category,
      priority,
      location,
      commune,
      lat,
      lng,
      isEnclaved,
      quantityNeeded,
      contactPerson: contactPerson || 'Comité de Secours Local',
      phone: phone || '0550 00 00 00',
      description: description || 'Besoin déclaré via la plateforme Solidarity.'
    });

    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden text-xs">
        {/* Header */}
        <div className="bg-slate-900 p-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="w-5 h-5 text-teal-400" />
            <div>
              <h3 className="text-sm font-bold">Signaler un Besoin d’Urgence Terrain</h3>
              <p className="text-[11px] text-slate-400">Solidarity · Plateforme Multi-Crises & Secours</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="p-8 text-center space-y-3">
            <div className="w-12 h-12 bg-teal-100 text-teal-700 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-slate-800">Besoin Enregistré dans le Registre de Crise</h4>
            <p className="text-slate-600">
              Les hubs logistiques et les équipes de secours peuvent désormais matcher et expédier ce ravitaillement.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 space-y-3.5 max-h-[80vh] overflow-y-auto">
            {/* Crisis Type Selector */}
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Type de Crise / Catastrophe *</label>
              <select
                value={crisisType}
                onChange={e => setCrisisType(e.target.value as CrisisType)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600 bg-white font-bold text-slate-800"
              >
                <option value="wildfire">Feux de Forêts & Massifs (Incendies)</option>
                <option value="earthquake">Séisme & Déblaiement (Catastrophe Tellurique)</option>
                <option value="flood">Inondations & Crues Subites d'Oueds</option>
                <option value="snowstorm">Tempête de Neige & Isolement Hivernal</option>
                <option value="humanitarian">Crise Humanitaire & Accueil Déplacés</option>
                <option value="epidemic">Urgence Sanitaire & Épidémie</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Description de l'article ou du secours requis *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="Ex: Tentes d'urgence, 50 kits Biafine ou motopompes"
                className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Catégorie *</label>
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value as NeedCategory)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600 bg-white"
                >
                  <option value="medical">Médical, Traumatologie & Brûlures</option>
                  <option value="water">Eau potable & Assainissement</option>
                  <option value="food">Vivres & Rations d'urgence</option>
                  <option value="shelter">Abris, Tentes & Chauffage</option>
                  <option value="equipment">Équipements, Pompes & Générateurs</option>
                  <option value="rescue">Recherche, Sauvetage & Déblaiement</option>
                  <option value="clothing">Vêtements chauds & Couvertures</option>
                  <option value="livestock">Fourrage & Aliments bétail</option>
                  <option value="hygiene">Hygiène & Laits infantiles</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Niveau d'Urgence *</label>
                <select
                  value={priority}
                  onChange={e => setPriority(e.target.value as CrisisPriority)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600 bg-white"
                >
                  <option value="critical">Critique (Danger vital immédiat / Isolement)</option>
                  <option value="high">Haute (À couvrir sous 12h)</option>
                  <option value="medium">Moyenne (Ravitaillement continu)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Commune / Ville *</label>
                <select
                  value={commune}
                  onChange={e => setCommune(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600 bg-white"
                >
                  <option value="Texenna">Texenna (Massif Actif)</option>
                  <option value="Taher">Taher (Zone Oued)</option>
                  <option value="El Aouana">El Aouana (Corniche)</option>
                  <option value="Ziama Mansouriah">Ziama Mansouriah</option>
                  <option value="El Milia">El Milia</option>
                  <option value="Chekfa">Chekfa</option>
                  <option value="Mila">Mila (Zone Faille)</option>
                  <option value="Erraguene">Erraguene (Haute Montagne)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Détail du lieu / Quartier *</label>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={e => setLocation(e.target.value)}
                  placeholder="Ex: Douar Tamesguida ou Stade Municipal"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Quantité requise précise *</label>
              <input
                type="text"
                required
                value={quantityNeeded}
                onChange={e => setQuantityNeeded(e.target.value)}
                placeholder="Ex: 50 tentes familiales ou 100 packs d'eau"
                className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-between">
              <div>
                <span className="font-bold text-amber-950 block">Zone enclavée / Voie coupée ?</span>
                <span className="text-[11px] text-amber-800">
                  Cochez si l'accès nécessite un véhicule tout-terrain 4x4, déneigement ou motopompe.
                </span>
              </div>
              <input
                type="checkbox"
                checked={isEnclaved}
                onChange={e => setIsEnclaved(e.target.checked)}
                className="w-4 h-4 accent-amber-600 rounded cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Contact sur place</label>
                <input
                  type="text"
                  value={contactPerson}
                  onChange={e => setContactPerson(e.target.value)}
                  placeholder="Ex: Responsable local"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Numéro de téléphone</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder="Ex: 0550 12 34 56"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 text-slate-600 hover:text-slate-800 rounded-xl"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white font-bold rounded-xl shadow-xs flex items-center gap-1.5 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Diffuser l'alerte de besoin
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
