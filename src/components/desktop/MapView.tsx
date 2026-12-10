import React, { useState } from 'react';
import { 
  Compass, 
  Navigation, 
  MapPin, 
  Flame, 
  Warehouse, 
  SlidersHorizontal, 
  ArrowRight, 
  CheckCircle2, 
  Layers,
  HeartHandshake,
  ShieldAlert
} from 'lucide-react';
import { NeedItem, Hub, Mission, AppLanguage, NeedCategory } from '../../types/crisis';
import { calculateHaversineDistance, formatDistance } from '../../utils/haversine';
import { JijelMap } from '../JijelMap';

interface MapViewProps {
  needs: NeedItem[];
  hubs: Hub[];
  missions: Mission[];
  language: AppLanguage;
  onSelectNeed: (need: NeedItem) => void;
  onOpenPledgeModal: (need: NeedItem) => void;
}

export const MapView: React.FC<MapViewProps> = ({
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
  const [maxDistance, setMaxDistance] = useState<number>(40);
  const [selectedHubBase, setSelectedHubBase] = useState<Hub>(hubs[0] || {
    id: 'hub-taher',
    name: 'Hub 1 Taher',
    lat: 36.7725,
    lng: 5.8941
  } as Hub);

  // Compute live Haversine distance relative to active base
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
    <div className={`space-y-6 max-w-7xl mx-auto ${isArabic ? 'font-arabic text-right' : ''}`}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Compass className="w-5 h-5 text-teal-700" />
            <span>{isArabic ? 'الخريطة والمطابقة الجغرافية' : 'Carte & Matching Géospatial (Wilaya de Jijel)'}</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Clustering géolocalisé des points de détresse, des entrepôts de secours et des routes de convoi avec calcul Haversine.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="font-semibold text-slate-600 bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-2xs">
            {needsWithDistance.length} besoins ciblés dans le rayon
          </span>
        </div>
      </div>

      {/* 2-Column Split: Map on Left (65%), Matching Console on Right (35%) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Map Column */}
        <div className="xl:col-span-8 bg-slate-900 rounded-3xl overflow-hidden border border-slate-800 shadow-lg flex flex-col h-[360px] sm:h-[460px] xl:h-[560px]">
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

        {/* Matching & Filters Console Column */}
        <div className="xl:col-span-4 bg-white rounded-3xl border border-slate-200 shadow-2xs p-4 sm:p-5 flex flex-col min-h-[420px] max-h-[560px] xl:h-[560px]">
          {/* Filters Bar */}
          <div className="space-y-3 pb-4 border-b border-slate-100 shrink-0">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <SlidersHorizontal className="w-4 h-4 text-teal-700" />
                <span>Paramètres du Matching Géospatial</span>
              </h3>
            </div>

            {/* Base Hub Selector */}
            <div>
              <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                Base logistique de départ :
              </label>
              <select
                value={selectedHubBase.id}
                onChange={e => {
                  const found = hubs.find(h => h.id === e.target.value);
                  if (found) setSelectedHubBase(found);
                }}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                {hubs.map(h => (
                  <option key={h.id} value={h.id}>
                    {h.name} {h.isSaturated ? '(Saturé)' : ''}
                  </option>
                ))}
              </select>
            </div>

            {/* Distance Slider */}
            <div>
              <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600 mb-1">
                <span>Rayon d'action (Haversine) :</span>
                <span className="text-teal-700 font-mono font-bold">{maxDistance} km</span>
              </div>
              <input
                type="range"
                min="5"
                max="65"
                value={maxDistance}
                onChange={e => setMaxDistance(Number(e.target.value))}
                className="w-full accent-teal-600 h-1.5 bg-slate-100 rounded-lg cursor-pointer"
              />
            </div>

            {/* Category Segmented Buttons */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar text-[10px]">
              <button
                onClick={() => setSelectedCategory('all')}
                className={`px-2.5 py-1 rounded-lg font-semibold whitespace-nowrap transition-colors ${
                  selectedCategory === 'all' ? 'bg-teal-700 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Tous
              </button>
              <button
                onClick={() => setSelectedCategory('medical')}
                className={`px-2.5 py-1 rounded-lg font-semibold whitespace-nowrap transition-colors ${
                  selectedCategory === 'medical' ? 'bg-red-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Médical
              </button>
              <button
                onClick={() => setSelectedCategory('water')}
                className={`px-2.5 py-1 rounded-lg font-semibold whitespace-nowrap transition-colors ${
                  selectedCategory === 'water' ? 'bg-sky-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Eau
              </button>
              <button
                onClick={() => setSelectedCategory('livestock')}
                className={`px-2.5 py-1 rounded-lg font-semibold whitespace-nowrap transition-colors ${
                  selectedCategory === 'livestock' ? 'bg-amber-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Fourrage
              </button>
            </div>
          </div>

          {/* Nearest Needs Match List */}
          <div className="flex-1 overflow-y-auto space-y-2.5 pt-3 custom-scrollbar">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center justify-between">
              <span>Besoins ordonnés par proximité</span>
              <span>{needsWithDistance.length} cibles</span>
            </div>

            {needsWithDistance.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-xs">
                Aucun besoin répertorié dans ce rayon de {maxDistance} km.
              </div>
            ) : (
              needsWithDistance.map(need => (
                <div
                  key={need.id}
                  className="p-3 bg-slate-50 hover:bg-slate-100/90 rounded-2xl border border-slate-200/90 transition-all space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${need.priority === 'critical' ? 'bg-red-600' : 'bg-orange-500'}`} />
                        <h4 className="text-xs font-bold text-slate-900 truncate">
                          {isArabic ? need.titleAr : need.title}
                        </h4>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {need.location} ({need.commune})
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="font-mono text-xs font-bold text-teal-700 block">
                        {formatDistance(need.distanceKm)}
                      </span>
                      {need.isEnclaved && (
                        <span className="text-[9px] font-bold text-amber-800 bg-amber-100 px-1 rounded">
                          4x4
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] pt-1.5 border-t border-slate-200/60">
                    <span className="font-semibold text-slate-700">{need.quantityNeeded}</span>
                    <button
                      onClick={() => onOpenPledgeModal(need)}
                      className="px-3 py-1 bg-teal-700 hover:bg-teal-800 text-white font-bold rounded-lg text-[10px] flex items-center gap-1 shadow-2xs transition-colors"
                    >
                      <HeartHandshake className="w-3 h-3" />
                      <span>Matcher un don</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
