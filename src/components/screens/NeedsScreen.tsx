import React, { useState } from 'react';
import { 
  ClipboardList, 
  Search, 
  AlertCircle, 
  MapPin, 
  HeartHandshake, 
  Phone, 
  Clock, 
  ShieldAlert,
  Flame,
  CheckCircle2,
  Navigation
} from 'lucide-react';
import { NeedItem, NeedCategory, AppLanguage } from '../../types/crisis';

interface NeedsScreenProps {
  needs: NeedItem[];
  language: AppLanguage;
  onOpenPledgeModal: (need: NeedItem) => void;
  onSelectNeed: (need: NeedItem) => void;
}

export const NeedsScreen: React.FC<NeedsScreenProps> = ({
  needs,
  language,
  onOpenPledgeModal,
  onSelectNeed
}) => {
  const isArabic = language === 'ar';
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');

  const categories: { key: string; labelFr: string; labelAr: string }[] = [
    { key: 'all', labelFr: 'Tous', labelAr: 'الكل' },
    { key: 'medical', labelFr: 'Médical & Brûlures', labelAr: 'طبي وحروق' },
    { key: 'water', labelFr: 'Eau potable', labelAr: 'مياه شرب' },
    { key: 'food', labelFr: 'Vivres & Alim.', labelAr: 'أغذية' },
    { key: 'shelter', labelFr: 'Abris & Tentes', labelAr: 'إيواء وخيم' },
    { key: 'livestock', labelFr: 'Fourrage bétail', labelAr: 'أعلاف ماشية' },
    { key: 'hygiene', labelFr: 'Hygiène & Bébés', labelAr: 'نظافة ورضع' },
  ];

  const filteredNeeds = needs.filter(item => {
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
    <div className={`flex flex-col h-full bg-neutral-100 ${isArabic ? 'font-arabic text-right' : ''}`}>
      {/* Search & Filter Header */}
      <div className="p-3 bg-white border-b border-slate-200/80 space-y-2 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <ClipboardList className="w-4 h-4 text-teal-700" />
            <h2 className="text-xs font-bold text-slate-900">
              {isArabic ? 'سجل الاحتياجات الميدانية' : 'Besoins Déclarés sur le Terrain'}
            </h2>
          </div>
          <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
            {filteredNeeds.length} enregistrés
          </span>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder={isArabic ? 'بحث حسب الدوار، المادة أو البلدية...' : 'Rechercher (ex: Texenna, eau, brûlures)...'}
            className="w-full bg-slate-50 border border-slate-200 pl-8 pr-3 py-1.5 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-teal-600 focus:bg-white"
          />
        </div>

        {/* Categories Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar text-[10px]">
          {categories.map(cat => (
            <button
              key={cat.key}
              onClick={() => setSelectedCategory(cat.key)}
              className={`px-2.5 py-1 rounded-lg whitespace-nowrap transition-colors ${
                selectedCategory === cat.key
                  ? 'bg-teal-700 text-white font-bold shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {isArabic ? cat.labelAr : cat.labelFr}
            </button>
          ))}
        </div>
      </div>

      {/* Needs Cards Feed */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5 custom-scrollbar">
        {filteredNeeds.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-xs">
            Aucun besoin trouvé avec ces critères de recherche.
          </div>
        ) : (
          filteredNeeds.map(item => {
            const isCritical = item.priority === 'critical';
            const isPartial = item.coverageStatus === 'partial';
            const isCovered = item.coverageStatus === 'covered';

            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-2xs hover:border-slate-300 transition-all p-3 space-y-2"
              >
                {/* Header row: Priority + Status */}
                <div className="flex items-center justify-between text-[10px]">
                  <div className="flex items-center gap-1">
                    <span className={`w-2 h-2 rounded-full ${isCritical ? 'bg-red-600' : item.priority === 'high' ? 'bg-orange-500' : 'bg-amber-400'}`} />
                    <span className="font-bold uppercase tracking-wider text-slate-600">
                      {isCritical ? 'Urgence Critique' : item.priority === 'high' ? 'Priorité Haute' : 'Priorité Moyenne'}
                    </span>
                  </div>

                  <span className={`font-semibold px-2 py-0.5 rounded-full ${
                    isCovered
                      ? 'bg-teal-50 text-teal-700 border border-teal-200'
                      : isPartial
                      ? 'bg-amber-50 text-amber-700 border border-amber-200'
                      : 'bg-red-50 text-red-700 border border-red-200'
                  }`}>
                    {isCovered ? 'Couvert (100%)' : isPartial ? 'Partiellement couvert' : 'Non couvert'}
                  </span>
                </div>

                {/* Need Title & Location */}
                <div>
                  <h3 className="text-xs font-bold text-slate-900 leading-snug">
                    {isArabic ? item.titleAr : item.title}
                  </h3>
                  <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-1 flex-wrap">
                    <span className="flex items-center gap-1 font-medium text-slate-700">
                      <MapPin className="w-3 h-3 text-teal-600" />
                      {item.location} ({item.commune})
                    </span>
                    {item.isEnclaved && (
                      <span className="bg-amber-100 text-amber-900 font-bold px-1.5 py-0.5 rounded text-[9px]">
                        ⚠️ Zone enclavée (Piste 4x4)
                      </span>
                    )}
                  </div>
                </div>

                {/* Quantity details */}
                <div className="bg-slate-50 p-2 rounded-xl text-[11px] flex items-center justify-between">
                  <div>
                    <span className="text-slate-400 block text-[9px]">Quantité demandée :</span>
                    <span className="font-bold text-slate-800">{item.quantityNeeded}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-400 block text-[9px]">Acheminé :</span>
                    <span className="font-bold text-teal-700">{item.quantityCovered}</span>
                  </div>
                </div>

                {/* Contact and Pledge CTA */}
                <div className="pt-1 flex items-center justify-between text-[11px]">
                  <div className="text-slate-500 text-[10px] flex items-center gap-1">
                    <Phone className="w-3 h-3 text-slate-400" />
                    <span>{item.contactPerson.split('(')[0]} · {item.phone}</span>
                  </div>

                  <button
                    onClick={() => onOpenPledgeModal(item)}
                    className="px-3 py-1.5 bg-teal-700 hover:bg-teal-800 active:scale-95 text-white font-medium rounded-xl flex items-center gap-1 text-[11px] shadow-xs transition-transform"
                  >
                    <HeartHandshake className="w-3.5 h-3.5" />
                    <span>{isArabic ? 'اقتراح تبرع مطابق' : 'Proposer un don'}</span>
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
