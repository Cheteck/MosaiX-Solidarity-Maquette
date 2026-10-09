import React, { useState } from 'react';
import { 
  Cpu, 
  Check, 
  X, 
  Sparkles, 
  AlertTriangle, 
  ArrowRight, 
  Truck, 
  HeartHandshake, 
  Layers, 
  ShieldCheck,
  RefreshCw,
  Clock,
  Compass
} from 'lucide-react';
import { BACProposal } from '../../domain/models';
import { MerkleAuditBlock } from '../../domain/models';

interface AutomationsViewProps {
  proposals: BACProposal[];
  onAcceptProposal: (proposal: BACProposal) => void;
  onRejectProposal: (proposalId: string) => void;
  onRefreshProposals: () => void;
  auditBlocks: MerkleAuditBlock[];
  isChainValid: boolean;
  onOpenCopilotForNeed?: (needId: string) => void;
}

export const AutomationsView: React.FC<AutomationsViewProps> = ({
  proposals,
  onAcceptProposal,
  onRejectProposal,
  onRefreshProposals,
  auditBlocks,
  isChainValid,
  onOpenCopilotForNeed
}) => {
  const pendingProposals = proposals.filter(p => p.status === 'PENDING');
  const [activeTab, setActiveTab] = useState<'proposals' | 'audit'>('proposals');

  const getProposalIcon = (type: BACProposal['type']) => {
    switch (type) {
      case 'AUTO_MATCH': return <HeartHandshake className="w-4 h-4 text-teal-600" />;
      case 'DISPATCH_CONVOY': return <Truck className="w-4 h-4 text-sky-600" />;
      case 'DEDUPLICATION_MERGE': return <Layers className="w-4 h-4 text-purple-600" />;
      case 'HUB_REROUTE': return <AlertTriangle className="w-4 h-4 text-amber-600" />;
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-teal-800 bg-teal-50 px-2 py-0.5 rounded-full border border-teal-200">
              Moteur de Règles Déterministe & IA
            </span>
            <span className="text-xs text-slate-400">· Human-In-The-Loop</span>
          </div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight mt-1 flex items-center gap-2">
            <Cpu className="w-5 h-5 text-teal-700" />
            <span>Automatisations, Recommandations & Audit Merkle</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            L'algorithme analyse en continu les besoins, dons et capacités de stockage. L'opérateur humain valide chaque action critique.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={onRefreshProposals}
            className="px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-2xs transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5 text-teal-700" />
            <span>Réexécuter les règles</span>
          </button>
        </div>
      </div>

      {/* Tabs Switcher: Propositions vs Audit Trail */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('proposals')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            activeTab === 'proposals'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-teal-400" />
          <span>Propositions en Attente ({pendingProposals.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('audit')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            activeTab === 'audit'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <ShieldCheck className={`w-3.5 h-3.5 ${isChainValid ? 'text-teal-400' : 'text-red-400'}`} />
          <span>Registre Immuable Merkle ({auditBlocks.length} blocs)</span>
          {isChainValid && (
            <span className="w-2 h-2 rounded-full bg-teal-500" />
          )}
        </button>
      </div>

      {/* View 1: Pending Proposals Inbox */}
      {activeTab === 'proposals' && (
        <div className="space-y-4">
          {pendingProposals.length === 0 ? (
            <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center space-y-2">
              <Check className="w-10 h-10 text-teal-600 mx-auto" />
              <h3 className="text-sm font-bold text-slate-800">Toutes les règles sont à jour</h3>
              <p className="text-xs text-slate-500">
                Aucune anomalie, rupture ou opportunité de matching non traitée. Le système surveille les nouveaux signalements en direct.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pendingProposals.map(proposal => (
                <div
                  key={proposal.id}
                  className="bg-white p-5 rounded-3xl border border-slate-200 shadow-2xs hover:shadow-md transition-all space-y-3.5 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 flex items-center gap-1.5">
                        {getProposalIcon(proposal.type)}
                        <span>{proposal.type.replace('_', ' ')}</span>
                      </span>

                      <div className="flex items-center gap-1 text-[11px] font-mono font-bold text-teal-700">
                        <span>Confiance :</span>
                        <span>{proposal.score}%</span>
                      </div>
                    </div>

                    <h4 className="text-sm font-black text-slate-900 leading-snug">
                      {proposal.title}
                    </h4>

                    <p className="text-xs text-slate-600 leading-relaxed">
                      {proposal.reason}
                    </p>

                    {proposal.payload.vehicleType && (
                      <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/80 text-[11px] text-slate-700 space-y-0.5">
                        <p>Véhicule suggéré : <strong>{proposal.payload.vehicleType}</strong></p>
                        <p>Cargaison : <strong>{proposal.payload.suggestedCargo}</strong></p>
                      </div>
                    )}
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-3">
                    <button
                      onClick={() => onRejectProposal(proposal.id)}
                      className="px-3.5 py-2 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Rejeter</span>
                    </button>

                    <button
                      onClick={() => onAcceptProposal(proposal)}
                      className="px-4 py-2 bg-teal-700 hover:bg-teal-800 active:scale-95 text-white font-bold rounded-xl text-xs shadow-xs transition-all flex items-center gap-1.5"
                    >
                      <Check className="w-4 h-4" />
                      <span>Approuver & Exécuter</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* View 2: Merkle Audit Trail */}
      {activeTab === 'audit' && (
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-teal-700" />
                <span>Chaîne Cryptographique d'Audit (Merkle Audit Trail)</span>
              </h3>
              <p className="text-xs text-slate-500">
                Chaque décision, validation ou mouvement de don est horodaté et haché dans un registre inviolable.
              </p>
            </div>

            <div className={`px-3 py-1 rounded-xl text-xs font-bold border flex items-center gap-1.5 ${
              isChainValid
                ? 'bg-teal-50 text-teal-800 border-teal-200'
                : 'bg-red-50 text-red-800 border-red-200'
            }`}>
              <ShieldCheck className="w-4 h-4" />
              <span>{isChainValid ? 'Intégrité de Chaîne Vérifiée (100%)' : 'Rupture d’Intégrité Détectée'}</span>
            </div>
          </div>

          <div className="space-y-2.5 max-h-[460px] overflow-y-auto custom-scrollbar">
            {auditBlocks.slice().reverse().map(block => (
              <div
                key={block.index}
                className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs space-y-1.5 font-mono"
              >
                <div className="flex items-center justify-between text-[11px] text-slate-500 font-sans">
                  <span className="font-bold text-slate-800">
                    Bloc #{block.index} · <span className="text-teal-700">{block.action}</span>
                  </span>
                  <span>{new Date(block.timestamp).toLocaleTimeString()} · Acteur : {block.actor}</span>
                </div>

                <p className="font-sans text-xs text-slate-700">
                  {block.dataSummary}
                </p>

                <div className="pt-1 border-t border-slate-200/60 flex items-center justify-between text-[10px] text-slate-400 truncate">
                  <span className="truncate">Prev: {block.prevHash.slice(0, 20)}...</span>
                  <span className="truncate text-teal-700 font-bold ml-2">Hash: {block.hash.slice(0, 24)}...</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
