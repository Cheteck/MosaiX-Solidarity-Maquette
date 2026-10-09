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
  Waves,
  Snowflake,
  ShieldAlert,
  Plus, 
  CheckCircle2, 
  Filter
} from 'lucide-react';
import { NeedItem, NeedCategory, CrisisType, AppLanguage, CrisisScenario } from '../../types/crisis';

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
          <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-teal-700" />
            <span>{isArabic ? 'سجل الاحتياجات الميدانية والإغاثة' : 'Registre des Besoins d’Urgence Multi-Crises'}</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Recensement vérifié des détresses : séismes, feux, inondations, vagues de froid et crises humanitaires.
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

      {/* Needs Cards Grid (3 Columns) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredNeeds.length === 0 ? (
          <div className="col-span-full py-16 text-center bg-white rounded-3xl border border-slate-200 p-8">
            <ClipboardList className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-slate-800">Aucun besoin ne correspond à votre filtre</h3>
            <p className="text-xs text-slate-500 mt-1">Essayez d'élargir la recherche ou sélectionnez "Tous les aléas".</p>
          </div>
        ) : (
          filteredNeeds.map(item => {
            const isCritical = item.priority === 'critical';
            const isPartial = item.coverageStatus === 'partial';
            const isCovered = item.coverageStatus === 'covered';
            const crisisBadge = getCrisisBadge(item.crisisType || 'wildfire');

            return (
              <div
                key={item.id}
                className="bg-white rounded-3xl border border-slate-200 shadow-2xs hover:shadow-md hover:border-slate-300 transition-all p-5 flex flex-col justify-between space-y-4"
              >
                {/* Header row: Crisis Type Badge + Priority + Status */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className={`font-bold px-2 py-0.5 rounded-md border text-[10px] ${crisisBadge.color}`}>
                      {crisisBadge.label}
                    </span>

                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                      isCovered
                        ? 'bg-teal-50 text-teal-800 border-teal-200'
                        : isPartial
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : 'bg-red-50 text-red-800 border-red-200'
                    }`}>
                      {isCovered ? 'Couvert (100%)' : isPartial ? 'Partiellement couvert' : 'Non couvert'}
                    </span>
                  </div>

                  {/* Title & Location */}
                  <div>
                    <div className="flex items-center gap-1.5 mb-1 text-[10px] font-bold uppercase tracking-wider">
                      <span className={`w-2 h-2 rounded-full ${isCritical ? 'bg-red-600' : item.priority === 'high' ? 'bg-orange-500' : 'bg-amber-500'}`} />
                      <span className={isCritical ? 'text-red-700' : item.priority === 'high' ? 'text-orange-700' : 'text-amber-700'}>
                        {isCritical ? 'Urgence Critique' : item.priority === 'high' ? 'Priorité Haute' : 'Priorité Moyenne'}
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

                {/* Quantitative summary & Contacts */}
                <div className="space-y-3 pt-3 border-t border-slate-100">
                  <div className="bg-slate-50 p-3 rounded-2xl flex items-center justify-between text-xs">
                    <div>
                      <span className="text-[10px] text-slate-400 block font-medium">Quantité demandée :</span>
                      <strong className="text-slate-900">{item.quantityNeeded}</strong>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 block font-medium">Acheminé :</span>
                      <strong className="text-teal-700">{item.quantityCovered}</strong>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      {item.contactPerson.split('(')[0]} · {item.phone}
                    </span>
                    <span className="text-[10px] text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {item.timestamp}
                    </span>
                  </div>

                  {/* Pledge CTA button */}
                  <button
                    onClick={() => onOpenPledgeModal(item)}
                    className="w-full py-2.5 bg-teal-700 hover:bg-teal-800 active:scale-98 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-2xs transition-all"
                  >
                    <HeartHandshake className="w-4 h-4" />
                    <span>{isArabic ? 'تقديم تبرع مطابق' : 'Proposer un don correspondant'}</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
