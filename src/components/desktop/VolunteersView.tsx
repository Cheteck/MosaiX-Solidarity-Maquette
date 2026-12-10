import React, { useState } from 'react';
import { 
  Users, 
  UserCheck, 
  ShieldAlert, 
  Clock, 
  MapPin, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Lock, 
  FileCheck2, 
  Truck, 
  Activity, 
  Compass, 
  Sparkles, 
  Calendar, 
  HeartHandshake, 
  Filter, 
  Search,
  Check,
  ChevronRight,
  Shield,
  FileText
} from 'lucide-react';
import { 
  VolunteerProfile, 
  VolunteerTeam, 
  VolunteerDebrief, 
  MissionCheckIn, 
  VolunteerIncident 
} from '../../domain/models';
import { AppLanguage } from '../../types/crisis';
import { 
  INITIAL_VOLUNTEERS, 
  INITIAL_VOLUNTEER_TEAMS, 
  INITIAL_VOLUNTEER_DEBRIEFS 
} from '../../data/mockBacResponsibilitiesData';
import { matchVolunteerForMission } from '../../domain/rulesEngine';

interface VolunteersViewProps {
  language: AppLanguage;
  onSelectVolunteer?: (vol: any) => void;
}

export const VolunteersView: React.FC<VolunteersViewProps> = ({ language }) => {
  const isArabic = language === 'ar';
  const [volunteers, setVolunteers] = useState(INITIAL_VOLUNTEERS);
  const [teams] = useState(INITIAL_VOLUNTEER_TEAMS);
  const [debriefs] = useState(INITIAL_VOLUNTEER_DEBRIEFS);
  const [activeSubTab, setActiveSubTab] = useState<'profiles' | 'matching' | 'teams' | 'security'>('profiles');
  const [selectedVolunteer, setSelectedVolunteer] = useState<any>(INITIAL_VOLUNTEERS[0]);

  // Matching simulator test mission
  const [testCrisisType, setTestCrisisType] = useState('wildfire');
  const [testDifficulty, setTestDifficulty] = useState('piste_4x4');
  const [testRequiredSkill, setTestRequiredSkill] = useState('PREMIERS_SECOURS');

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterAvailability, setFilterAvailability] = useState('all');

  const filteredVolunteers = volunteers.filter(v => {
    if (filterAvailability !== 'all' && v.availability !== filterAvailability) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return v.displayNameMasked.toLowerCase().includes(q) || v.refOpaque.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className={`space-y-6 max-w-7xl mx-auto ${isArabic ? 'font-arabic text-right' : ''}`}>
      {/* Top Header with Invariant Banner (§1, §2.6, §7.4) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-teal-800 bg-teal-50 px-2 py-0.5 rounded-full border border-teal-200">
              MosaiX Layer 7 · Capacité Opérationnelle
            </span>
            <span className="text-xs text-slate-400">· Citadelle/Spaces Opaque ID · Zéro GPS continu</span>
          </div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight mt-1 flex items-center gap-2">
            <Users className="w-5 h-5 text-teal-700" />
            <span>Gestion de la Capacité Opérationnelle & Bénévoles (§2.6)</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Qui peut intervenir, où, quand, avec quelles compétences vérifiées et sous quelles conditions strictes de sécurité.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="bg-teal-50 text-teal-900 border border-teal-200 px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5">
            <UserCheck className="w-3.5 h-3.5 text-teal-700" />
            <span>{volunteers.filter(v => v.availability === 'AVAILABLE').length} mobilisables confirmés</span>
          </span>
        </div>
      </div>

      {/* Principle Callout Card (§1 & §2.6) */}
      <div className="bg-gradient-to-r from-teal-900 to-slate-900 p-4 rounded-3xl text-white shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-xs">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-xl bg-teal-800/80 flex items-center justify-center shrink-0 text-teal-300">
            <Shield className="w-4 h-4" />
          </div>
          <div>
            <strong className="block text-teal-200 text-[11px] uppercase tracking-wider">
              Principe Central de Responsabilité (§1 & §2.6)
            </strong>
            <p className="text-slate-200 text-xs mt-0.5 leading-relaxed">
              « Un bénévole n'est pas une capacité mobilisable du seul fait de son inscription : seule une disponibilité confirmée, qualifiée et acceptée engage. Les missions dangereuses sont réservées aux personnes habilitées. Aucun tracking GPS continu. »
            </p>
          </div>
        </div>
        <span className="text-[10px] bg-teal-800/60 border border-teal-700 px-2.5 py-1 rounded-lg text-teal-200 whitespace-nowrap self-end md:self-auto font-mono">
          ADR-0016 Invariant
        </span>
      </div>

      {/* Subtabs Switcher */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto custom-scrollbar text-xs">
        <button
          onClick={() => setActiveSubTab('profiles')}
          className={`px-4 py-2 rounded-xl font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
            activeSubTab === 'profiles'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <UserCheck className="w-3.5 h-3.5 text-teal-400" />
          <span>Profils Opérationnels & Roster ({volunteers.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('matching')}
          className={`px-4 py-2 rounded-xl font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
            activeSubTab === 'matching'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-teal-400" />
          <span>Moteur de Matching en 2 Étapes (§2.6)</span>
          <span className="w-2 h-2 rounded-full bg-teal-500" />
        </button>

        <button
          onClick={() => setActiveSubTab('teams')}
          className={`px-4 py-2 rounded-xl font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
            activeSubTab === 'teams'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Users className="w-3.5 h-3.5 text-teal-400" />
          <span>Équipes Constituées ({teams.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('security')}
          className={`px-4 py-2 rounded-xl font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
            activeSubTab === 'security'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Lock className="w-3.5 h-3.5 text-teal-400" />
          <span>Pointages Checkpoints & Débriefings ({debriefs.length})</span>
        </button>
      </div>

      {/* VIEW 1: PROFILES & ROSTER */}
      {activeSubTab === 'profiles' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* Volunteer List Column (5 cols) */}
          <div className="xl:col-span-5 space-y-3">
            {/* Search & Filter */}
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Rechercher par nom masqué ou ID..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full bg-white border border-slate-200 pl-8 pr-3 py-2 rounded-xl text-xs focus:ring-2 focus:ring-teal-600 outline-none"
                />
              </div>
              <select
                value={filterAvailability}
                onChange={e => setFilterAvailability(e.target.value)}
                className="bg-white border border-slate-200 text-slate-700 px-2.5 py-2 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-teal-600 outline-none"
              >
                <option value="all">Tous statuts</option>
                <option value="AVAILABLE">Disponible</option>
                <option value="RESTING">Repos obligatoire</option>
                <option value="DEPLOYED">Déployé</option>
                <option value="UNAVAILABLE">Indisponible</option>
              </select>
            </div>

            <div className="space-y-2.5">
              {filteredVolunteers.map(vol => {
                const isSelected = selectedVolunteer.id === vol.id;
                const isResting = vol.availability === 'RESTING';
                const isAvail = vol.availability === 'AVAILABLE';

                return (
                  <div
                    key={vol.id}
                    onClick={() => setSelectedVolunteer(vol)}
                    className={`p-4 rounded-3xl border cursor-pointer transition-all space-y-2 ${
                      isSelected
                        ? 'bg-white border-teal-600 shadow-md ring-2 ring-teal-600/20'
                        : 'bg-white border-slate-200 shadow-2xs hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono text-[11px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                        {vol.refOpaque}
                      </span>
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                        isAvail 
                          ? 'bg-teal-50 text-teal-800 border border-teal-200' 
                          : isResting 
                          ? 'bg-amber-50 text-amber-800 border border-amber-200' 
                          : 'bg-slate-100 text-slate-600'
                      }`}>
                        {isAvail ? 'Disponible' : isResting ? 'Repos Obligatoire' : vol.availability}
                      </span>
                    </div>

                    <h4 className="text-sm font-extrabold text-slate-900 leading-snug">
                      {vol.displayNameMasked}
                    </h4>

                    <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                      <span>Mobilité : <strong>{vol.mobility}</strong></span>
                      <span className="font-mono">Charge : {vol.currentActiveMissionsCount}/{vol.maxMissionsPerWeek}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Detailed Profile Column (7 cols) */}
          <div className="xl:col-span-7 bg-white p-4 sm:p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div>
                <span className="font-mono text-xs font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded">
                  {selectedVolunteer.refOpaque}
                </span>
                <h3 className="text-base font-black text-slate-900 mt-1">
                  {selectedVolunteer.displayNameMasked}
                </h3>
              </div>
              <div className="text-left sm:text-right text-xs">
                <span className="text-slate-400 block text-[10px]">Dernière confirmation :</span>
                <span className="font-semibold text-slate-700">
                  {new Date(selectedVolunteer.lastConfirmation).toLocaleTimeString()} aujourd’hui
                </span>
              </div>
            </div>

            {/* Invariant: Respect de la Vie Privée (§2.6 & §7.4) */}
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl flex items-center gap-2.5 text-xs text-slate-600">
              <Lock className="w-4 h-4 text-teal-700 shrink-0" />
              <span>
                <strong>Confidentialité (§2.6) :</strong> Aucune copie de pièce d'identité ni coordonnée privée n'est stockée dans Solidarity. L'acteur est référencé par son identifiant opaque Citadelle.
              </span>
            </div>

            {/* Skills: Declared vs Verified (§2.6) */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <FileCheck2 className="w-4 h-4 text-teal-700" />
                <span>Compétences : Déclarées vs Vérifiées (§2.6)</span>
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 space-y-1.5">
                  <span className="font-bold text-teal-900 block text-[11px]">
                    Certifiées & Vérifiées (Protection Civile / CRA) :
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {selectedVolunteer.skillsVerified.length > 0 ? (
                      selectedVolunteer.skillsVerified.map((sk: string) => (
                        <span key={sk} className="bg-teal-100 text-teal-900 text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1">
                          <Check className="w-3 h-3 text-teal-700" />
                          {sk}
                        </span>
                      ))
                    ) : (
                      <span className="text-slate-400 italic text-[11px]">Aucune vérification officielle pour le moment</span>
                    )}
                  </div>
                </div>

                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 space-y-1.5">
                  <span className="font-bold text-slate-700 block text-[11px]">
                    Déclarées par le bénévole :
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {selectedVolunteer.skillsDeclared.map((sk: string) => (
                      <span key={sk} className="bg-slate-200 text-slate-700 text-[10px] font-semibold px-2 py-0.5 rounded-md">
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Operational Restrictions (§2.6 & §7.4) */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <span>Restrictions Opérationnelles (Sans Données de Santé Détaillées)</span>
              </h4>
              <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-2xl text-xs space-y-1.5 text-amber-950">
                {selectedVolunteer.restrictionsOperationnelles.length === 0 ? (
                  <p className="text-slate-600">Aucune restriction opérationnelle signalée. Apte pour toutes missions compatibles avec ses compétences.</p>
                ) : (
                  <div>
                    <span className="font-bold block">Restrictions actives :</span>
                    <ul className="list-disc list-inside space-y-0.5 text-[11px]">
                      {selectedVolunteer.restrictionsOperationnelles.map((r: string) => (
                        <li key={r}>
                          <strong>{r}</strong> (Contre-indication opérationnelle stricte)
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="text-[10px] text-amber-800 italic pt-1">
                  * Conforme §2.6 : La restriction médicale devient une consigne opérationnelle (apte/inapte à tel contexte), sans diagnostic médical privé.
                </div>
              </div>
            </div>

            {/* Workload & Briefing Prerequisite (§2.6) */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-1">
                <span className="text-slate-500 font-bold block text-[11px]">Charge & Repos Physiologique</span>
                <div className="text-sm font-black text-slate-900">
                  {selectedVolunteer.currentActiveMissionsCount} / {selectedVolunteer.maxMissionsPerWeek} missions cette semaine
                </div>
                <p className="text-[10px] text-slate-500">
                  {selectedVolunteer.availability === 'RESTING' ? '⚠️ En période de repos obligatoire active' : 'Rythme opérationnel équilibré'}
                </p>
              </div>

              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-1">
                <span className="text-slate-500 font-bold block text-[11px]">Briefings Aléas Validés</span>
                <div className="flex flex-wrap gap-1 pt-0.5">
                  {selectedVolunteer.briefedCrisisTypes.map((c: string) => (
                    <span key={c} className="bg-slate-200 text-slate-800 text-[10px] font-bold px-2 py-0.5 rounded">
                      {c}
                    </span>
                  ))}
                </div>
                <span className="text-[9px] text-slate-400 block pt-0.5">Pas d'affectation sans briefing spécifique préalable (§2.6)</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: TWO-STAGE MATCHING SIMULATOR */}
      {activeSubTab === 'matching' && (
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-teal-700" />
                <span>Simulateur du Moteur de Matching en 2 Étapes (§2.6)</span>
              </h3>
              <p className="text-xs text-slate-500">
                Étape 1 : Critères éliminatoires stricts · Étape 2 : Optimisation multi-critères expliquée (la distance ne domine jamais).
              </p>
            </div>

            {/* Test Mission Parameters */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <select
                value={testCrisisType}
                onChange={e => setTestCrisisType(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 font-semibold text-slate-800"
              >
                <option value="wildfire">Feu de forêt (Fumées)</option>
                <option value="flood">Inondation (Crues)</option>
                <option value="earthquake">Séisme (Déblaiement)</option>
                <option value="humanitarian">Accueil Déplacés</option>
              </select>

              <select
                value={testDifficulty}
                onChange={e => setTestDifficulty(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 font-semibold text-slate-800"
              >
                <option value="piste_4x4">Piste dégradée 4x4</option>
                <option value="accessible">Route goudronnée</option>
              </select>

              <select
                value={testRequiredSkill}
                onChange={e => setTestRequiredSkill(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 font-semibold text-slate-800"
              >
                <option value="PREMIERS_SECOURS">Requis : Premiers Secours</option>
                <option value="PERMIS_POIDS_LOURD">Requis : Poids Lourd</option>
                <option value="SOINS_URGENCE">Requis : Soins Urgence</option>
                <option value="DISTRIBUTION_VIVRES">Requis : Logistique Vivres</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            {volunteers.map(vol => {
              const evalRes = matchVolunteerForMission(vol, {
                crisisType: testCrisisType,
                difficulty: testDifficulty,
                requiredSkill: testRequiredSkill
              });

              return (
                <div
                  key={vol.id}
                  className={`p-4 rounded-3xl border flex flex-col justify-between space-y-3 ${
                    evalRes.eligible ? 'bg-teal-50/50 border-teal-300' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] text-slate-500 font-bold">{vol.refOpaque}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        evalRes.eligible ? 'bg-teal-100 text-teal-900 border border-teal-200' : 'bg-red-100 text-red-900 border border-red-200'
                      }`}>
                        {evalRes.eligible ? `Éligible (${evalRes.optimizationScore}%)` : 'Éliminé Étape 1'}
                      </span>
                    </div>

                    <h5 className="font-extrabold text-sm text-slate-900">{vol.displayNameMasked}</h5>
                    <p className="text-[11px] text-slate-500">
                      Mobilité : {vol.mobility} · Charge : {vol.currentActiveMissionsCount}/{vol.maxMissionsPerWeek}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-200 text-[11px]">
                    {evalRes.eligible ? (
                      <div className="space-y-1 text-teal-950">
                        <span className="font-bold block">Décomposition du score :</span>
                        <div className="grid grid-cols-3 gap-1 text-[10px] text-center pt-0.5">
                          <div className="bg-white p-1 rounded border border-teal-200">
                            <span className="block text-slate-400">Compét.</span>
                            <strong>{evalRes.scoreDetails.skillMatchScore}%</strong>
                          </div>
                          <div className="bg-white p-1 rounded border border-teal-200">
                            <span className="block text-slate-400">Repos</span>
                            <strong>{evalRes.scoreDetails.fatigueWorkloadScore}%</strong>
                          </div>
                          <div className="bg-white p-1 rounded border border-teal-200">
                            <span className="block text-slate-400">Mobilité</span>
                            <strong>{evalRes.scoreDetails.mobilityFitScore}%</strong>
                          </div>
                        </div>
                        <span className="text-[9px] text-teal-700 block italic pt-1">
                          * Distance non dominante (§2.6).
                        </span>
                      </div>
                    ) : (
                      <div className="space-y-1 text-red-900">
                        <span className="font-bold block">Motif d'élimination (§2.6) :</span>
                        <span className="text-[10px] text-red-700 block leading-tight">
                          {evalRes.eliminationReasons.join(' · ')}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* VIEW 3: TEAMS */}
      {activeSubTab === 'teams' && (
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                <Users className="w-4 h-4 text-teal-700" />
                <span>Équipes Constituées (`VolunteerTeam`)</span>
              </h3>
              <p className="text-xs text-slate-500">
                Structures opérationnelles réutilisables. Invariant : l'appartenance à une équipe ne vaut jamais disponibilité permanente (§2.6).
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {teams.map(t => (
              <div key={t.id} className="p-5 rounded-3xl border border-slate-200 bg-slate-50 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-extrabold text-slate-900">{t.name}</h4>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    t.isAvailable ? 'bg-teal-100 text-teal-900' : 'bg-amber-100 text-amber-900'
                  }`}>
                    {t.isAvailable ? 'Disponible sur confirmation' : 'En pause / Reconstitution'}
                  </span>
                </div>

                <p className="text-slate-600 text-xs">{t.capacitySummary}</p>

                <div className="space-y-1 pt-1 border-t border-slate-200 text-[11px]">
                  <span className="font-bold text-slate-700 block">Membres affectés :</span>
                  {t.members.map((m, idx) => (
                    <div key={idx} className="flex items-center justify-between text-slate-600 bg-white p-1.5 rounded-lg border border-slate-200">
                      <span className="font-mono">{m.volunteerRefOpaque}</span>
                      <span>{m.role}</span>
                    </div>
                  ))}
                </div>

                <div className="text-[10px] text-slate-400 italic">
                  Véhicule assigné : {t.vehicleInfo || 'Non spécifié'} · Reconfirmation obligatoire par membre avant chaque départ de mission.
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VIEW 4: SECURITY & CHECKINS */}
      {activeSubTab === 'security' && (
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                <Lock className="w-4 h-4 text-teal-700" />
                <span>Sécurité, Pointages Discrets & Débriefings de Mission (§2.6)</span>
              </h3>
              <p className="text-xs text-slate-500">
                Pointages sur étapes de mission (`MissionCheckIn`) sans surveillance continue et restitution du matériel (`VolunteerDebrief`).
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {debriefs.map(deb => (
              <div key={deb.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-teal-600" />
                    <span className="font-bold text-slate-900">Débriefing Mission #{deb.missionId}</span>
                  </div>
                  <span className="font-mono text-[10px] text-slate-500">{deb.completedAt}</span>
                </div>

                <p className="text-slate-700">{deb.observations}</p>

                <div className="flex items-center gap-4 text-[11px] text-slate-500 pt-1 border-t border-slate-200">
                  <span>Matériel restitué : <strong>{deb.equipmentReturned ? 'Oui (100%)' : 'Non'}</strong></span>
                  <span>·</span>
                  <span>État physique : <strong>{deb.physicalStatus}</strong></span>
                  <span>·</span>
                  <span>Temps d'engagement : <strong>{deb.hoursContributed} heures</strong></span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
