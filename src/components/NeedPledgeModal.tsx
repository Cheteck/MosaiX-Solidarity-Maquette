import React, { useState } from 'react';
import { NeedItem, NeedCategory, Hub } from '../types/crisis';
import { HeartHandshake, X, CheckCircle, Package } from 'lucide-react';

interface NeedPledgeModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetNeed?: NeedItem | null;
  hubs: Hub[];
  onSubmitDonation: (donationData: {
    donorName: string;
    donorPhone: string;
    donorCity: string;
    category: NeedCategory;
    description: string;
    quantity: string;
    targetHubId: string;
    matchedNeedId?: string;
  }) => void;
}

export const NeedPledgeModal: React.FC<NeedPledgeModalProps> = ({
  isOpen,
  onClose,
  targetNeed,
  hubs,
  onSubmitDonation
}) => {
  const [donorName, setDonorName] = useState('');
  const [donorPhone, setDonorPhone] = useState('');
  const [donorCity, setDonorCity] = useState('Jijel');
  const [category, setCategory] = useState<NeedCategory>(targetNeed ? targetNeed.category : 'medical');
  const [description, setDescription] = useState(
    targetNeed ? `Don ciblé pour : ${targetNeed.title}` : ''
  );
  const [quantity, setQuantity] = useState('');
  const [targetHubId, setTargetHubId] = useState(hubs[0]?.id || 'hub-taher');
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!donorName || !quantity) return;

    onSubmitDonation({
      donorName,
      donorPhone: donorPhone || '0550 00 00 00',
      donorCity,
      category: targetNeed ? targetNeed.category : category,
      description: description || 'Aide humanitaire incendies',
      quantity,
      targetHubId,
      matchedNeedId: targetNeed?.id
    });

    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-teal-800 to-teal-700 p-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <HeartHandshake className="w-5 h-5 text-teal-200" />
            <div>
              <h3 className="text-sm font-bold">
                {targetNeed ? 'Proposer un Don Ciblé' : 'Proposer une Intention de Don'}
              </h3>
              <p className="text-[11px] text-teal-100">Solidarity · Coordination Incendies Jijel</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-teal-200 hover:text-white hover:bg-teal-600/50 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="p-8 text-center space-y-3">
            <div className="w-12 h-12 bg-teal-100 text-teal-700 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-slate-800">Intention de Don Enregistrée !</h4>
            <p className="text-xs text-slate-600">
              Votre proposition a été attribuée avec un code de traçabilité. Vous pouvez déposer les lots au hub choisi.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 space-y-3.5 text-xs">
            {targetNeed && (
              <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-lg text-amber-900">
                <span className="font-semibold block">Besoin associé :</span>
                <p className="truncate text-[11px]">{targetNeed.title}</p>
                <div className="text-[10px] text-amber-700 mt-0.5">
                  Lieu : {targetNeed.location} ({targetNeed.commune}) · Attendu : {targetNeed.quantityNeeded}
                </div>
              </div>
            )}

            <div>
              <label className="block font-medium text-slate-700 mb-1">Votre Nom / Association / Entreprise *</label>
              <input
                type="text"
                required
                value={donorName}
                onChange={e => setDonorName(e.target.value)}
                placeholder="Ex: Collectif Bienfaisance ou Karim B."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Téléphone de contact *</label>
                <input
                  type="tel"
                  required
                  value={donorPhone}
                  onChange={e => setDonorPhone(e.target.value)}
                  placeholder="Ex: 0550 12 34 56"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Ville de provenance</label>
                <input
                  type="text"
                  value={donorCity}
                  onChange={e => setDonorCity(e.target.value)}
                  placeholder="Ex: Jijel, Béjaïa, Sétif..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">Quantité & Format des articles *</label>
              <input
                type="text"
                required
                value={quantity}
                onChange={e => setQuantity(e.target.value)}
                placeholder="Ex: 50 packs d'eau 1.5L ou 20 boîtes Biafine"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">Hub d’acheminement / Dépôt prévu</label>
              <select
                value={targetHubId}
                onChange={e => setTargetHubId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 bg-white"
              >
                {hubs.map(h => (
                  <option key={h.id} value={h.id}>
                    {h.name} {h.isSaturated ? '(⚠️ Risque saturation)' : `(${h.capacityPercent}% plein)`}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">Précisions ou type de transport</label>
              <input
                type="text"
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Ex: Transport personnel en Kangoo prévu cet après-midi"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-2 text-slate-600 hover:text-slate-800 rounded-lg"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white font-medium rounded-lg shadow-sm flex items-center gap-1.5 transition-colors"
              >
                <Package className="w-3.5 h-3.5" />
                Valider l'intention de don
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
