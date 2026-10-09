import React, { useState } from 'react';
import { 
  Filter, 
  MapPin, 
  Navigation, 
  Flame, 
  Warehouse, 
  SlidersHorizontal,
  Compass,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { NeedItem, Hub, Mission, NeedCategory, AppLanguage } from '../../types/crisis';
import { calculateHaversineDistance, formatDistance } from '../../utils/haversine';
import { JijelMap } from '../JijelMap';

interface MapScreenProps {
  needs: NeedItem[];
  hubs: Hub[];
  missions: Mission[];
  language: AppLanguage;
  onSelectNeed: (need: NeedItem) => void;
  onOpenPledgeModal: (need: NeedItem) => void;
}

export const MapScreen: React.FC<MapScreenProps> = ({
  needs,
  hubs,
  missions,
  language,
  onSelectNeed,
  onOpenPledgeModal
}) => {
  const isArabic = language === 'ar';
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedUrgency, setSelectedUrgency] = useState<string>('all');
  const [maxDistance, setMaxDistance] = useState<number>(35);
  const [selectedHubBase, setSelectedHubBase] = useState<Hub>(hubs[0] || {
    id: 'hub-taher',
    name: 'Hub 1 Taher',
    lat: 36.7725,
    lng: 5.8941
  } as Hub);

  // Compute live Haversine distance for all needs relative to active base
  const needsWithDistance = needs
    .map(need => ({
      ...need,
      distanceKm: calculateHaversineDistance(
        selectedHubBase.lat,
        selectedHubBase.lng,
        need.lat,
        need.lng
      )
    }))
    .filter(need => {
      if (selectedCategory !== 'all' && need.category !== selectedCategory) return false;
      if (selectedUrgency !== 'all' && need.priority !== selectedUrgency) return false;
      if (need.distanceKm > maxDistance) return false;
      return true;
    })
    .sort((a, b) => a.distanceKm - b.distanceKm);

  return (
    <div className={`flex flex-col h-full bg-slate-900 text-white ${isArabic ? 'font-arabic text-right' : ''}`}>
      {/* Top Filter Bar */}
      <div className="p-3 bg-slate-900/95 border-b border-slate-800 space-y-2 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Compass className="w-4 h-4 text-teal-400" />
            <h2 className="text-xs font-bold tracking-tight">
              {isArabic ? 'الخريطة والمطابقة الجغرافية' : 'Carte & Matching Géospatial'}
            </h2>
          </div>
          <span className="text-[10px] text-teal-300 bg-teal-950/80 border border-teal-800 px-2 py-0.5 rounded-full font-mono">
            {needsWithDistance.length} cibles
          </span>
        </div>

        {/* Filters Controls */}
        <div className="grid grid-cols-2 gap-2 text-[10px]">
          <div>
            <label className="text-slate-400 block mb-0.5">Base de référence :</label>
            <select
              value={selectedHubBase.id}
              onChange={e => {
                const found = hubs.find(h => h.id === e.target.value);
                if (found) setSelectedHubBase(found);
              }}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2 py-1 text-slate-200 focus:outline-none"
            >
              {hubs.map(h => (
                <option key={h.id} value={h.id}>{h.name.split(':')[0]}</option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between text-slate-400 mb-0.5">
              <span>Rayon :</span>
              <span className="text-teal-400 font-bold">{maxDistance} km</span>
            </div>
            <input
              type="range"
              min="5"
              max="60"
              value={maxDistance}
              onChange={e => setMaxDistance(Number(e.target.value))}
              className="w-full accent-teal-500 h-1 bg-slate-800 rounded-lg cursor-pointer"
            />
          </div>
        </div>

        {/* Category Horizontal Filter Tags */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar text-[10px]">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-2 py-1 rounded-md whitespace-nowrap transition-colors ${
              selectedCategory === 'all' ? 'bg-teal-700 text-white font-bold' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            Tous ({needs.length})
          </button>
          <button
            onClick={() => setSelectedCategory('medical')}
            className={`px-2 py-1 rounded-md whitespace-nowrap transition-colors ${
              selectedCategory === 'medical' ? 'bg-red-700 text-white font-bold' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            Médical
          </button>
          <button
            onClick={() => setSelectedCategory('water')}
            className={`px-2 py-1 rounded-md whitespace-nowrap transition-colors ${
              selectedCategory === 'water' ? 'bg-sky-700 text-white font-bold' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            Eau potable
          </button>
          <button
            onClick={() => setSelectedCategory('livestock')}
            className={`px-2 py-1 rounded-md whitespace-nowrap transition-colors ${
              selectedCategory === 'livestock' ? 'bg-amber-700 text-white font-bold' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            Fourrage
          </button>
        </div>
      </div>

      {/* Main Map Viewport */}
      <div className="h-56 shrink-0 relative border-b border-slate-800">
        <JijelMap
          needs={needsWithDistance}
          hubs={hubs}
          missions={missions}
          compact={false}
          interactive={true}
          selectedCategory={selectedCategory}
          maxDistanceKm={maxDistance}
          referencePoint={{ lat: selectedHubBase.lat, lng: selectedHubBase.lng, name: selectedHubBase.name }}
          onSelectNeed={onSelectNeed}
        />
      </div>

      {/* Spatial Matching List (Nearest Needs) */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2 bg-slate-950 custom-scrollbar">
        <div className="flex items-center justify-between text-xs text-slate-300 pb-1">
          <span className="font-semibold flex items-center gap-1">
            <Navigation className="w-3.5 h-3.5 text-teal-400" />
            {isArabic ? 'الأقرب مسافة حسب حساب هافرسين' : 'Besoins les plus proches (Haversine)'}
          </span>
          <span className="text-[10px] text-slate-400">Triage par proximité</span>
        </div>

        {needsWithDistance.length === 0 ? (
          <div className="text-center py-6 text-slate-400 text-xs">
            Aucun besoin répertorié dans ce rayon de {maxDistance} km.
          </div>
        ) : (
          needsWithDistance.map(need => (
            <div
              key={need.id}
              className="bg-slate-900 p-2.5 rounded-xl border border-slate-800 hover:border-slate-700 transition-colors space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${need.priority === 'critical' ? 'bg-red-500' : 'bg-orange-500'}`} />
                    <h4 className="text-xs font-semibold text-slate-100 truncate">
                      {isArabic ? need.titleAr : need.title}
                    </h4>
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-1.5 flex-wrap">
                    <span>{need.location} ({need.commune})</span>
                    <span>·</span>
                    <span className="text-teal-400 font-bold tabular-nums">
                      {formatDistance(need.distanceKm)}
                    </span>
                    {need.isEnclaved && (
                      <span className="text-amber-400 font-medium">· Piste 4x4</span>
                    )}
                  </div>
                </div>

                <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase ${
                  need.coverageStatus === 'uncovered'
                    ? 'bg-red-950 text-red-400 border border-red-800'
                    : 'bg-amber-950 text-amber-400 border border-amber-800'
                }`}>
                  {need.coverageStatus === 'uncovered' ? 'Non couvert' : 'Partiel'}
                </span>
              </div>

              <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-800/80">
                <span className="text-slate-300 font-medium">{need.quantityNeeded}</span>
                <button
                  onClick={() => onOpenPledgeModal(need)}
                  className="px-2.5 py-1 bg-teal-600 hover:bg-teal-500 active:scale-95 text-white font-semibold rounded-lg flex items-center gap-1 text-[10px] shadow-sm transition-all"
                >
                  <span>{isArabic ? 'مطابقة وتخصيص' : 'Matcher un don'}</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
