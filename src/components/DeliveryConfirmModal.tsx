import React, { useState } from 'react';
import { Mission } from '../types/crisis';
import { CheckCircle2, Camera, PenTool, X, ShieldCheck } from 'lucide-react';

interface DeliveryConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  mission: Mission;
  onConfirmDelivery: (missionId: string, recipientName: string, signature: string) => void;
}

export const DeliveryConfirmModal: React.FC<DeliveryConfirmModalProps> = ({
  isOpen,
  onClose,
  mission,
  onConfirmDelivery
}) => {
  const [recipientName, setRecipientName] = useState('Dr. Amine Boumaza (Poste Avancé)');
  const [signatureName, setSignatureName] = useState('A. Boumaza');
  const [photoUploaded, setPhotoUploaded] = useState(true);
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipientName) return;

    onConfirmDelivery(mission.id, recipientName, signatureName);
    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden text-xs">
        {/* Header */}
        <div className="bg-slate-900 p-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-teal-400" />
            <div>
              <h3 className="text-sm font-bold">Confirmation de Distribution Terrain</h3>
              <p className="text-[11px] text-slate-300">Mission {mission.code} · {mission.destination}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {isSuccess ? (
          <div className="p-8 text-center space-y-3">
            <div className="w-12 h-12 bg-teal-100 text-teal-700 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-slate-900">Distribution Validée & Clôturée !</h4>
            <p className="text-slate-600">
              L'accusé de réception et la signature ont été enregistrés dans le registre de traçabilité Solidarity.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 space-y-4">
            <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
              <span className="font-semibold text-slate-700 block">Cargaison acheminée :</span>
              <p className="text-slate-600 mt-0.5">{mission.cargoSummary}</p>
              <div className="text-[11px] text-slate-500 mt-1">
                Véhicule : {mission.vehicleType} · Équipe : {mission.leadVolunteer}
              </div>
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Nom du Réceptionnaire / Responsable local *
              </label>
              <input
                type="text"
                required
                value={recipientName}
                onChange={e => setRecipientName(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            {/* Simulated Photo Capture */}
            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Preuve visuelle de déchargement terrain
              </label>
              <div className="border border-dashed border-slate-300 rounded-xl p-3 flex items-center gap-3 bg-slate-50/70">
                <div className="w-12 h-12 rounded-lg bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-700 shrink-0">
                  <Camera className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-slate-800 text-[11px]">
                    {photoUploaded ? 'photo_dechargement_douar_0942.jpg' : 'Prendre une photo du lot'}
                  </p>
                  <p className="text-[10px] text-slate-500">Horodaté & Géolocalisé (Texenna, 36.709° N, 5.782° E)</p>
                </div>
                <button
                  type="button"
                  onClick={() => setPhotoUploaded(!photoUploaded)}
                  className="px-2 py-1 text-[11px] font-medium bg-white border border-slate-200 rounded hover:bg-slate-50"
                >
                  {photoUploaded ? 'Remplacer' : 'Capturer'}
                </button>
              </div>
            </div>

            {/* Simulated Digital Signature */}
            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Signature numérique du réceptionnaire *
              </label>
              <div className="border border-slate-300 rounded-xl p-3 bg-slate-50/50 flex flex-col justify-between h-20">
                <div className="flex items-center justify-between text-[10px] text-slate-400">
                  <span className="flex items-center gap-1">
                    <PenTool className="w-3 h-3" /> Émargement tactile
                  </span>
                  <span>Certifié Solidarity PWA</span>
                </div>
                <div className="font-serif italic text-lg text-slate-800 tracking-wider text-center select-none">
                  {signatureName || 'Signature'}
                </div>
                <input
                  type="text"
                  placeholder="Tapez le paraphe de validation"
                  value={signatureName}
                  onChange={e => setSignatureName(e.target.value)}
                  className="w-full text-[11px] bg-transparent border-t border-slate-200 pt-1 text-center focus:outline-none"
                />
              </div>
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
                <CheckCircle2 className="w-3.5 h-3.5" />
                Signer & Clôturer la mission
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
