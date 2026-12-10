import React, { useState } from 'react';
import { 
  HeartHandshake, 
  Package, 
  QrCode, 
  CheckCircle2, 
  Clock, 
  Truck, 
  Warehouse, 
  Plus, 
  ArrowRight,
  ShieldCheck,
  Search,
  Filter
} from 'lucide-react';
import { DonationItem, DonationStatus, AppLanguage } from '../../types/crisis';

interface DonationsViewProps {
  donations: DonationItem[];
  language: AppLanguage;
  onOpenDonateModal: () => void;
}

export const DonationsView: React.FC<DonationsViewProps> = ({
  donations,
  language,
  onOpenDonateModal
}) => {
  const isArabic = language === 'ar';
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [selectedQrCode, setSelectedQrCode] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredDonations = donations.filter(d => {
    if (activeFilter !== 'all' && d.status !== activeFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        d.trackingCode.toLowerCase().includes(q) ||
        d.donorName.toLowerCase().includes(q) ||
        d.description.toLowerCase().includes(q) ||
        d.donorCity.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const getStepNumber = (status: DonationStatus): number => {
    switch (status) {
      case 'intent': return 1;
      case 'hub_received': return 2;
      case 'in_transit': return 3;
      case 'distributed': return 4;
    }
  };

  const getStatusInfo = (status: DonationStatus) => {
    switch (status) {
      case 'intent': return { label: 'Intention déclarée', color: 'bg-amber-50 text-amber-800 border-amber-200' };
      case 'hub_received': return { label: 'Réceptionné & Contrôlé au Hub', color: 'bg-teal-50 text-teal-800 border-teal-200' };
      case 'in_transit': return { label: 'En convoi de distribution', color: 'bg-sky-50 text-sky-800 border-sky-200' };
      case 'distributed': return { label: 'Distribué aux familles', color: 'bg-emerald-50 text-emerald-800 border-emerald-200' };
    }
  };

  return (
    <div className={`space-y-6 max-w-7xl mx-auto ${isArabic ? 'font-arabic text-right' : ''}`}>
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <HeartHandshake className="w-5 h-5 text-teal-700" />
            <span>{isArabic ? 'سجل التبرعات وسلسلة التتبع الشفاف' : 'Dons, Intentions & Traçabilité Humanitaire'}</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Suivi temps réel des dons de la collecte jusqu'à la remise effective aux familles sinistrées.
          </p>
        </div>

        <button
          onClick={onOpenDonateModal}
          className="px-4 py-2.5 bg-teal-700 hover:bg-teal-800 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-xs transition-colors self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>{isArabic ? 'تسجيل تبرع جديد' : 'Proposer une intention de don'}</span>
        </button>
      </div>

      {/* Payments Boundary & Resource Cycle Banner (§2.3 & §7.2) */}
      <div className="bg-slate-900 text-white p-4 rounded-3xl shadow-xs text-xs space-y-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-teal-400 shrink-0" />
            <h4 className="font-extrabold text-teal-300 uppercase tracking-wider text-[11px]">
              Frontière MosaiX Payments (ADR-0016 & §7.2) & Cycle de Ressource (§2.3)
            </h4>
          </div>
          <span className="text-[10px] bg-slate-800 border border-slate-700 px-2 py-0.5 rounded text-slate-300 font-mono self-start sm:self-auto">
            ResourceOffer ≠ ResourceStock ≠ NeedAllocation ≠ Distribution
          </span>
        </div>
        <p className="text-slate-300 leading-relaxed text-xs">
          « Solidarity gère la logistique et les dons en nature. Les dons financiers restent sous la responsabilité stricte de l’application Payments. Solidarity peut enregistrer une intention ou une référence métier, mais ne traite aucun paiement et ne marque jamais un don financier réussi sur la seule déclaration du contributeur. Aucun compteur de couverture ne prend en compte une offre non confirmée (§2.3). »
        </p>
      </div>

      {/* 4-Step Humanitarian Chain Strip */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-2xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold text-slate-800">Chaîne de Traçabilité Numérique en 4 Jalons</span>
          <span className="text-[11px] font-semibold text-teal-700 bg-teal-50 border border-teal-200 px-2 py-0.5 rounded-full">
            100% Validé par QR & Signature
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 text-xs">
          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
            <span className="font-bold text-amber-700 text-[10px] block uppercase">Jalon 1</span>
            <p className="font-bold text-slate-800">Intention Enregistrée</p>
            <p className="text-[11px] text-slate-500">Le donateur saisit les articles et reçoit son pass QR.</p>
          </div>

          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
            <span className="font-bold text-teal-700 text-[10px] block uppercase">Jalon 2</span>
            <p className="font-bold text-slate-800">Réception & Scan Hub</p>
            <p className="text-[11px] text-slate-500">Contrôle de conformité et étiquetage au dépôt logistique.</p>
          </div>

          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
            <span className="font-bold text-sky-700 text-[10px] block uppercase">Jalon 3</span>
            <p className="font-bold text-slate-800">Départ en Convoi</p>
            <p className="text-[11px] text-slate-500">Chargement à bord des véhicules tout-terrain 4x4.</p>
          </div>

          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
            <span className="font-bold text-emerald-700 text-[10px] block uppercase">Jalon 4</span>
            <p className="font-bold text-slate-800">Remise & Clôture</p>
            <p className="text-[11px] text-slate-500">Signature sur place et preuve visuelle de déchargement.</p>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Rechercher par code DZ-JIL, donateur ou ville..."
            className="w-full bg-slate-50 border border-slate-200 pl-9 pr-3 py-1.5 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 custom-scrollbar text-xs">
          <button
            onClick={() => setActiveFilter('all')}
            className={`px-3 py-1 rounded-xl font-semibold whitespace-nowrap transition-colors ${
              activeFilter === 'all' ? 'bg-teal-700 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Tous ({donations.length})
          </button>
          <button
            onClick={() => setActiveFilter('intent')}
            className={`px-3 py-1 rounded-xl font-semibold whitespace-nowrap transition-colors ${
              activeFilter === 'intent' ? 'bg-amber-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Intentions
          </button>
          <button
            onClick={() => setActiveFilter('hub_received')}
            className={`px-3 py-1 rounded-xl font-semibold whitespace-nowrap transition-colors ${
              activeFilter === 'hub_received' ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Aux Hubs
          </button>
          <button
            onClick={() => setActiveFilter('in_transit')}
            className={`px-3 py-1 rounded-xl font-semibold whitespace-nowrap transition-colors ${
              activeFilter === 'in_transit' ? 'bg-sky-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            En transit
          </button>
          <button
            onClick={() => setActiveFilter('distributed')}
            className={`px-3 py-1 rounded-xl font-semibold whitespace-nowrap transition-colors ${
              activeFilter === 'distributed' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Distribués
          </button>
        </div>
      </div>

      {/* Donations Cards Feed */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredDonations.map(donation => {
          const step = getStepNumber(donation.status);
          const statusInfo = getStatusInfo(donation.status);

          return (
            <div
              key={donation.id}
              className="bg-white rounded-3xl border border-slate-200 shadow-2xs hover:shadow-md transition-all p-5 space-y-4"
            >
              {/* Header: Tracking Code + Status */}
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-black text-slate-900 bg-slate-100 px-2.5 py-1 rounded-lg">
                    {donation.trackingCode}
                  </span>
                  <button
                    onClick={() => setSelectedQrCode(selectedQrCode === donation.trackingCode ? null : donation.trackingCode)}
                    className="p-1.5 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors flex items-center gap-1 text-[11px]"
                    title="Voir QR Code de contrôle"
                  >
                    <QrCode className="w-4 h-4 text-slate-600" />
                    <span>Pass Dépôt</span>
                  </button>
                </div>

                <span className={`text-[11px] font-bold px-3 py-0.5 rounded-full border ${statusInfo.color}`}>
                  {statusInfo.label}
                </span>
              </div>

              {/* QR Code expansion */}
              {selectedQrCode === donation.trackingCode && (
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl flex items-center gap-4 animate-in fade-in duration-150">
                  <div className="w-16 h-16 bg-white border border-slate-300 rounded-xl p-1.5 flex items-center justify-center shrink-0 shadow-2xs">
                    <QrCode className="w-14 h-14 text-slate-900" />
                  </div>
                  <div className="text-xs text-slate-600 space-y-0.5">
                    <p className="font-bold text-slate-900">Pass Dépôt Numérique</p>
                    <p className="text-[11px]">Présentez ce QR Code au responsable du hub lors du déchargement pour valider le lot.</p>
                  </div>
                </div>
              )}

              {/* Content description & Donor Info */}
              <div>
                <h4 className="text-sm font-bold text-slate-900 leading-snug">{donation.description}</h4>
                <div className="flex items-center justify-between text-xs text-slate-500 mt-1">
                  <span>Donateur : <strong className="text-slate-700">{donation.donorName}</strong> ({donation.donorCity})</span>
                  <strong className="text-teal-700 text-sm">{donation.quantity}</strong>
                </div>
              </div>

              {/* Stepper Progress Bar */}
              <div className="space-y-1.5 pt-1">
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden flex">
                  <div
                    className="h-full bg-gradient-to-r from-teal-600 to-emerald-500 transition-all duration-300 rounded-full"
                    style={{ width: `${(step / 4) * 100}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-400 font-medium">
                  <span className={step >= 1 ? 'font-bold text-teal-800' : ''}>1. Intention</span>
                  <span className={step >= 2 ? 'font-bold text-teal-800' : ''}>2. Hub Réception</span>
                  <span className={step >= 3 ? 'font-bold text-teal-800' : ''}>3. En Convoi</span>
                  <span className={step === 4 ? 'font-bold text-emerald-700' : ''}>4. Distribué</span>
                </div>
              </div>

              {/* Footer Timestamps */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> Mis à jour : {donation.updatedAt}
                </span>
                <span className="text-slate-600 font-medium">Dépôt prévu : Hub Taher</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
