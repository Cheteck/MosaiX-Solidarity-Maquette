import React, { useState } from 'react';
import { 
  Globe, 
  MapPin, 
  Flame, 
  Activity, 
  Waves, 
  Snowflake, 
  HeartHandshake, 
  ShieldAlert, 
  FileText, 
  Download, 
  Copy, 
  Check, 
  RefreshCw,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { CrisisScenario, CrisisType, NeedItem, Hub, Mission, DonationItem } from '../../types/crisis';
import { requestOCHASynthesis } from '../../services/geminiService';

interface NationalOverviewViewProps {
  scenarios: CrisisScenario[];
  activeCrisisIds: string[];
  onToggleCrisisActive: (id: string) => void;
  needs: NeedItem[];
  hubs: Hub[];
  missions: Mission[];
  donations: DonationItem[];
}

export const NationalOverviewView: React.FC<NationalOverviewViewProps> = ({
  scenarios,
  activeCrisisIds,
  onToggleCrisisActive,
  needs,
  hubs,
  missions,
  donations
}) => {
  const [isGeneratingOcha, setIsGeneratingOcha] = useState(false);
  const [ochaReport, setOchaReport] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const getCrisisIcon = (type: CrisisType) => {
    switch (type) {
      case 'wildfire': return <Flame className="w-4 h-4 text-orange-500" />;
      case 'earthquake': return <Activity className="w-4 h-4 text-amber-500" />;
      case 'flood': return <Waves className="w-4 h-4 text-sky-500" />;
      case 'snowstorm': return <Snowflake className="w-4 h-4 text-blue-400" />;
      case 'humanitarian': return <HeartHandshake className="w-4 h-4 text-teal-500" />;
      case 'epidemic': return <ShieldAlert className="w-4 h-4 text-purple-500" />;
    }
  };

  const handleGenerateOchaReport = async () => {
    setIsGeneratingOcha(true);
    const activeScenarios = scenarios.filter(s => activeCrisisIds.includes(s.id));
    const stats = {
      totalNeeds: needs.length,
      coveredPercent: Math.round((needs.filter(n => n.coverageStatus === 'covered').length / Math.max(1, needs.length)) * 100),
      enclavedCount: needs.filter(n => n.isEnclaved).length,
      activeMissions: missions.filter(m => m.status === 'in_route').length,
      totalDonations: donations.length
    };

    const text = await requestOCHASynthesis(activeScenarios[0] || scenarios[0], stats);
    setOchaReport(text);
    setIsGeneratingOcha(false);
  };

  const handleCopyReport = async () => {
    if (ochaReport) {
      try {
        await navigator.clipboard?.writeText(ochaReport);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch {
        // Clipboard permission denied in sandboxed iframe
      }
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-teal-800 bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-200">
              Échelle Nationale · Multi-Wilayas
            </span>
            <span className="text-xs text-slate-400">· {activeCrisisIds.length} crises actives simultanées</span>
          </div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight mt-1 flex items-center gap-2">
            <Globe className="w-5 h-5 text-teal-700" />
            <span>Tableau de Bord National des Opérations d'Urgence</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Supervision consolidée inter-wilayas, solidarité croisée et reporting humanitaire OCHA / HXL.
          </p>
        </div>

        <button
          onClick={handleGenerateOchaReport}
          disabled={isGeneratingOcha}
          className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-xs transition-colors self-start md:self-auto"
        >
          {isGeneratingOcha ? <RefreshCw className="w-4 h-4 animate-spin text-teal-400" /> : <FileText className="w-4 h-4 text-teal-400" />}
          <span>Générer Synthèse OCHA / HXL</span>
        </button>
      </div>

      {/* Multi-Active Crisis Selector Strip */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-2xs space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            Sélection des Théâtres d'Opérations Actifs (Activez plusieurs crises simultanément)
          </h3>
          <span className="text-[11px] text-slate-500 font-medium">
            {activeCrisisIds.length} sélectionné(s) sur {scenarios.length}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {scenarios.map(sc => {
            const isActive = activeCrisisIds.includes(sc.id);
            return (
              <div
                key={sc.id}
                onClick={() => onToggleCrisisActive(sc.id)}
                className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                  isActive
                    ? 'bg-teal-50/60 border-teal-500 shadow-xs ring-1 ring-teal-500/20'
                    : 'bg-slate-50 border-slate-200 hover:bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0 shadow-2xs">
                    {getCrisisIcon(sc.type)}
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-slate-900 truncate">{sc.name}</h4>
                    <p className="text-[10px] text-slate-500 font-medium truncate">{sc.region}</p>
                  </div>
                </div>

                <div className={`w-5 h-5 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                  isActive ? 'bg-teal-700 border-teal-700 text-white' : 'border-slate-300 bg-white'
                }`}>
                  {isActive && <Check className="w-3.5 h-3.5" />}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* National Synthesis Strip (Inter-Wilaya) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-2xs space-y-2">
          <span className="text-xs font-bold text-slate-500 uppercase">Couverture Inter-Wilayas</span>
          <div className="text-3xl font-black text-slate-900 tabular-nums">
            {needs.filter(n => n.coverageStatus === 'covered').length} / {needs.length}
            <span className="text-sm font-normal text-slate-400 ml-1.5">besoins couverts</span>
          </div>
          <p className="text-xs text-teal-700 font-semibold">
            Solidarité inter-régionale active (Constantine, Béjaïa, Sétif vers Jijel & Mila).
          </p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-2xs space-y-2">
          <span className="text-xs font-bold text-slate-500 uppercase">Flotte de Convois Déployée</span>
          <div className="text-3xl font-black text-slate-900 tabular-nums">
            {missions.length}
            <span className="text-sm font-normal text-slate-400 ml-1.5">missions totales</span>
          </div>
          <p className="text-xs text-sky-700 font-semibold">
            {missions.filter(m => m.status === 'in_route').length} convois tout-terrain 4x4 en mouvement.
          </p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-2xs space-y-2">
          <span className="text-xs font-bold text-slate-500 uppercase">Capacité Globale des Hubs</span>
          <div className="text-3xl font-black text-slate-900 tabular-nums">
            {hubs.length}
            <span className="text-sm font-normal text-slate-400 ml-1.5">dépôts régionaux</span>
          </div>
          <p className="text-xs text-amber-700 font-semibold">
            Reroutage automatique activé pour le délestage des entrepôts saturés.
          </p>
        </div>
      </div>

      {/* OCHA / HXL Report Modal / Drawer */}
      {ochaReport && (
        <div className="bg-slate-900 text-slate-100 p-6 rounded-3xl border border-slate-800 shadow-xl space-y-4 animate-in fade-in duration-200">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-teal-400" />
              <h3 className="text-sm font-bold text-white">Rapport Officiel de Situation OCHA / HXL</h3>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyReport}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-teal-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copié !' : 'Copier le texte'}</span>
              </button>
              <button
                onClick={() => setOchaReport(null)}
                className="px-3 py-1.5 text-slate-400 hover:text-white rounded-xl text-xs"
              >
                Fermer
              </button>
            </div>
          </div>

          <pre className="text-xs font-mono whitespace-pre-wrap leading-relaxed text-slate-300 max-h-96 overflow-y-auto custom-scrollbar p-2">
            {ochaReport}
          </pre>
        </div>
      )}
    </div>
  );
};
