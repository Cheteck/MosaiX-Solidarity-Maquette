import React, { useState } from 'react';
import { Mission } from '../types/crisis';
import { CheckCircle2, Camera, PenTool, X, ShieldCheck, AlertTriangle, FileText, Check } from 'lucide-react';
import { ProofLevel } from '../domain/models';

interface DeliveryConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  mission: Mission;
  onConfirmDelivery: (missionId: string, recipientName: string, signature: string, proofType?: ProofLevel, justification?: string) => void;
}

export const DeliveryConfirmModal: React.FC<DeliveryConfirmModalProps> = ({
  isOpen,
  onClose,
  mission,
  onConfirmDelivery
}) => {
  const [recipientName, setRecipientName] = useState('Dr. Amine Boumaza (Poste Avancé)');
  const [signatureName, setSignatureName] = useState('A. Boumaza');
  const [proofType, setProofType] = useState<ProofLevel>('MINIMAL_ATTESTATION');
  const [proofJustification, setProofJustification] = useState('');
  const [photoUploaded, setPhotoUploaded] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!recipientName) {
      setErrorMsg('Veuillez renseigner le nom ou l’identifiant du réceptionnaire.');
      return;
    }

    // Règle §2.7 : Si signature ou photo requise, justification obligatoire motivant la collecte sensible
    if (proofType !== 'MINIMAL_ATTESTATION' && (!proofJustification || proofJustification.trim().length < 5)) {
      setErrorMsg('Conformité §2.7 : Une justification écrite motivant la collecte renforcée (photo/signature) est strictement exigée pour limiter les données intrusives.');
      return;
    }

    onConfirmDelivery(mission.id, recipientName, signatureName, proofType, proofJustification);
    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
      onClose();
    }, 1400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden text-xs">
        {/* Header */}
        <div className="bg-slate-900 p-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-teal-400" />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-extrabold">Distribution Proportionnée (§2.7)</h3>
                <span className="text-[10px] bg-teal-900 text-teal-300 px-2 py-0.5 rounded font-mono">
                  {mission.code}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">Destination : {mission.destination} ({mission.destCommune})</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {isSuccess ? (
          <div className="p-8 text-center space-y-3">
            <div className="w-12 h-12 bg-teal-100 text-teal-700 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-slate-900">Distribution Certifiée dans l'Audit BAC !</h4>
            <p className="text-slate-600 text-xs">
              L'événement immuable a été ancré dans le registre Merkle avec le niveau de preuve proportionné.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {/* Cargo recap */}
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl">
              <span className="font-bold text-slate-800 block text-xs">Cargaison déclarée :</span>
              <p className="text-slate-700 mt-0.5 text-xs">{mission.cargoSummary}</p>
              <div className="text-[10px] text-slate-500 mt-1 flex items-center gap-2">
                <span>Véhicule : {mission.vehicleType}</span>
                <span>·</span>
                <span>Chef de convoi : {mission.leadVolunteer}</span>
              </div>
            </div>

            {/* Sélecteur de Preuve Proportionnée (§2.7) */}
            <div className="space-y-1.5">
              <label className="block font-bold text-slate-800">
                Niveau de preuve exigé (§2.7 Preuve proportionnée) :
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setProofType('MINIMAL_ATTESTATION')}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    proofType === 'MINIMAL_ATTESTATION'
                      ? 'bg-teal-50 border-teal-600 text-teal-950 font-bold ring-1 ring-teal-600'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <span className="block text-xs">1. Preuve minimale (Défaut)</span>
                  <span className="text-[10px] text-slate-500 font-normal">
                    Attestation simple agent/relais, sans collecte intrusive.
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setProofType('PHOTO_GEO')}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    proofType === 'PHOTO_GEO' || proofType === 'SIGNATURE'
                      ? 'bg-teal-50 border-teal-600 text-teal-950 font-bold ring-1 ring-teal-600'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <span className="block text-xs">2. Preuve renforcée</span>
                  <span className="text-[10px] text-slate-500 font-normal">
                    Photo / Signature (justification de risque obligatoire).
                  </span>
                </button>
              </div>
            </div>

            {/* Justification de risque obligatoire si preuve renforcée */}
            {proofType !== 'MINIMAL_ATTESTATION' && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-2xl space-y-1.5 animate-in fade-in">
                <div className="flex items-center gap-1.5 font-bold text-amber-900 text-xs">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <span>Justification obligatoire du risque (§2.7) :</span>
                </div>
                <textarea
                  required
                  rows={2}
                  value={proofJustification}
                  onChange={e => setProofJustification(e.target.value)}
                  placeholder="Ex : Matériel médical haute valeur / stupefiants contrôlés / générateur 50kVA nécessitant archivage photographique..."
                  className="w-full p-2 bg-white border border-amber-300 rounded-xl text-xs focus:ring-2 focus:ring-teal-600 focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Nom ou Identifiant du Réceptionnaire / Comité local *
              </label>
              <input
                type="text"
                required
                value={recipientName}
                onChange={e => setRecipientName(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600 focus:bg-white text-xs font-semibold"
              />
            </div>

            {/* Optionnel signature si renforcé */}
            {proofType !== 'MINIMAL_ATTESTATION' && (
              <div className="space-y-2">
                <label className="block font-medium text-slate-700">
                  Émargement / Paraphe numérique du réceptionnaire :
                </label>
                <div className="border border-slate-300 rounded-2xl p-3 bg-slate-50/70 flex flex-col justify-between h-20">
                  <div className="flex items-center justify-between text-[10px] text-slate-400">
                    <span className="flex items-center gap-1">
                      <PenTool className="w-3 h-3" /> Paraphe
                    </span>
                    <span>Ancré registre Merkle</span>
                  </div>
                  <input
                    type="text"
                    placeholder="Tapez le nom pour signature numérique"
                    value={signatureName}
                    onChange={e => setSignatureName(e.target.value)}
                    className="w-full text-xs font-serif italic text-center bg-transparent border-t border-slate-200 pt-1 focus:outline-none text-slate-800"
                  />
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="p-2.5 bg-red-50 border border-red-200 text-red-800 text-xs rounded-xl">
                {errorMsg}
              </div>
            )}

            <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 text-slate-600 hover:text-slate-800 rounded-xl font-medium"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-4 py-2.5 bg-teal-700 hover:bg-teal-800 text-white font-bold rounded-xl shadow-xs flex items-center gap-1.5 transition-all active:scale-98"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Valider la distribution conforme BAC</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
