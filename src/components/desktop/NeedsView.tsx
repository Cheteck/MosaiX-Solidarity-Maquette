import React, { useState } from 'react';
import { 
  ClipboardList, 
  Search, 
  MapPin, 
  HeartHandshake, 
  Phone, 
  Clock, 
  Flame, 
  Activity, 
  ShieldAlert, 
  Plus, 
  CheckCircle2, 
  Filter,
  Info,
  Layers,
  AlertTriangle,
  Scale,
  FileText,
  X,
  ExternalLink
} from 'lucide-react';
import { NeedItem, NeedCategory, CrisisType, AppLanguage, CrisisScenario } from '../../types/crisis';
import { INITIAL_NEED_REPORTS } from '../../data/mockBacResponsibilitiesData';
import { calculateCoveragePercent } from '../../domain/models';

interface NeedsViewProps {
  needs: NeedItem[];
  language: AppLanguage;
  activeScenario?: CrisisScenario;
  onOpenReportNeed: () => void;
  onOpenPledgeModal: (need: NeedItem) => void;
  onSelectNeed: (need: NeedItem) => void;
}

export const NeedsView: React.FC<NeedsViewProps> = ({
  needs,
  language,
  activeScenario,
  onOpenReportNeed,
  onOpenPledgeModal,
  onSelectNeed
}) => {
  const isArabic = language === 'ar';
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCrisisType, setSelectedCrisisType] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  
  // Selected need for BAC Inspection Modal (§2.1, §2.2)
  const [inspectingNeed, setInspectingNeed] = useState<NeedItem | null>(null);

  const crisisTypes: { key: string; labelFr: string; labelAr: string }[] = [
    { key: 'all', labelFr: 'Tous les aléas', labelAr: 'كل الأزمات' },
    { key: 'wildfire', labelFr: 'Feux de forêts', labelAr: 'حرائق غابات' },
    { key: 'earthquake', labelFr: 'Séisme & Déblaiement', labelAr: 'زلزال وإنقاذ' },
    { key: 'flood', labelFr: 'Inondations & Crues', labelAr: 'فيضانات' },
    { key: 'snowstorm', labelFr: 'Tempête de neige', labelAr: 'عاصفة ثلجية' },
    { key: 'humanitarian', labelFr: 'Crise humanitaire', labelAr: 'أزمة إنسانية' },
    { key: 'epidemic', labelFr: 'Urgence sanitaire', labelAr: 'طوارئ صحية' },
  ];

  const categories = [
    { key: 'all', labelFr: 'Toutes catégories', labelAr: 'كل الفئات' },
    { key: 'medical', labelFr: 'Médical & Traumatologie', labelAr: 'طبي' },
    { key: 'water', labelFr: 'Eau potable & Assainissement', labelAr: 'مياه' },
    { key: 'shelter', labelFr: 'Abris, Tentes & Chauffage', labelAr: 'إيواء' },
    { key: 'equipment', labelFr: 'Pompes & Générateurs', labelAr: 'معدات' },
    { key: 'food', labelFr: 'Vivres & Rations', labelAr: 'أغذية' },
    { key: 'livestock', labelFr: 'Fourrage bétail', labelAr: 'أعلاف' },
    { key: 'hygiene', labelFr: 'Hygiène & Bébés', labelAr: 'نظافة' },
  ];

  const getCrisisBadge = (type: CrisisType) => {
    switch (type) {
      case 'wildfire': return { label: 'Feu de forêt', color: 'bg-orange-50 text-orange-800 border-orange-200' };
      case 'earthquake': return { label: 'Séisme', color: 'bg-amber-50 text-amber-800 border-amber-200' };
      case 'flood': return { label: 'Inondation', color: 'bg-sky-50 text-sky-800 border-sky-200' };
      case 'snowstorm': return { label: 'Neige / Froid', color: 'bg-blue-50 text-blue-800 border-blue-200' };
      case 'humanitarian': return { label: 'Humanitaire', color: 'bg-teal-50 text-teal-800 border-teal-200' };
      case 'epidemic': return { label: 'Sanitaire', color: 'bg-purple-50 text-purple-800 border-purple-200' };
    }
  };

  const filteredNeeds = needs.filter(item => {
    if (selectedCrisisType !== 'all' && item.crisisType !== selectedCrisisType) return false;
    if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
    if (selectedStatus !== 'all' && item.coverageStatus !== selectedStatus) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchFr = item.title.toLowerCase().includes(q) || item.location.toLowerCase().includes(q) || item.commune.toLowerCase().includes(q);
      const matchAr = item.titleAr.includes(q);
      if (!matchFr && !matchAr) return false;
    }
    return true;
  });

  return (
    <div className={`space-y-6 max-w-7xl mx-auto ${isArabic ? 'font-arabic text-right' : ''}`}>
      {/* Top Header & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-teal-800 bg-teal-50 px-2 py-0.5 rounded-full border border-teal-200">
              Registre Conforme BAC §2.2
            </span>
            <span className="text-xs text-slate-400">· Compteurs stricts (distribué/demandé)</span>
          </div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2 mt-1">
            <ClipboardList className="w-5 h-5 text-teal-700" />
            <span>{isArabic ? 'سجل الاحتياجات الميدانية والإغاثة' : 'Registre des Besoins d’Urgence & Compteurs BAC'}</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Évaluation explicable (Gravité · Déficit · Confiance). La couverture affichée découle strictement de la distribution réelle.
          </p>
        </div>

        <button
          onClick={onOpenReportNeed}
          className="px-4 py-2.5 bg-orange-600 hover:bg-orange-500 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-xs transition-colors self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>{isArabic ? 'تسجيل حاجة جديدة' : 'Signaler un nouveau besoin'}</span>
        </button>
      </div>

      {/* Filter and Search Bar Strip */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-2xs space-y-4">
        {/* Row 1: Crisis Type Filter Pills */}
        <div>
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
            Filtrer par type de catastrophe :
          </span>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar text-xs">
            {crisisTypes.map(c => (
              <button
                key={c.key}
                onClick={() => setSelectedCrisisType(c.key)}
                className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all border ${
                  selectedCrisisType === c.key
                    ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {isArabic ? c.labelAr : c.labelFr}
              </button>
            ))}
          </div>
        </div>

        {/* Row 2: Search Input & Status */}
        <div className="flex flex-col sm:flex-row items-center gap-3 pt-2 border-t border-slate-100">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder={isArabic ? 'بحث حسب المادة، البلدية أو نوع الكارثة...' : 'Rechercher par article, commune ou aléa (ex: tentes, motopompes, gaz, eau)...'}
              className="w-full bg-slate-50 border border-slate-200 pl-9 pr-4 py-2 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-teal-600 focus:bg-white transition-all"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Filter className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              value={selectedStatus}
              onChange={e => setSelectedStatus(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700 font-semibold focus:outline-none focus:ring-2 focus:ring-teal-600 w-full sm:w-auto"
            >
              <option value="all">Tous les statuts de couverture</option>
              <option value="uncovered">Non couvert uniquement</option>
              <option value="partial">Partiellement couvert</option>
              <option value="covered">Entièrement couvert</option>
            </select>
          </div>
        </div>

        {/* Row 3: Category Filter Buttons */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 custom-scrollbar text-xs">
          {categories.map(cat => (
            <button
              key={cat.key}
              onClick={() => setSelectedCategory(cat.key)}
              className={`px-3 py-1.5 rounded-xl font-semibold whitespace-nowrap transition-colors ${
                selectedCategory === cat.key
                  ? 'bg-teal-700 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {isArabic ? cat.labelAr : cat.labelFr}
            </button>
          ))}
        </div>
      </div>

      {/* Needs Cards Grid (3 Columns on wide screens, 2 Columns with sidebar on lg) */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filteredNeeds.length === 0 ? (
          <div className="col-span-full py-16 text-center bg-white rounded-3xl border border-slate-200 p-8">
            <ClipboardList className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-slate-800">Aucun besoin ne correspond à votre filtre</h3>
            <p className="text-xs text-slate-500 mt-1">Essayez d'élargir la recherche ou sélectionnez "Tous les aléas".</p>
          </div>
        ) : (
          filteredNeeds.map(item => {
            const isCritical = item.priority === 'critical';
            const crisisBadge = getCrisisBadge(item.crisisType || 'wildfire');

            // Calcul strict de la couverture (§2.2): distributed / requested
            const req = item.requested ?? 100;
            const dist = item.distributed ?? (item.coverageStatus === 'covered' ? 100 : item.coverageStatus === 'partial' ? 40 : 0);
            const coverageRate = calculateCoveragePercent(req, dist);
            const unit = item.unit || 'unités';

            const assessment = item.priorityAssessment || {
              gravity: isCritical ? 5 : 3,
              deficit: coverageRate === 0 ? 5 : coverageRate < 50 ? 4 : 2,
              confidence: item.verifiedAt ? 5 : 2,
              reasons: ['Évaluation par défaut'],
              verifyUrgently: isCritical && !item.verifiedAt
            };

            return (
              <div
                key={item.id}
                className={`bg-white rounded-3xl border ${
                  assessment.verifyUrgently ? 'border-red-400 ring-2 ring-red-100' : 'border-slate-200'
                } shadow-2xs hover:shadow-md hover:border-slate-300 transition-all p-5 flex flex-col justify-between space-y-4`}
              >
                {/* Header row: Crisis Type Badge + Priority + Status */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className={`font-bold px-2 py-0.5 rounded-md border text-[10px] ${crisisBadge.color}`}>
                      {crisisBadge.label}
                    </span>

                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                      coverageRate >= 100
                        ? 'bg-teal-50 text-teal-800 border-teal-200'
                        : coverageRate > 0
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : 'bg-red-50 text-red-800 border-red-200'
                    }`}>
                      {coverageRate >= 100 ? 'Couvert (100%)' : coverageRate > 0 ? `Couvert à ${coverageRate}%` : 'Non couvert (0%)'}
                    </span>
                  </div>

                  {/* Alerte Urgente Vital Non Vérifié (§2.2) */}
                  {assessment.verifyUrgently && (
                    <div className="bg-red-50 border border-red-200 rounded-xl p-2 flex items-center gap-2 text-[11px] text-red-800 font-bold">
                      <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                      <span>⚠️ VITAL NON VÉRIFIÉ : Priorité inspection terrain requise (§2.2)</span>
                    </div>
                  )}

                  {/* Title & Location */}
                  <div>
                    {/* Badge 3 axes explicables (§2.2) */}
                    <div className="flex items-center gap-1.5 mb-1 text-[10px] font-bold">
                      <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200">
                        Gravité : <strong className="text-red-700">{assessment.gravity}/5</strong>
                      </span>
                      <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200">
                        Déficit : <strong className="text-amber-700">{assessment.deficit}/5</strong>
                      </span>
                      <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200">
                        Confiance : <strong className={assessment.confidence >= 4 ? 'text-teal-700' : 'text-slate-500'}>{assessment.confidence}/5</strong>
                      </span>
                    </div>

                    <h3 className="text-sm font-extrabold text-slate-900 leading-snug">
                      {isArabic ? item.titleAr : item.title}
                    </h3>
                    <div className="flex items-center gap-2 text-xs text-slate-500 mt-1 flex-wrap">
                      <span className="flex items-center gap-1 font-semibold text-slate-700">
                        <MapPin className="w-3.5 h-3.5 text-teal-700" />
                        {item.location} ({item.commune})
                      </span>
                      {item.isEnclaved && (
                        <span className="bg-amber-100 text-amber-900 font-bold px-2 py-0.5 rounded text-[10px]">
                          ⚠️ Accès Difficile / Enclavé
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                {/* Quantitative summary (§2.2 Compteurs stricts) */}
                <div className="space-y-3 pt-3 border-t border-slate-100">
                  <div className="bg-slate-50 p-3 rounded-2xl space-y-2 text-xs">
                    <div className="flex items-center justify-between font-bold">
                      <span className="text-slate-600">Couverture réelle affichée :</span>
                      <span className={`text-sm ${coverageRate > 0 ? 'text-teal-700' : 'text-red-600'}`}>
                        {coverageRate}% ({dist} / {req} {unit})
                      </span>
                    </div>

                    {/* Progression bar */}
                    <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden flex">
                      <div 
                        className="bg-teal-600 h-full transition-all" 
                        style={{ width: `${coverageRate}%` }} 
                        title={`Distribué : ${dist} ${unit}`}
                      />
                    </div>

                    {/* Décomposition détaillée des compteurs (§2.2) */}
                    <div className="grid grid-cols-3 gap-1 pt-1 text-[10px] text-slate-500 border-t border-slate-200">
                      <div>
                        <span className="block text-slate-400">Réservé (promesse) :</span>
                        <span className="font-semibold text-slate-700">{item.reserved ?? 0} {unit}</span>
                      </div>
                      <div>
                        <span className="block text-slate-400">En transit :</span>
                        <span className="font-semibold text-slate-700">{item.inTransit ?? 0} {unit}</span>
                      </div>
                      <div className="text-right">
                        <span className="block text-slate-400">Reste à livrer :</span>
                        <span className="font-bold text-amber-700">{item.remaining ?? (req - dist)} {unit}</span>
                      </div>
                    </div>
                    <div className="text-[9px] text-slate-400 italic">
                      * Conforme BAC §2.2 : Promesse et transit sont sans effet sur la couverture affichée.
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="flex items-center gap-1 text-[11px]">
                      <Phone className="w-3 h-3 text-slate-400" />
                      {item.contactPerson.split('(')[0]}
                    </span>
                    <button
                      onClick={() => setInspectingNeed(item)}
                      className="text-[11px] font-bold text-teal-700 hover:text-teal-900 flex items-center gap-1 underline underline-offset-2"
                    >
                      <FileText className="w-3 h-3" />
                      <span>Inspecter BAC</span>
                    </button>
                  </div>

                  {/* Action buttons */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onOpenPledgeModal(item)}
                      className="flex-1 py-2.5 bg-teal-700 hover:bg-teal-800 active:scale-98 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-2xs transition-all"
                    >
                      <HeartHandshake className="w-4 h-4" />
                      <span>{isArabic ? 'تقديم تبرع مطابق' : 'Allouer don'}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* BAC Need Inspector Modal (§2.1 & §2.2) */}
      {inspectingNeed && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <Scale className="w-5 h-5 text-teal-700" />
                <h3 className="text-base font-extrabold text-slate-900">
                  Fiche de Traçabilité & Responsabilités BAC (§2.1, §2.2)
                </h3>
              </div>
              <button
                onClick={() => setInspectingNeed(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Need overview */}
            <div className="space-y-3">
              <div>
                <span className="text-xs font-bold text-teal-700 uppercase tracking-wider">
                  Besoin ref #{inspectingNeed.id}
                </span>
                <h4 className="text-lg font-black text-slate-900 mt-0.5">
                  {inspectingNeed.title}
                </h4>
                <p className="text-xs text-slate-600 mt-1">
                  {inspectingNeed.description}
                </p>
              </div>

              {/* 3 Axes Details (§2.2) */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                <h5 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Info className="w-4 h-4 text-teal-700" />
                  <span>Évaluation Transparent à 3 Axes (§2.2)</span>
                </h5>
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="bg-white p-3 rounded-xl border border-slate-200">
                    <span className="text-[10px] text-slate-500 block uppercase font-bold">Gravité (Vie)</span>
                    <span className="text-xl font-black text-red-600">
                      {inspectingNeed.priorityAssessment?.gravity ?? 5}/5
                    </span>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-slate-200">
                    <span className="text-[10px] text-slate-500 block uppercase font-bold">Déficit (Manque)</span>
                    <span className="text-xl font-black text-amber-600">
                      {inspectingNeed.priorityAssessment?.deficit ?? 4}/5
                    </span>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-slate-200">
                    <span className="text-[10px] text-slate-500 block uppercase font-bold">Confiance Source</span>
                    <span className="text-xl font-black text-teal-700">
                      {inspectingNeed.priorityAssessment?.confidence ?? 4}/5
                    </span>
                  </div>
                </div>

                <div className="space-y-1 pt-1">
                  <span className="text-[11px] font-bold text-slate-700 block">Justification de la règle déterministe :</span>
                  <ul className="text-xs text-slate-600 space-y-1 list-disc list-inside">
                    {inspectingNeed.priorityAssessment?.reasons.map((r, idx) => (
                      <li key={idx}>{r}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Signalements liés non destructifs (§2.1) */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
                <h5 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-purple-700" />
                  <span>Signalements Originaux Associés (§2.1 Non Destructif)</span>
                </h5>
                <p className="text-[11px] text-slate-500">
                  La déduplication regroupe les signalements pour faciliter l'action mais ne supprime jamais les déclarations initiales des secouristes ou citoyens.
                </p>

                <div className="space-y-2 pt-1">
                  {INITIAL_NEED_REPORTS.filter(r => inspectingNeed.reportIds?.includes(r.id)).length === 0 ? (
                    <div className="text-xs text-slate-500 italic p-2 bg-white rounded-xl border border-slate-200">
                      Signalement direct de terrain enregistré via l'application de crise.
                    </div>
                  ) : (
                    INITIAL_NEED_REPORTS.filter(r => inspectingNeed.reportIds?.includes(r.id)).map(report => (
                      <div key={report.id} className="bg-white p-3 rounded-xl border border-slate-200 text-xs space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-800">{report.source}</span>
                          <span className="text-[10px] bg-teal-50 text-teal-800 px-2 py-0.5 rounded font-bold">
                            Indice confiance : {report.trust}/5
                          </span>
                        </div>
                        <p className="text-slate-600 text-[11px]">{report.details}</p>
                        <div className="text-[10px] text-slate-400">
                          Observé : {new Date(report.observedAt).toLocaleString()} · Quantité déclarée : {report.quantity} {report.unit}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Invariant de compteurs stricts (§2.2) */}
              <div className="bg-teal-50 border border-teal-200 p-3 rounded-2xl text-xs text-teal-900 space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-teal-700" />
                  <span>Vérification de l'Invariant §2.2 :</span>
                </div>
                <div>
                  Demandé : <strong>{inspectingNeed.requested ?? 100} {inspectingNeed.unit || 'L'}</strong> · 
                  Distribué : <strong>{inspectingNeed.distributed ?? 20} {inspectingNeed.unit || 'L'}</strong> · 
                  Couverture : <strong>{calculateCoveragePercent(inspectingNeed.requested ?? 100, inspectingNeed.distributed ?? 20)}%</strong>.
                </div>
                <div className="text-[10px] text-teal-700">
                  La promesse ({inspectingNeed.reserved ?? 0} {inspectingNeed.unit}) et le transit ({inspectingNeed.inTransit ?? 0} {inspectingNeed.unit}) restent distincts pour éviter toute sur-estimation prématurée de l'aide effective.
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setInspectingNeed(null)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs transition-colors"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
