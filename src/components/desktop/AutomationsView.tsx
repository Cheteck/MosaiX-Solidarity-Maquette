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
  Compass,
  Scale,
  Lock,
  UserCheck,
  Ban,
  Database,
  WifiOff,
  Wifi,
  FileCheck2,
  AlertCircle
} from 'lucide-react';
import { BACProposal, MerkleAuditBlock, calculateCoveragePercent, areUnitsCompatible, assertUnitsCompatible, ResourceStock } from '../../domain/models';
import { 
  assessNeedPriority, 
  allocateStockSafely, 
  matchVolunteerForMission, 
  globalIdempotencyRegistry 
} from '../../domain/rulesEngine';
import { 
  INITIAL_RESOURCE_STOCKS, 
  INITIAL_VOLUNTEERS, 
  INITIAL_NEED_REPORTS 
} from '../../data/mockBacResponsibilitiesData';
import { globalOfflineQueue, OfflineAction } from '../../domain/offlineQueue';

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
  const [activeTab, setActiveTab] = useState<'proposals' | 'audit' | 'responsibilities'>('proposals');

  // Interactive BAC Test States (§2, §7, §8, §10)
  const [testRequested, setTestRequested] = useState<number>(1000);
  const [testDistributed, setTestDistributed] = useState<number>(200);
  const [testReserved, setTestReserved] = useState<number>(300);
  const [testInTransit, setTestInTransit] = useState<number>(200);
  const [unitTestError, setUnitTestError] = useState<string | null>(null);

  // Stock test state
  const [testStock, setTestStock] = useState<ResourceStock>({
    id: 'test-stock-eau',
    hubId: 'hub-1',
    category: 'WATER',
    itemName: 'Eau potable en citernes',
    unit: 'L',
    physical: 100,
    reserved: 80,
    available: 20, // 100 - 80
    unusable: 0,
    lastMovedAt: new Date().toISOString()
  });
  const [stockTestMessage, setStockTestMessage] = useState<string | null>(null);

  // Offline queue state
  const [offlineActions, setOfflineActions] = useState<OfflineAction[]>(globalOfflineQueue.getAllActions());

  const getProposalIcon = (type: BACProposal['type']) => {
    switch (type) {
      case 'AUTO_MATCH': return <HeartHandshake className="w-4 h-4 text-teal-600" />;
      case 'DISPATCH_CONVOY': return <Truck className="w-4 h-4 text-sky-600" />;
      case 'DEDUPLICATION_MERGE': return <Layers className="w-4 h-4 text-purple-600" />;
      case 'HUB_REROUTE': return <AlertTriangle className="w-4 h-4 text-amber-600" />;
      case 'VERIFY_NEED_URGENT': return <AlertCircle className="w-4 h-4 text-red-600" />;
    }
  };

  // Test Unit Incompatibility (§2.2)
  const runUnitTestIncompatible = () => {
    try {
      assertUnitsCompatible('L', 'kg', 'Test fusion hétérogène');
      setUnitTestError(null);
    } catch (err: any) {
      setUnitTestError(err.message);
    }
  };

  // Test Over-allocation (§2.3)
  const runStockAllocationTest = (quantity: number, idempotencyKey: string) => {
    const res = allocateStockSafely(testStock, quantity, 'L', 'need-test-01', idempotencyKey);
    if (!res.success) {
      setStockTestMessage(`❌ REJET : ${res.error}`);
    } else if (res.alreadyProcessed) {
      setStockTestMessage(`ℹ️ IDEMPOTENCE VALIDÉE (§8) : Clé '${idempotencyKey}' déjà traitée. Rejeu sans altération du stock physique ou réservé.`);
    } else if (res.updatedStock) {
      setTestStock(res.updatedStock);
      setStockTestMessage(`✅ SUCCÈS : ${quantity} L alloués. Nouveau stock : Physique=${res.updatedStock.physical} L, Réservé=${res.updatedStock.reserved} L, Disponible=${res.updatedStock.available} L.`);
    }
  };

  // Simuler Offline Action (§2.9)
  const handleEnqueueOfflineAction = () => {
    const act = globalOfflineQueue.enqueue('ALLOCATE_STOCK', {
      needId: 'need-test-water',
      quantity: 50,
      unit: 'L',
      timestamp: new Date().toISOString()
    });
    setOfflineActions(globalOfflineQueue.getAllActions());
  };

  const handleSyncOffline = () => {
    globalOfflineQueue.syncAll();
    setOfflineActions(globalOfflineQueue.getAllActions());
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-teal-800 bg-teal-50 px-2 py-0.5 rounded-full border border-teal-200">
              Conformité Stricte BAC (@apps/solidarity)
            </span>
            <span className="text-xs text-slate-400">· §2, §7, §8, §10</span>
          </div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight mt-1 flex items-center gap-2">
            <Cpu className="w-5 h-5 text-teal-700" />
            <span>Moteur Déterministe, Règles & Garanties de Responsabilités</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Évaluation explicable des priorités, interdiction de sur-allocation, matching bénévole en 2 étapes, et registre Merkle immuable.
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

      {/* Tabs Switcher: Propositions vs Audit Trail vs Responsabilités BAC */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto custom-scrollbar">
        <button
          onClick={() => setActiveTab('proposals')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'proposals'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-teal-400" />
          <span>Propositions en Attente ({pendingProposals.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('responsibilities')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'responsibilities'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Scale className="w-3.5 h-3.5 text-teal-400" />
          <span>Garanties & Banc d’Essai BAC (§2, §7, §8, §10)</span>
          <span className="w-2 h-2 rounded-full bg-teal-500" />
        </button>

        <button
          onClick={() => setActiveTab('audit')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'audit'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <ShieldCheck className={`w-3.5 h-3.5 ${isChainValid ? 'text-teal-400' : 'text-red-400'}`} />
          <span>Registre Immuable Merkle ({auditBlocks.length} blocs)</span>
        </button>
      </div>

      {/* View 1: Pending Proposals */}
      {activeTab === 'proposals' && (
        <div className="space-y-4">
          {pendingProposals.length === 0 ? (
            <div className="py-16 text-center bg-white rounded-3xl border border-slate-200 p-8">
              <Check className="w-12 h-12 text-teal-600 mx-auto mb-3" />
              <h3 className="text-sm font-bold text-slate-800">Toutes les règles sont à l'équilibre</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                Aucune alerte de saturation, doublon géographique ou matching en suspens pour le moment.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pendingProposals.map(proposal => (
                <div
                  key={proposal.id}
                  className="bg-white rounded-3xl border border-slate-200 p-5 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1.5 font-bold text-slate-700">
                        {getProposalIcon(proposal.type)}
                        <span>{proposal.type.replace(/_/g, ' ')}</span>
                      </span>

                      <span className="text-[11px] font-bold bg-teal-50 text-teal-800 px-2.5 py-0.5 rounded-full border border-teal-200">
                        Confiance : {proposal.score}%
                      </span>
                    </div>

                    <h4 className="text-sm font-extrabold text-slate-900">
                      {proposal.title}
                    </h4>

                    <p className="text-xs text-slate-600 leading-relaxed">
                      {proposal.reason}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-100 gap-2">
                    <span className="text-[10px] text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      Généré à {proposal.createdAt}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onRejectProposal(proposal.id)}
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                        title="Rejeter la proposition"
                      >
                        <X className="w-4 h-4" />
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
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* View 2: Responsabilités BAC (§2, §7, §8, §10) Showcase & Banc d'Essai */}
      {activeTab === 'responsibilities' && (
        <div className="space-y-6">
          {/* Section 1: Invariant de Couverture & Compteurs Stricts (§2.2) */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-teal-800 bg-teal-50 px-2 py-0.5 rounded-full border border-teal-200">
                  Responsabilités §2.2
                </span>
                <h3 className="text-sm font-black text-slate-900 mt-1 flex items-center gap-2">
                  <Scale className="w-4 h-4 text-teal-700" />
                  <span>Besoins Explicables & Règle d'Or de Couverture Réelle</span>
                </h3>
              </div>
              <span className="text-xs font-semibold text-slate-400">
                Formule : Couverture = (distribué / demandé)
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Test interactif 1000L demandés, 200L distribués */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">
                    Banc d'Essai : Test Officiel §2.2
                  </span>
                  <span className="text-[10px] bg-teal-100 text-teal-900 px-2 py-0.5 rounded font-bold">
                    Test imposé
                  </span>
                </div>
                <p className="text-xs text-slate-600">
                  "Exemple test : 1000L demandés, 200L distribués =&gt; 20%, promesse+transit sans effet."
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-xs">
                  <div className="bg-white p-2.5 rounded-xl border border-slate-200">
                    <span className="text-[10px] text-slate-400 block font-bold">Demandé</span>
                    <input
                      type="number"
                      value={testRequested}
                      onChange={e => setTestRequested(Number(e.target.value))}
                      className="w-full font-bold text-slate-900 bg-transparent outline-none text-sm"
                    />
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-slate-200">
                    <span className="text-[10px] text-slate-400 block font-bold">Distribué</span>
                    <input
                      type="number"
                      value={testDistributed}
                      onChange={e => setTestDistributed(Number(e.target.value))}
                      className="w-full font-bold text-teal-700 bg-transparent outline-none text-sm"
                    />
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-slate-200">
                    <span className="text-[10px] text-slate-400 block font-bold">Réservé (Promesse)</span>
                    <input
                      type="number"
                      value={testReserved}
                      onChange={e => setTestReserved(Number(e.target.value))}
                      className="w-full font-semibold text-slate-600 bg-transparent outline-none text-sm"
                    />
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-slate-200">
                    <span className="text-[10px] text-slate-400 block font-bold">En Transit</span>
                    <input
                      type="number"
                      value={testInTransit}
                      onChange={e => setTestInTransit(Number(e.target.value))}
                      className="w-full font-semibold text-slate-600 bg-transparent outline-none text-sm"
                    />
                  </div>
                </div>

                {/* Résultat de calcul strict */}
                <div className="p-3 bg-teal-50 border border-teal-200 rounded-xl flex items-center justify-between text-xs text-teal-900">
                  <span>
                    Couverture affichée : <strong>{calculateCoveragePercent(testRequested, testDistributed)}%</strong> (strictement {testDistributed} / {testRequested} L).
                  </span>
                  <span className="text-[10px] text-teal-700 font-bold bg-white px-2 py-1 rounded-md border border-teal-200">
                    Promesse (+{testReserved}L) & Transit (+{testInTransit}L) sans effet
                  </span>
                </div>
              </div>

              {/* Interdiction d'addition d'unités incompatibles */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                <span className="text-xs font-bold text-slate-800 block">
                  Sécurité Typologique : Rejet des Additions Incompatibles (§2.2)
                </span>
                <p className="text-xs text-slate-600">
                  L'application interdit formellement d'additionner des litres avec des kilogrammes ou des kits hétérogènes.
                </p>

                <div className="flex items-center gap-2">
                  <button
                    onClick={runUnitTestIncompatible}
                    className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs flex items-center gap-2 transition-colors"
                  >
                    <Ban className="w-4 h-4 text-red-400" />
                    <span>Tester addition illégale : 1000 Litres + 50 Kilogrammes</span>
                  </button>
                </div>

                {unitTestError && (
                  <div className="p-3 bg-red-50 border border-red-200 text-red-800 text-xs rounded-xl font-mono leading-relaxed">
                    ⚠️ {unitTestError}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Section 2: Stocks Sûrs, Pas de Sur-Allocation & Idempotence (§2.3, §2.4, §8) */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-teal-800 bg-teal-50 px-2 py-0.5 rounded-full border border-teal-200">
                  Responsabilités §2.3, §2.4, §8
                </span>
                <h3 className="text-sm font-black text-slate-900 mt-1 flex items-center gap-2">
                  <Database className="w-4 h-4 text-teal-700" />
                  <span>Invariant de Stock (available = physical - reserved) & Idempotence</span>
                </h3>
              </div>
              <span className="text-xs font-semibold text-slate-400">
                Aucune sur-allocation permise
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 text-xs">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
                <span className="text-slate-500 font-bold uppercase text-[10px] block">État Actuel Entrepôt</span>
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span>Stock Physique réel :</span>
                    <strong className="text-slate-900">{testStock.physical} L</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Stock Réservé :</span>
                    <strong className="text-amber-700">{testStock.reserved} L</strong>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 pt-1 font-bold">
                    <span>Stock Disponible :</span>
                    <strong className="text-teal-700">{testStock.available} L</strong>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-2 bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                <span className="text-xs font-bold text-slate-800 block">
                  Simulateur de Réservation & Rejeu Idempotent
                </span>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Test 1 : sur-allocation rejetée */}
                  <button
                    onClick={() => runStockAllocationTest(30, `idem-key-fail-${Date.now()}`)}
                    className="px-3 py-2 bg-red-100 hover:bg-red-200 text-red-900 font-bold rounded-xl text-xs transition-colors"
                  >
                    Tenter réservation de 30 L (doit être refusé, dispo: {testStock.available}L)
                  </button>

                  {/* Test 2 : allocation valide */}
                  <button
                    onClick={() => runStockAllocationTest(10, 'idem-key-fixed-uuid-42')}
                    className="px-3 py-2 bg-teal-700 hover:bg-teal-800 text-white font-bold rounded-xl text-xs transition-colors"
                  >
                    Allouer 10 L (clé 'idem-key-fixed-uuid-42')
                  </button>

                  {/* Test 3 : rejeu de la même clé */}
                  <button
                    onClick={() => runStockAllocationTest(10, 'idem-key-fixed-uuid-42')}
                    className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-xs transition-colors"
                  >
                    Rejouer la même clé (test anti-doublon §8)
                  </button>
                </div>

                {stockTestMessage && (
                  <div className="p-3 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 font-mono">
                    {stockTestMessage}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Section 3: Bénévoles Capacité Opérationnelle (§2.6, §7.4) */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-teal-800 bg-teal-50 px-2 py-0.5 rounded-full border border-teal-200">
                  Responsabilités §2.6, §7.4
                </span>
                <h3 className="text-sm font-black text-slate-900 mt-1 flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-teal-700" />
                  <span>Matching Bénévoles en 2 Étapes & Respect de la Vie Privée (Pas de GPS continu)</span>
                </h3>
              </div>
              <span className="text-xs font-semibold text-slate-400">
                Étape 1 Éliminatoire · Étape 2 Optimisation
              </span>
            </div>

            <p className="text-xs text-slate-600">
              Affectation sur mission d'incendie (Texenna, accès dégradé 4x4, fumées intenses) :
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              {INITIAL_VOLUNTEERS.map(vol => {
                const evalResult = matchVolunteerForMission(vol, {
                  crisisType: 'wildfire',
                  difficulty: 'piste_4x4',
                  requiredSkill: 'PREMIERS_SECOURS'
                });

                return (
                  <div
                    key={vol.id}
                    className={`p-3.5 rounded-2xl border ${
                      evalResult.eligible ? 'bg-teal-50/50 border-teal-200' : 'bg-slate-50 border-slate-200'
                    } flex flex-col justify-between space-y-2`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] font-bold text-slate-500">{vol.refOpaque}</span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          evalResult.eligible ? 'bg-teal-100 text-teal-900' : 'bg-red-100 text-red-900'
                        }`}>
                          {evalResult.eligible ? `Éligible (${evalResult.optimizationScore}/100)` : 'Éliminé Étape 1'}
                        </span>
                      </div>
                      <h5 className="font-bold text-slate-900 mt-1">{vol.displayNameMasked}</h5>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        Mobilité : {vol.mobility} · Missions actives : {vol.currentActiveMissionsCount}/{vol.maxMissionsPerWeek}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-200/60 text-[11px]">
                      {evalResult.eligible ? (
                        <div className="text-teal-900 space-y-1">
                          <span className="font-bold block">Optimisation expliquée :</span>
                          <span className="text-[10px] text-teal-700 block">{evalResult.explanation}</span>
                        </div>
                      ) : (
                        <div className="text-red-800 space-y-1">
                          <span className="font-bold block">Motif d'exclusion (§2.6) :</span>
                          <span className="text-[10px] text-red-600 block">{evalResult.eliminationReasons.join(' · ')}</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600 flex items-center gap-2">
              <Lock className="w-4 h-4 text-teal-700 shrink-0" />
              <span>
                <strong>Garantie §2.6 & §7.4 :</strong> L'application proscrit tout tracking GPS continu. Seuls des pointages d'étapes (check-ins discrets sur checkpoints validés) sont enregistrés pour la sécurité de l'équipe.
              </span>
            </div>
          </div>

          {/* Section 4: File d'Attente Hors-Ligne (§2.9) */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-teal-800 bg-teal-50 px-2 py-0.5 rounded-full border border-teal-200">
                  Responsabilités §2.9
                </span>
                <h3 className="text-sm font-black text-slate-900 mt-1 flex items-center gap-2">
                  <WifiOff className="w-4 h-4 text-teal-700" />
                  <span>File d'Actions Offline-First (localSeq monotone, UUID stable, replay idempotent)</span>
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleEnqueueOfflineAction}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl text-xs transition-colors"
                >
                  + Enregistrer action locale
                </button>
                <button
                  onClick={handleSyncOffline}
                  className="px-3 py-1.5 bg-teal-700 hover:bg-teal-800 text-white font-bold rounded-xl text-xs transition-colors"
                >
                  Réconcilier & Rejouer vers BAC
                </button>
              </div>
            </div>

            <div className="space-y-2 max-h-56 overflow-y-auto custom-scrollbar">
              {offlineActions.length === 0 ? (
                <div className="p-4 text-center text-xs text-slate-400 bg-slate-50 rounded-2xl">
                  Aucune action en attente dans la file locale.
                </div>
              ) : (
                offlineActions.map(act => (
                  <div
                    key={act.id}
                    className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono flex items-center justify-between"
                  >
                    <div>
                      <span className="font-bold text-slate-800">Seq #{act.localSeq}</span> · 
                      <span className="text-teal-700 ml-1">{act.type}</span> · 
                      <span className="text-[10px] text-slate-400 ml-2">UUID: {act.id.slice(0, 18)}...</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      act.status === 'SYNCED' ? 'bg-teal-100 text-teal-900' : 'bg-amber-100 text-amber-900'
                    }`}>
                      {act.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* View 3: Merkle Audit Trail */}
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
