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
  ShieldCheck
} from 'lucide-react';
import { DonationItem, DonationStatus, AppLanguage } from '../../types/crisis';

interface DonationsScreenProps {
  donations: DonationItem[];
  language: AppLanguage;
  onOpenDonateModal: () => void;
  onSelectDonation?: (donation: DonationItem) => void;
}

export const DonationsScreen: React.FC<DonationsScreenProps> = ({
  donations,
  language,
  onOpenDonateModal,
  onSelectDonation
}) => {
  const isArabic = language === 'ar';
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [selectedQrCode, setSelectedQrCode] = useState<string | null>(null);

  const filteredDonations = donations.filter(d => {
    if (activeFilter === 'all') return true;
    return d.status === activeFilter;
  });

  const getStepNumber = (status: DonationStatus): number => {
    switch (status) {
      case 'intent': return 1;
      case 'hub_received': return 2;
      case 'in_transit': return 3;
      case 'distributed': return 4;
    }
  };

  const getStatusLabel = (status: DonationStatus) => {
    switch (status) {
      case 'intent': return { labelFr: 'Intention enregistrée', color: 'text-amber-700 bg-amber-50 border-amber-200' };
      case 'hub_received': return { labelFr: 'Réceptionné au Hub', color: 'text-teal-700 bg-teal-50 border-teal-200' };
      case 'in_transit': return { labelFr: 'En cours de convoi', color: 'text-sky-700 bg-sky-50 border-sky-200' };
      case 'distributed': return { labelFr: 'Distribué & Reçu', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' };
    }
  };

  return (
    <div className={`flex flex-col h-full bg-neutral-100 ${isArabic ? 'font-arabic text-right' : ''}`}>
      {/* Top Banner & Action */}
      <div className="p-3 bg-white border-b border-slate-200/80 space-y-2.5 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <HeartHandshake className="w-4 h-4 text-teal-700" />
            <h2 className="text-xs font-bold text-slate-900">
              {isArabic ? 'تتبع التبرعات والمساعدات' : 'Dons & Intentions de Solidarité'}
            </h2>
          </div>
          <button
            onClick={onOpenDonateModal}
            className="px-2.5 py-1 bg-teal-700 hover:bg-teal-800 text-white font-medium rounded-lg text-[10px] flex items-center gap-1 shadow-xs transition-colors"
          >
            <Plus className="w-3 h-3" />
            <span>{isArabic ? 'اقتراح تبرع' : 'Nouveau don'}</span>
          </button>
        </div>

        {/* 4-Step Pipeline Summary Pill */}
        <div className="bg-slate-50 p-2 rounded-xl border border-slate-200/70 text-[10px]">
          <div className="flex items-center justify-between text-slate-500 mb-1.5 font-medium">
            <span>Chaîne de traçabilité humanitaire :</span>
            <span className="text-teal-700 font-bold">100% vérifiée</span>
          </div>
          <div className="grid grid-cols-4 gap-1 text-center font-medium">
            <div className="bg-white p-1 rounded-md border border-slate-200 text-slate-700">1. Intention</div>
            <div className="bg-white p-1 rounded-md border border-slate-200 text-slate-700">2. Hub dépôt</div>
            <div className="bg-white p-1 rounded-md border border-slate-200 text-slate-700">3. Convoi</div>
            <div className="bg-white p-1 rounded-md border border-slate-200 text-teal-800">4. Distribué</div>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 custom-scrollbar text-[10px]">
          <button
            onClick={() => setActiveFilter('all')}
            className={`px-2 py-0.5 rounded-md ${activeFilter === 'all' ? 'bg-teal-700 text-white font-semibold' : 'bg-slate-100 text-slate-600'}`}
          >
            Tous ({donations.length})
          </button>
          <button
            onClick={() => setActiveFilter('intent')}
            className={`px-2 py-0.5 rounded-md ${activeFilter === 'intent' ? 'bg-amber-600 text-white font-semibold' : 'bg-slate-100 text-slate-600'}`}
          >
            Intentions
          </button>
          <button
            onClick={() => setActiveFilter('hub_received')}
            className={`px-2 py-0.5 rounded-md ${activeFilter === 'hub_received' ? 'bg-teal-600 text-white font-semibold' : 'bg-slate-100 text-slate-600'}`}
          >
            Aux Hubs
          </button>
          <button
            onClick={() => setActiveFilter('in_transit')}
            className={`px-2 py-0.5 rounded-md ${activeFilter === 'in_transit' ? 'bg-sky-600 text-white font-semibold' : 'bg-slate-100 text-slate-600'}`}
          >
            En convoi
          </button>
          <button
            onClick={() => setActiveFilter('distributed')}
            className={`px-2 py-0.5 rounded-md ${activeFilter === 'distributed' ? 'bg-emerald-600 text-white font-semibold' : 'bg-slate-100 text-slate-600'}`}
          >
            Distribués
          </button>
        </div>
      </div>

      {/* Donations List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5 custom-scrollbar">
        {filteredDonations.map(donation => {
          const step = getStepNumber(donation.status);
          const statusInfo = getStatusLabel(donation.status);

          return (
            <div
              key={donation.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-3 space-y-2.5"
            >
              {/* Card Header: Tracking Code & Status Pill */}
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded text-[11px]">
                    {donation.trackingCode}
                  </span>
                  <button
                    onClick={() => setSelectedQrCode(selectedQrCode === donation.trackingCode ? null : donation.trackingCode)}
                    className="p-1 text-slate-400 hover:text-slate-800 rounded hover:bg-slate-100"
                    title="Afficher QR code de contrôle"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                  </button>
                </div>

                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${statusInfo.color}`}>
                  {statusInfo.labelFr}
                </span>
              </div>

              {/* QR Code expansion simulator */}
              {selectedQrCode === donation.trackingCode && (
                <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center gap-3">
                  <div className="w-14 h-14 bg-white border border-slate-300 rounded p-1 flex items-center justify-center shrink-0">
                    <QrCode className="w-12 h-12 text-slate-900" />
                  </div>
                  <div className="text-[10px] text-slate-600">
                    <p className="font-bold text-slate-800">Pass Dépôt & Scan Entrepôt</p>
                    <p>À présenter au responsable lors du déchargement au hub.</p>
                  </div>
                </div>
              )}

              {/* Content description & Donor */}
              <div>
                <h4 className="text-xs font-bold text-slate-900">{donation.description}</h4>
                <div className="text-[11px] text-slate-500 mt-0.5 flex items-center justify-between">
                  <span>Donateur : <strong className="text-slate-700">{donation.donorName}</strong> ({donation.donorCity})</span>
                  <span className="font-bold text-teal-700">{donation.quantity}</span>
                </div>
              </div>

              {/* 4-Step Progress Bar Visualizer */}
              <div className="space-y-1">
                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden flex">
                  <div
                    className="h-full bg-gradient-to-r from-teal-600 to-emerald-500 transition-all duration-300"
                    style={{ width: `${(step / 4) * 100}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[9px] text-slate-400">
                  <span className={step >= 1 ? 'font-bold text-teal-800' : ''}>Intention</span>
                  <span className={step >= 2 ? 'font-bold text-teal-800' : ''}>Hub validé</span>
                  <span className={step >= 3 ? 'font-bold text-teal-800' : ''}>Convoi</span>
                  <span className={step === 4 ? 'font-bold text-emerald-700' : ''}>Livré</span>
                </div>
              </div>

              {/* Timestamp footer */}
              <div className="pt-1 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
                <span className="flex items-center gap-1">
                  <Clock className="w-2.5 h-2.5" /> Mis à jour : {donation.updatedAt}
                </span>
                <span className="text-slate-500">Hub Taher</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
