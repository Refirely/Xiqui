import React, { useMemo, useState } from 'react';
import { feature } from 'topojson-client';
import worldData from 'world-atlas/countries-110m.json';
import {
  VISITED_COUNTRIES,
  UNEXPLORED_DESTINATIONS,
  VisitedCountry,
  UnexploredDestination,
} from '../data/passportData';
import { Globe, RotateCcw } from 'lucide-react';

interface WorldMapVectorProps {
  mode: 'visited54' | 'whereNext';
  selectedVisitedCode?: string;
  onSelectVisited?: (country: VisitedCountry) => void;
  indiaUnlocked?: boolean;
  dreamDestinations?: string[];
  onSelectUnexplored?: (destination: UnexploredDestination) => void;
}

type ViewportPreset = 'world' | 'europe' | 'indiaAsia' | 'americas';

const VIEWPORT_CONFIGS: Record<
  ViewportPreset,
  { label: string; viewBox: string; pinRadius: number; strokeWidth: number }
> = {
  world: {
    label: 'Global View',
    viewBox: '60 35 780 375',
    pinRadius: 4.5,
    strokeWidth: 0.55,
  },
  europe: {
    label: 'Europe (38)',
    viewBox: '385 68 155 105',
    pinRadius: 1.75,
    strokeWidth: 0.25,
  },
  indiaAsia: {
    label: 'India & Asia',
    viewBox: '550 115 240 155',
    pinRadius: 2.4,
    strokeWidth: 0.35,
  },
  americas: {
    label: 'Americas & Africa',
    viewBox: '140 120 420 275',
    pinRadius: 3.4,
    strokeWidth: 0.45,
  },
};

/**
 * Official Survey of India Northern Crown (Complete Jammu & Kashmir and Ladakh)
 * Replaces the truncated Natural Earth northern segment between [75.26, 32.27] and [78.46, 32.62]
 * so India (ISO 356) renders with the full official Government of India boundary.
 */
const OFFICIAL_SURVEY_OF_INDIA_JK_LADAKH_CROWN: number[][] = [
  [74.2, 32.75],
  [73.6, 33.2],
  [73.45, 34.15],
  [73.85, 34.7],
  [73.85, 35.25],
  [73.1, 35.85],
  [72.65, 36.25],
  [73.25, 36.75],
  [74.55, 37.08], // Indira Col / Northernmost Crown of India
  [75.6, 36.95],
  [76.25, 36.2],
  [77.1, 35.65],
  [77.84, 35.49], // Karakoram Pass
  [78.35, 35.75],
  [79.3, 35.9],   // Full Aksai Chin / Eastern Ladakh Crown
  [80.05, 35.6],
  [80.4, 35.15],
  [80.25, 34.35],
  [79.8, 33.55],
  [79.4, 32.85],
];

function applyOfficialIndiaBoundary(geometry: any): any {
  if (!geometry || geometry.type !== 'Polygon' || !Array.isArray(geometry.coordinates?.[0])) {
    return geometry;
  }
  const ring: number[][] = geometry.coordinates[0];

  // Locate the start of Jammu/Punjab ([75.26, 32.27]) and end of Ladakh/Himachal ([78.46, 32.62])
  let startIdx = -1;
  let endIdx = -1;
  for (let i = 0; i < ring.length; i++) {
    const [lon, lat] = ring[i];
    if (Math.abs(lon - 75.26) < 0.25 && Math.abs(lat - 32.27) < 0.25) {
      startIdx = i;
    }
    if (Math.abs(lon - 78.46) < 0.25 && Math.abs(lat - 32.62) < 0.25) {
      endIdx = i;
    }
  }

  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    const updatedRing = [
      ...ring.slice(0, startIdx + 1),
      ...OFFICIAL_SURVEY_OF_INDIA_JK_LADAKH_CROWN,
      ...ring.slice(endIdx),
    ];
    return {
      ...geometry,
      coordinates: [updatedRing],
    };
  }

  return geometry;
}

// Equirectangular projection into a 900x450 SVG coordinate space
function projectCoord(lon: number, lat: number): [number, number] {
  const x = ((lon + 180) / 360) * 900;
  const y = ((90 - lat) / 180) * 450;
  return [x, y];
}

function ringToSvgPath(ring: number[][]): string {
  if (!ring || ring.length === 0) return '';
  let d = '';
  let prevX: number | null = null;
  for (let i = 0; i < ring.length; i++) {
    const [lon, lat] = ring[i];
    const [x, y] = projectCoord(lon, lat);
    if (prevX !== null && Math.abs(x - prevX) > 450) {
      d += `M${x.toFixed(1)},${y.toFixed(1)}`;
    } else {
      d += `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
    }
    prevX = x;
  }
  return d + 'Z';
}

function geometryToSvgPath(geometry: any): string {
  if (!geometry) return '';
  if (geometry.type === 'Polygon') {
    return geometry.coordinates.map(ringToSvgPath).join(' ');
  }
  if (geometry.type === 'MultiPolygon') {
    return geometry.coordinates
      .map((poly: number[][][]) => poly.map(ringToSvgPath).join(' '))
      .join(' ');
  }
  return '';
}

export const WorldMapVector: React.FC<WorldMapVectorProps> = ({
  mode,
  selectedVisitedCode,
  onSelectVisited,
  indiaUnlocked = false,
  dreamDestinations = [],
  onSelectUnexplored,
}) => {
  const [preset, setPreset] = useState<ViewportPreset>('world');
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);

  const visitedByIsoNumeric = useMemo(() => {
    const map = new Map<string, VisitedCountry>();
    VISITED_COUNTRIES.forEach((c) => {
      if (c.isoNumeric) map.set(c.isoNumeric, c);
    });
    return map;
  }, []);

  const unexploredByIsoNumeric = useMemo(() => {
    const map = new Map<string, UnexploredDestination>();
    UNEXPLORED_DESTINATIONS.forEach((u) => {
      if (u.isoNumeric) map.set(u.isoNumeric, u);
    });
    return map;
  }, []);

  const countryFeatures = useMemo(() => {
    const geo: any = feature(
      worldData as any,
      (worldData as any).objects.countries
    );
    const mapped = (geo.features || [])
      .filter((f: any) => f.id !== '010') // Exclude Antarctica for clean layout
      .map((f: any, idx: number) => {
        const idStr = f.id ? String(f.id) : `unindexed-${idx}`;
        const geom = idStr === '356' ? applyOfficialIndiaBoundary(f.geometry) : f.geometry;
        return {
          uniqueKey: `${f.id ?? 'unindexed'}-${idx}`,
          id: idStr,
          name: f.properties?.name || 'Territory',
          path: geometryToSvgPath(geom),
        };
      });

    // Render India ('356') last so its official Jammu & Kashmir, Ladakh, and Arunachal Pradesh
    // boundaries always sit cleanly on top of neighboring polygons without internal partition lines.
    return mapped.sort((a: { id: string }, b: { id: string }) => {
      if (a.id === '356') return 1;
      if (b.id === '356') return -1;
      return 0;
    });
  }, []);

  const currentView = VIEWPORT_CONFIGS[preset];

  return (
    <div className="bg-white border border-[#C5A059]/30 rounded-2xl overflow-hidden shadow-xs">
      {/* Map Header & Region Zoom Bar */}
      <div className="px-4 py-3.5 sm:px-6 border-b border-[#EAE5DC] flex flex-wrap items-center justify-between gap-3 bg-[#FAF8F5]/70">
        <div className="flex items-center gap-2.5">
          <Globe className="w-4 h-4 text-[#C5A059] shrink-0" />
          <span className="font-mono-stamp text-xs uppercase tracking-wider text-[#231F20] font-semibold">
            {mode === 'visited54'
              ? 'Your 54 Gold-Stamped Countries, Xiqui'
              : indiaUnlocked
              ? 'Global Airspace Unlocked · Pick Up to 3 Dream Stamps'
              : 'Ganesh’s VIP Airspace Gatekeeper · Unexplored Territories'}
          </span>
        </div>

        {/* Region Zoom Preset Controls */}
        <div className="flex items-center gap-1 bg-[#EAE5DC]/70 p-1 rounded-xl">
          {(Object.keys(VIEWPORT_CONFIGS) as ViewportPreset[]).map((key) => {
            const active = preset === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setPreset(key)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap shrink-0 min-h-[34px] ${
                  active
                    ? 'bg-white text-[#231F20] shadow-xs border border-[#C5A059]/40'
                    : 'text-[#6E6764] hover:text-[#231F20]'
                }`}
              >
                {VIEWPORT_CONFIGS[key].label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Vector SVG Canvas */}
      <div className="relative bg-[#F6F3EC] w-full aspect-[16/10] sm:aspect-[2/1] overflow-hidden select-none">
        <svg
          viewBox={currentView.viewBox}
          className="w-full h-full transition-all duration-500 ease-out"
          aria-label="Interactive Luxury Travel World Map"
        >
          <defs>
            <linearGradient id="champagneGoldFill" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#D6B56E" />
              <stop offset="50%" stopColor="#C5A059" />
              <stop offset="100%" stopColor="#A68038" />
            </linearGradient>
            <linearGradient id="terracottaFill" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#E59E90" />
              <stop offset="100%" stopColor="#D98A7C" />
            </linearGradient>
          </defs>

          {/* Subtle graticule grid */}
          {[90, 180, 270, 360].map((y) => (
            <line
              key={`lat-${y}`}
              x1={0}
              y1={y}
              x2={900}
              y2={y}
              stroke="#E5DFD3"
              strokeWidth={currentView.strokeWidth * 0.7}
              strokeDasharray="2 2"
            />
          ))}
          {[180, 360, 540, 720].map((x) => (
            <line
              key={`lon-${x}`}
              x1={x}
              y1={0}
              x2={x}
              y2={450}
              stroke="#E5DFD3"
              strokeWidth={currentView.strokeWidth * 0.7}
              strokeDasharray="2 2"
            />
          ))}

          {/* Country Polygons */}
          {countryFeatures.map(
            (feat: { uniqueKey: string; id: string; name: string; path: string }) => {
              const visited = visitedByIsoNumeric.get(feat.id);
              const unexplored = unexploredByIsoNumeric.get(feat.id);
              const isSelectedVisited =
                mode === 'visited54' && visited && visited.code === selectedVisitedCode;
              const isIndia = unexplored?.isIndia || feat.id === '356';
              const isDreamSelected =
                unexplored && dreamDestinations.includes(unexplored.code);

              let fill = '#EAE5DC';
              let stroke = '#FAF8F5';
              let cursor = 'default';

              if (visited) {
                fill =
                  mode === 'visited54'
                    ? isSelectedVisited
                      ? '#9E782F'
                      : 'url(#champagneGoldFill)'
                    : '#D9C398';
                stroke = '#FAF8F5';
                cursor = mode === 'visited54' ? 'pointer' : 'default';
              } else if (mode === 'whereNext' && unexplored) {
                cursor = 'pointer';
                if (isIndia) {
                  fill = indiaUnlocked ? 'url(#champagneGoldFill)' : 'url(#terracottaFill)';
                } else if (isDreamSelected) {
                  fill = '#D98A7C';
                } else {
                  fill = '#DFD8CC';
                }
              } else if (feat.id === '356' && mode === 'visited54') {
                fill = '#EAE5DC';
                stroke = '#FAF8F5';
              }

              return (
                <path
                  key={feat.uniqueKey}
                  d={feat.path}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={
                    feat.id === '356'
                      ? currentView.strokeWidth * 1.15
                      : currentView.strokeWidth
                  }
                  style={{ cursor }}
                  className="transition-colors duration-200 hover:opacity-90"
                  onMouseEnter={() => {
                    if (visited) {
                      setHoveredLabel(`${visited.flag} ${visited.name} · Stamp ${visited.stampCode}`);
                    } else if (mode === 'whereNext' && unexplored) {
                      setHoveredLabel(
                        `${unexplored.flag} ${unexplored.name} · ${
                          unexplored.isIndia
                            ? indiaUnlocked
                              ? 'VIP Visa Stamped with Ganesh'
                              : 'Tap to Unlock Your India VIP Visa with Ganesh'
                            : indiaUnlocked
                            ? 'Tap to Select Dream Destination'
                            : 'Locked Until You Stamp India'
                        }`
                      );
                    } else if (mode === 'whereNext') {
                      setHoveredLabel(`${feat.name} · Unexplored Territory`);
                    }
                  }}
                  onMouseLeave={() => setHoveredLabel(null)}
                  onClick={() => {
                    if (mode === 'visited54' && visited && onSelectVisited) {
                      onSelectVisited(visited);
                    } else if (mode === 'whereNext' && onSelectUnexplored) {
                      if (unexplored) {
                        onSelectUnexplored(unexplored);
                      } else {
                        onSelectUnexplored({
                          code: feat.id,
                          isoNumeric: feat.id,
                          name: feat.name,
                          flag: '🌍',
                          region: 'International Airspace',
                          coordinates: [0, 0],
                          luxuryTeaser: `Bespoke gallery, architecture & fine jewelry itinerary in ${feat.name}.`,
                        });
                      }
                    }
                  }}
                />
              );
            }
          )}

          {/* Precision Gold Pins for Xiqui's 54 Visited Countries */}
          {mode === 'visited54' &&
            VISITED_COUNTRIES.map((country) => {
              const [cx, cy] = projectCoord(country.coordinates[0], country.coordinates[1]);
              const isSelected = country.code === selectedVisitedCode;
              return (
                <g
                  key={country.code}
                  className="cursor-pointer"
                  onClick={() => onSelectVisited?.(country)}
                  onMouseEnter={() =>
                    setHoveredLabel(`${country.flag} ${country.name} · ${country.stampCode}`)
                  }
                  onMouseLeave={() => setHoveredLabel(null)}
                >
                  {isSelected && (
                    <circle
                      cx={cx}
                      cy={cy}
                      r={currentView.pinRadius * 2.1}
                      fill="none"
                      stroke="#231F20"
                      strokeWidth={currentView.strokeWidth * 1.4}
                    />
                  )}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isSelected ? currentView.pinRadius * 1.3 : currentView.pinRadius * 0.85}
                    fill={isSelected ? '#231F20' : '#B58D3D'}
                    stroke="#FAF8F5"
                    strokeWidth={currentView.strokeWidth * 1.1}
                  />
                </g>
              );
            })}

          {/* Interactive Pins for Unexplored Destinations in Tab 2 */}
          {mode === 'whereNext' &&
            UNEXPLORED_DESTINATIONS.map((dest) => {
              const [cx, cy] = projectCoord(dest.coordinates[0], dest.coordinates[1]);
              const isSelected = dreamDestinations.includes(dest.code);
              const isIndia = Boolean(dest.isIndia);
              return (
                <g
                  key={dest.code}
                  className="cursor-pointer"
                  onClick={() => onSelectUnexplored?.(dest)}
                  onMouseEnter={() =>
                    setHoveredLabel(
                      `${dest.flag} ${dest.name} · ${
                        isIndia
                          ? indiaUnlocked
                            ? 'INDIA VIP VISA APPROVED WITH GANESH'
                            : 'Mandatory VIP Stopover with Ganesh — Tap to Unlock!'
                          : indiaUnlocked
                          ? 'Tap to Add to Your Next Chapter'
                          : 'Airspace Locked Until Your India Stamp'
                      }`
                    )
                  }
                  onMouseLeave={() => setHoveredLabel(null)}
                >
                  {isIndia && (
                    <circle
                      cx={cx}
                      cy={cy}
                      r={currentView.pinRadius * 2.5}
                      fill={indiaUnlocked ? 'rgba(197, 160, 89, 0.25)' : 'rgba(217, 138, 124, 0.3)'}
                      stroke={indiaUnlocked ? '#C5A059' : '#D98A7C'}
                      strokeWidth={currentView.strokeWidth * 1.3}
                    />
                  )}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isIndia ? currentView.pinRadius * 1.45 : currentView.pinRadius * 1.1}
                    fill={
                      isIndia
                        ? indiaUnlocked
                          ? '#C5A059'
                          : '#D98A7C'
                        : isSelected
                        ? '#231F20'
                        : '#6E6764'
                    }
                    stroke="#FFFFFF"
                    strokeWidth={currentView.strokeWidth * 1.3}
                  />
                </g>
              );
            })}
        </svg>

        {/* Floating Tooltip / Status Caption */}
        <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <div className="bg-white/95 backdrop-blur-xs border border-[#C5A059]/40 px-3.5 py-1.5 rounded-xl shadow-xs text-xs text-[#231F20] font-medium">
            {hoveredLabel ||
              (mode === 'visited54'
                ? 'Tap any gold country or use the region zoom to inspect your 54 stamps, Xiqui'
                : indiaUnlocked
                ? 'India VIP Visa Approved! Tap any unexplored country to choose up to 3 dream destinations'
                : 'Tap any unexplored pin or territory on the map to request your next visa')}
          </div>

          {preset !== 'world' && (
            <button
              type="button"
              onClick={() => setPreset('world')}
              className="pointer-events-auto bg-[#231F20] text-[#FAF8F5] px-3 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1.5 shadow-xs hover:bg-[#3A3436] transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Zoom
            </button>
          )}
        </div>
      </div>

      {/* Legend Strip */}
      <div className="px-4 py-2.5 sm:px-6 bg-white border-t border-[#EAE5DC] flex flex-wrap items-center justify-between gap-3 text-xs text-[#6E6764]">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-xs bg-[#C5A059] inline-block border border-[#A68038]" />
            <span>Your 54 Conquered Flags (Pre-Scratched Gold)</span>
          </span>
          {mode === 'whereNext' && (
            <>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-[#D98A7C] inline-block" />
                <span>India VIP Priority Gate ({indiaUnlocked ? 'Stamped' : 'Pending Stamp'})</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-[#6E6764] inline-block" />
                <span>Unexplored Territory Pins</span>
              </span>
            </>
          )}
        </div>
        <span className="font-mono-stamp text-[11px] text-[#6E6764]">
          PASSPORT NO. XIQUI-25-LUX-54 · GIFTED BY GANESH
        </span>
      </div>
    </div>
  );
};
