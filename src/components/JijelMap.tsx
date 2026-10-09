import React, { useState } from 'react';
import { NeedItem, Hub, Mission } from '../types/crisis';
import { calculateHaversineDistance } from '../utils/haversine';
import { Flame, Warehouse, Truck, AlertTriangle, Layers, Navigation } from 'lucide-react';

interface JijelMapProps {
  needs: NeedItem[];
  hubs: Hub[];
  missions: Mission[];
  selectedNeedId?: string | null;
  onSelectNeed?: (need: NeedItem) => void;
  onSelectHub?: (hub: Hub) => void;
  onSelectMission?: (mission: Mission) => void;
  interactive?: boolean;
  compact?: boolean;
  selectedCategory?: string;
  maxDistanceKm?: number;
  referencePoint?: { lat: number; lng: number; name: string };
}

export const JijelMap: React.FC<JijelMapProps> = ({
  needs,
  hubs,
  missions,
  selectedNeedId,
  onSelectNeed,
  onSelectHub,
  onSelectMission,
  interactive = true,
  compact = false,
  selectedCategory = 'all',
  maxDistanceKm = 50,
  referencePoint = { lat: 36.7725, lng: 5.8941, name: 'Hub 1 Taher' } // default Taher reference
}) => {
  const [activePopup, setActivePopup] = useState<{
    type: 'need' | 'hub' | 'mission';
    data: any;
  } | null>(null);

  // Map projection coordinates for Wilaya of Jijel:
  // Lng: 5.40 (West, Ziama) to 6.35 (East, El Milia border) -> width 1000
  // Lat: 36.60 (South, Babors / Texenna mountains) to 36.86 (North, Med Coast) -> height 600
  const minLng = 5.40;
  const maxLng = 6.35;
  const minLat = 36.62;
  const maxLat = 36.86;

  const projectToSvg = (lat: number, lng: number) => {
    const x = ((lng - minLng) / (maxLng - minLng)) * 1000;
    // Latitude is inverted in SVG Y coordinates (higher lat = more north = smaller y)
    const y = ((maxLat - lat) / (maxLat - minLat)) * 600;
    return { x: Math.max(20, Math.min(980, x)), y: Math.max(20, Math.min(580, y)) };
  };

  const filteredNeeds = needs.filter(n => {
    if (selectedCategory !== 'all' && n.category !== selectedCategory) return false;
    if (referencePoint) {
      const dist = calculateHaversineDistance(referencePoint.lat, referencePoint.lng, n.lat, n.lng);
      if (dist > maxDistanceKm) return false;
    }
    return true;
  });

  return (
    <div className={`relative w-full overflow-hidden bg-slate-900 select-none ${compact ? 'h-44 rounded-xl' : 'h-full min-h-[360px] rounded-2xl'}`}>
      {/* SVG Map Canvas */}
      <svg
        viewBox="0 0 1000 600"
        className="w-full h-full object-cover"
        style={{ filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.3))' }}
      >
        <defs>
          <linearGradient id="seaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0f172a" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
          <linearGradient id="landGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
          <radialGradient id="fireGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(249, 115, 22, 0.45)" />
            <stop offset="100%" stopColor="rgba(249, 115, 22, 0)" />
          </radialGradient>
        </defs>

        {/* Sea Area (North) */}
        <rect x="0" y="0" width="1000" height="230" fill="url(#seaGradient)" />
        <text x="500" y="60" fill="#475569" fontSize="16" letterSpacing="4" textAnchor="middle" fontWeight="600">
          MER MÉDITERRANÉE (البحر الأبيض المتوسط)
        </text>

        {/* Coastline & Land Polygon (Wilaya Jijel Relief Shape) */}
        <path
          d="M 0,230 
             Q 80,240 140,210 
             Q 220,180 320,195 
             Q 400,210 460,170 
             Q 520,140 600,165 
             Q 700,200 800,190 
             Q 900,170 1000,185 
             L 1000,600 L 0,600 Z"
          fill="#172033"
          stroke="#334155"
          strokeWidth="2"
        />

        {/* Topographic Relief Lines / Mountain Massifs (Guerrouche, Babors, Texenna) */}
        <path
          d="M 100,420 Q 250,340 400,430 T 700,400 T 950,450"
          fill="none"
          stroke="#1e293b"
          strokeWidth="3"
          strokeDasharray="4,4"
        />
        <path
          d="M 180,490 Q 340,410 520,480 T 850,460"
          fill="none"
          stroke="#1e293b"
          strokeWidth="2"
          strokeDasharray="3,3"
        />

        {/* Major Roads (RN43 Coastline & RN77 Interior) */}
        {/* RN43: Ziama -> Jijel -> Taher -> El Milia */}
        <path
          d="M 80,235 Q 220,205 440,200 Q 600,195 780,240 L 960,330"
          fill="none"
          stroke="#475569"
          strokeWidth="2"
          strokeDasharray="6,3"
        />
        {/* RN77: Jijel -> Texenna -> Djemila/Mila */}
        <path
          d="M 440,200 Q 430,290 410,410 L 400,560"
          fill="none"
          stroke="#475569"
          strokeWidth="2"
        />

        {/* Active Wildfire Front Danger Areas (Smoke/Fire zones) */}
        <ellipse cx="430" cy="380" rx="90" ry="60" fill="url(#fireGlow)" />
        <ellipse cx="610" cy="340" rx="75" ry="45" fill="url(#fireGlow)" />

        {/* Place Labels (Wilaya Communes) */}
        <text x="80" y="260" fill="#94a3b8" fontSize="12" fontWeight="600">Ziama Mansouriah</text>
        <text x="240" y="240" fill="#94a3b8" fontSize="12" fontWeight="600">El Aouana</text>
        <text x="440" y="185" fill="#e2e8f0" fontSize="14" fontWeight="700">Jijel (Chef-lieu)</text>
        <text x="610" y="215" fill="#94a3b8" fontSize="12" fontWeight="600">Taher (Hub Central)</text>
        <text x="730" y="240" fill="#94a3b8" fontSize="11" fontWeight="500">Chekfa</text>
        <text x="910" y="320" fill="#94a3b8" fontSize="12" fontWeight="600">El Milia</text>
        <text x="410" y="365" fill="#fca5a5" fontSize="13" fontWeight="700">Texenna (Massif Actif)</text>
        <text x="360" y="490" fill="#64748b" fontSize="11">Beni Foughal</text>

        {/* Mission / Convoy Route Polyline (Alpha-7: Taher to Texenna) */}
        {missions.filter(m => m.status === 'in_route').map(mission => {
          const startPt = projectToSvg(36.7725, 5.8941); // Taher
          const endPt = projectToSvg(mission.lat, mission.lng);
          return (
            <g key={mission.id}>
              <line
                x1={startPt.x}
                y1={startPt.y}
                x2={endPt.x}
                y2={endPt.y}
                stroke="#38bdf8"
                strokeWidth="2.5"
                strokeDasharray="6,4"
              />
              {/* Mid-route convoy vehicle */}
              <circle
                cx={(startPt.x + endPt.x) / 2}
                cy={(startPt.y + endPt.y) / 2}
                r="7"
                fill="#0284c7"
                stroke="#ffffff"
                strokeWidth="1.5"
                className="cursor-pointer"
                onClick={() => {
                  if (interactive && onSelectMission) onSelectMission(mission);
                  setActivePopup({ type: 'mission', data: mission });
                }}
              />
            </g>
          );
        })}

        {/* Hubs Markers (Emerald Green) */}
        {hubs.map(hub => {
          const pt = projectToSvg(hub.lat, hub.lng);
          return (
            <g
              key={hub.id}
              className="cursor-pointer transition-transform hover:scale-125"
              onClick={() => {
                if (interactive && onSelectHub) onSelectHub(hub);
                setActivePopup({ type: 'hub', data: hub });
              }}
            >
              {hub.isSaturated && (
                <circle cx={pt.x} cy={pt.y} r="16" fill="rgba(249, 115, 22, 0.25)" />
              )}
              <circle
                cx={pt.x}
                cy={pt.y}
                r="10"
                fill="#0D9488"
                stroke="#ffffff"
                strokeWidth="2"
              />
              <circle cx={pt.x} cy={pt.y} r="3" fill="#ffffff" />
            </g>
          );
        })}

        {/* Needs Markers (Orange / Red Flame) */}
        {filteredNeeds.map(need => {
          const pt = projectToSvg(need.lat, need.lng);
          const isSelected = selectedNeedId === need.id;
          const isCritical = need.priority === 'critical';
          const markerColor = isCritical ? '#ef4444' : need.priority === 'high' ? '#F97316' : '#eab308';

          return (
            <g
              key={need.id}
              className="cursor-pointer transition-transform hover:scale-125"
              onClick={() => {
                if (interactive && onSelectNeed) onSelectNeed(need);
                setActivePopup({ type: 'need', data: need });
              }}
            >
              {/* Pulsing ring for critical needs */}
              {isCritical && (
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r="18"
                  fill="none"
                  stroke={markerColor}
                  strokeWidth="1.5"
                  opacity="0.6"
                >
                  <animate attributeName="r" values="10;22;10" dur="2s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.8;0.1;0.8" dur="2s" repeatCount="indefinite" />
                </circle>
              )}

              {isSelected && (
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r="16"
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="2.5"
                />
              )}

              <circle
                cx={pt.x}
                cy={pt.y}
                r={need.isEnclaved ? 9 : 8}
                fill={markerColor}
                stroke="#ffffff"
                strokeWidth="2"
              />
              {need.isEnclaved && (
                <circle cx={pt.x} cy={pt.y} r="2.5" fill="#ffffff" />
              )}
            </g>
          );
        })}
      </svg>

      {/* Floating Legend Bar */}
      <div className="absolute top-2 left-2 right-2 flex items-center justify-between pointer-events-none">
        <div className="flex items-center gap-1.5 bg-slate-900/85 backdrop-blur-md px-2.5 py-1 rounded-lg border border-slate-700/60 text-[10px] text-slate-200 pointer-events-auto shadow-md">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-red-500"></span>
            Besoins ({filteredNeeds.length})
          </span>
          <span className="text-slate-500">·</span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-teal-500"></span>
            Hubs ({hubs.length})
          </span>
          <span className="text-slate-500">·</span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-sky-400"></span>
            Convois ({missions.length})
          </span>
        </div>

        {!compact && (
          <div className="bg-slate-900/85 backdrop-blur-md px-2 py-1 rounded-lg border border-slate-700/60 text-[10px] text-slate-300 pointer-events-auto flex items-center gap-1">
            <Navigation className="w-3 h-3 text-sky-400" />
            <span>Base: {referencePoint.name.split(':')[0]}</span>
          </div>
        )}
      </div>

      {/* Interactive Detail Popup Sheet when a pin is selected */}
      {activePopup && !compact && (
        <div className="absolute bottom-2 left-2 right-2 bg-slate-900/95 backdrop-blur-md p-3 rounded-xl border border-slate-700 text-white shadow-xl flex items-start justify-between gap-2 text-xs animate-in fade-in duration-150">
          <div className="min-w-0 flex-1">
            {activePopup.type === 'need' && (
              <div>
                <div className="flex items-center gap-1.5 font-semibold text-slate-100 truncate">
                  <span className={`w-2 h-2 rounded-full ${activePopup.data.priority === 'critical' ? 'bg-red-500' : 'bg-orange-500'}`} />
                  {activePopup.data.title}
                </div>
                <div className="text-[11px] text-slate-300 mt-0.5 flex items-center gap-2">
                  <span>{activePopup.data.location} ({activePopup.data.commune})</span>
                  <span>·</span>
                  <span className="text-teal-300 font-medium">{activePopup.data.quantityNeeded}</span>
                  {activePopup.data.isEnclaved && (
                    <span className="text-amber-400 font-semibold">⚠️ 4x4 requis</span>
                  )}
                </div>
              </div>
            )}

            {activePopup.type === 'hub' && (
              <div>
                <div className="flex items-center gap-1.5 font-semibold text-teal-400">
                  <Warehouse className="w-3.5 h-3.5" />
                  {activePopup.data.name}
                </div>
                <div className="text-[11px] text-slate-300 mt-0.5">
                  Remplissage: <span className="font-bold">{activePopup.data.capacityPercent}%</span>
                  {activePopup.data.isSaturated && ' (⚠️ Alerte Saturation - rediriger les flux)'}
                  {' · '}Tél: {activePopup.data.phone}
                </div>
              </div>
            )}

            {activePopup.type === 'mission' && (
              <div>
                <div className="flex items-center gap-1.5 font-semibold text-sky-400">
                  <Truck className="w-3.5 h-3.5" />
                  Mission {activePopup.data.code} : {activePopup.data.title}
                </div>
                <div className="text-[11px] text-slate-300 mt-0.5">
                  Destination: {activePopup.data.destination} · ETA: {activePopup.data.eta} · {activePopup.data.vehicleType}
                </div>
              </div>
            )}
          </div>

          <button
            onClick={() => setActivePopup(null)}
            className="text-slate-400 hover:text-white p-1"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
};
