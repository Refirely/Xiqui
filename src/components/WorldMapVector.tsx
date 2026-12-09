import React, { useMemo, useState } from 'react';
import { feature } from 'topojson-client';
import worldData from 'world-atlas/countries-110m.json';
import {
  VISITED_COUNTRIES,
  UNEXPLORED_DESTINATIONS,
  VisitedCountry,
  UnexploredDestination,
} from '../data/passportData';
import { Globe, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';

interface WorldMapVectorProps {
  mode: 'visited54' | 'whereNext';
  /** In visited54 mode: whether Xiqui has scratched/tapped her first country yet */
  hasScratchedFirstCountry?: boolean;
  selectedVisitedCode?: string;
  onSelectVisited?: (country: VisitedCountry) => void;
  indiaUnlocked?: boolean;
  dreamDestinations?: string[];
  onSelectUnexplored?: (destination: UnexploredDestination) => void;
}

type ViewportPreset = 'world' | 'europe' | 'indiaAsia' | 'americas';

const VIEWPORT_CONFIGS: Record<
  ViewportPreset,
  { label: string; box: [number, number, number, number]; pinRadius: number; strokeWidth: number }
> = {
  world: {
    label: 'Global View',
    box: [60, 35, 780, 375],
    pinRadius: 4.5,
    strokeWidth: 0.55,
  },
  europe: {
    label: 'Europe (38)',
    box: [385, 68, 155, 105],
    pinRadius: 1.75,
    strokeWidth: 0.25,
  },
  indiaAsia: {
    label: 'Asia & East',
    box: [540, 110, 250, 165],
    pinRadius: 2.4,
    strokeWidth: 0.35,
  },
  americas: {
    label: 'Americas & Africa',
    box: [140, 120, 420, 275],
    pinRadius: 3.4,
    strokeWidth: 0.45,
  },
};

/**
 * Official Survey of India Northern Crown (Complete Jammu & Kashmir and Ladakh)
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
  [74.55, 37.08],
  [75.6, 36.95],
  [76.25, 36.2],
  [77.1, 35.65],
  [77.84, 35.49],
  [78.35, 35.75],
  [79.3, 35.9],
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
  hasScratchedFirstCountry = true,
  selectedVisitedCode,
  onSelectVisited,
  indiaUnlocked = false,
  dreamDestinations = [],
  onSelectUnexplored,
}) => {
  const [preset, setPreset] = useState<ViewportPreset>('world');
  const [zoomScale, setZoomScale] = useState<number>(1);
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
      .filter((f: any) => f.id !== '010')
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

    return mapped.sort((a: { id: string }, b: { id: string }) => {
      if (a.id === '356') return 1;
      if (b.id === '356') return -1;
      return 0;
    });
  }, []);

  const currentView = VIEWPORT_CONFIGS[preset];

  // Compute dynamic viewBox based on zoomScale (1 = default, up to 2.8x zoom in)
  const computedViewBox = useMemo(() => {
    const [bx, by, bw, bh] = currentView.box;
    const nw = bw / zoomScale;
    const nh = bh / zoomScale;
    const nx = bx + (bw - nw) / 2;
    const ny = by + (bh - nh) / 2;
    return `${nx.toFixed(1)} ${ny.toFixed(1)} ${nw.toFixed(1)} ${nh.toFixed(1)}`;
  }, [currentView, zoomScale]);

  const handleZoomIn = () => setZoomScale((z) => Math.min(2.8, Number((z * 1.3).toFixed(2))));
  const handleZoomOut = () => setZoomScale((z) => Math.max(1, Number((z / 1.3).toFixed(2))));
  const handleSelectPreset = (key: ViewportPreset) => {
    setPreset(key);
    setZoomScale(1);
  };

  return (
    <div className="bg-white border border-[#C5A059]/30 rounded-2xl overflow-hidden shadow-xs">
      {/* Map Header & Region / Zoom Controls */}
      <div className="px-4 py-3.5 sm:px-6 border-b border-[#EAE5DC] flex flex-wrap items-center justify-between gap-3 bg-[#FAF8F5]/70">
        <div className="flex items-center gap-2.5">
          <Globe className="w-4 h-4 text-[#C5A059] shrink-0" />
          <span className="font-mono-stamp text-xs uppercase tracking-wider text-[#231F20] font-semibold">
            {mode === 'visited54'
              ? hasScratchedFirstCountry
                ? 'Your 54 Gold-Stamped Countries, Xiqui'
                : 'Scratch Your First Country on the Map to Reveal All 54 Stamps!'
              : indiaUnlocked
              ? 'Global Airspace Unlocked · Pick Up to 5 Dream Stamps'
              : 'Ganesh’s VIP Airspace Gatekeeper · Unexplored Territories'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Zoom In / Zoom Out Buttons */}
          <div className="flex items-center gap-1 bg-white border border-[#EAE5DC] p-1 rounded-xl">
            <button
              type="button"
              onClick={handleZoomIn}
              className="px-2.5 py-1 rounded-lg text-xs font-medium text-[#231F20] hover:bg-[#FAF3E3] transition-colors flex items-center gap-1 min-h-[32px] cursor-pointer"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5 text-[#9A7432]" />
              <span>Zoom In</span>
            </button>
            <button
              type="button"
              onClick={handleZoomOut}
              disabled={zoomScale <= 1}
              className="px-2.5 py-1 rounded-lg text-xs font-medium text-[#231F20] disabled:opacity-40 hover:bg-[#FAF3E3] transition-colors flex items-center gap-1 min-h-[32px] cursor-pointer"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5 text-[#9A7432]" />
              <span>Zoom Out</span>
            </button>
          </div>

          {/* Region Zoom Preset Controls */}
          <div className="flex items-center gap-1 bg-[#EAE5DC]/70 p-1 rounded-xl">
            {(Object.keys(VIEWPORT_CONFIGS) as ViewportPreset[]).map((key) => {
              const active = preset === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleSelectPreset(key)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap shrink-0 min-h-[32px] cursor-pointer ${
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
      </div>

      {/* Vector SVG Canvas */}
      <div className="relative bg-[#F6F3EC] w-full aspect-[16/10] sm:aspect-[2/1] overflow-hidden select-none">
        <svg
          viewBox={computedViewBox}
          className="w-full h-full transition-all duration-300 ease-out"
          aria-label="Interactive Luxury Travel World Map"
        >
          <defs>
            <linearGradient id="champagneGoldFill" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#D6B56E" />
              <stop offset="50%" stopColor="#C5A059" />
              <stop offset="100%" stopColor="#A68038" />
            </linearGradient>
            <linearGradient id="unscratchedFoilFill" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#D9D0C1" />
              <stop offset="50%" stopColor="#C8BCA8" />
              <stop offset="100%" stopColor="#B8AA93" />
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
              const isIndia = Boolean(unexplored?.isIndia || feat.id === '356');
              const isDreamSelected =
                unexplored && dreamDestinations.includes(unexplored.code);

              let fill = '#EAE5DC';
              let stroke = '#FAF8F5';
              let cursor = 'default';

              if (visited) {
                if (mode === 'visited54') {
                  cursor = 'pointer';
                  if (!hasScratchedFirstCountry && visited.code !== 'PRT') {
                    // Before first scratch: shimmer foil waiting to be scratched!
                    fill = 'url(#unscratchedFoilFill)';
                  } else {
                    fill = isSelectedVisited ? '#9E782F' : 'url(#champagneGoldFill)';
                  }
                } else {
                  fill = '#D9C398';
                }
              } else if (mode === 'whereNext' && unexplored) {
                cursor = 'pointer';
                // Stealth India Gatekeeper: Do NOT highlight India differently before it is unlocked!
                if (isIndia && indiaUnlocked) {
                  fill = 'url(#champagneGoldFill)';
                } else if (isDreamSelected) {
                  fill = '#D98A7C';
                } else {
                  fill = '#DFD8CC';
                }
              }

              return (
                <path
                  key={feat.uniqueKey}
                  d={feat.path}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={
                    feat.id === '356'
                      ? currentView.strokeWidth * 1.1
                      : currentView.strokeWidth
                  }
                  style={{ cursor }}
                  className="transition-colors duration-200 hover:opacity-90"
                  onMouseEnter={() => {
                    if (visited) {
                      setHoveredLabel(
                        !hasScratchedFirstCountry && mode === 'visited54'
                          ? `${visited.flag} ${visited.name} · Tap to Scratch & Unseal Your 54 Stamps!`
                          : `${visited.flag} ${visited.name} · Stamp ${visited.stampCode}`
                      );
                    } else if (mode === 'whereNext' && unexplored) {
                      setHoveredLabel(
                        `${unexplored.flag} ${unexplored.name} · Tap to Request Your Next Stamp`
                      );
                    } else if (mode === 'whereNext') {
                      setHoveredLabel(`${feat.name} · Tap to Request Your Next Stamp`);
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
              const isSelected = country.code === selectedVisitedCode && hasScratchedFirstCountry;
              const pinScale = 1 / Math.sqrt(zoomScale);
              return (
                <g
                  key={country.code}
                  className="cursor-pointer"
                  onClick={() => onSelectVisited?.(country)}
                  onMouseEnter={() =>
                    setHoveredLabel(
                      !hasScratchedFirstCountry
                        ? `${country.flag} ${country.name} · Tap to Scratch Your First Visited Country!`
                        : `${country.flag} ${country.name} · ${country.stampCode}`
                    )
                  }
                  onMouseLeave={() => setHoveredLabel(null)}
                >
                  {isSelected && (
                    <circle
                      cx={cx}
                      cy={cy}
                      r={currentView.pinRadius * 2.1 * pinScale}
                      fill="none"
                      stroke="#231F20"
                      strokeWidth={currentView.strokeWidth * 1.4 * pinScale}
                    />
                  )}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={
                      (isSelected
                        ? currentView.pinRadius * 1.3
                        : currentView.pinRadius * 0.85) * pinScale
                    }
                    fill={
                      !hasScratchedFirstCountry && country.code !== 'PRT'
                        ? '#8C7A5B'
                        : isSelected
                        ? '#231F20'
                        : '#B58D3D'
                    }
                    stroke="#FAF8F5"
                    strokeWidth={currentView.strokeWidth * 1.1 * pinScale}
                  />
                </g>
              );
            })}

          {/* Interactive Pins for Unexplored Destinations in Chapter III (Stealth: India looks identical to others until unlocked!) */}
          {mode === 'whereNext' &&
            UNEXPLORED_DESTINATIONS.map((dest) => {
              const [cx, cy] = projectCoord(dest.coordinates[0], dest.coordinates[1]);
              const isSelected = dreamDestinations.includes(dest.code);
              const isIndia = Boolean(dest.isIndia);
              const pinScale = 1 / Math.sqrt(zoomScale);
              return (
                <g
                  key={dest.code}
                  className="cursor-pointer"
                  onClick={() => onSelectUnexplored?.(dest)}
                  onMouseEnter={() =>
                    setHoveredLabel(
                      `${dest.flag} ${dest.name} · Tap to Select for Your Next Chapter`
                    )
                  }
                  onMouseLeave={() => setHoveredLabel(null)}
                >
                  {isIndia && indiaUnlocked && (
                    <circle
                      cx={cx}
                      cy={cy}
                      r={currentView.pinRadius * 2.4 * pinScale}
                      fill="rgba(197, 160, 89, 0.28)"
                      stroke="#C5A059"
                      strokeWidth={currentView.strokeWidth * 1.3 * pinScale}
                    />
                  )}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={
                      (isIndia && indiaUnlocked
                        ? currentView.pinRadius * 1.45
                        : currentView.pinRadius * 1.1) * pinScale
                    }
                    fill={
                      isIndia && indiaUnlocked
                        ? '#C5A059'
                        : isSelected
                        ? '#D98A7C'
                        : '#6E6764'
                    }
                    stroke="#FFFFFF"
                    strokeWidth={currentView.strokeWidth * 1.3 * pinScale}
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
                ? hasScratchedFirstCountry
                  ? 'Tap any gold country or use Zoom In / Out to inspect your 54 stamps, Xiqui'
                  : '✨ Tap or scratch the FIRST country outside Portugal you visited (or your favorite country) on the map!'
                : indiaUnlocked
                ? 'India VIP Visa Approved! Tap any unexplored country to choose up to 5 dream destinations'
                : 'Tap any unexplored pin or country on the map to choose where you want to travel next')}
          </div>

          {(preset !== 'world' || zoomScale > 1) && (
            <button
              type="button"
              onClick={() => {
                setPreset('world');
                setZoomScale(1);
              }}
              className="pointer-events-auto bg-[#231F20] text-[#FAF8F5] px-3 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1.5 shadow-xs hover:bg-[#3A3436] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset View
            </button>
          )}
        </div>
      </div>

      {/* Legend Strip */}
      <div className="px-4 py-2.5 sm:px-6 bg-white border-t border-[#EAE5DC] flex flex-wrap items-center justify-between gap-3 text-xs text-[#6E6764]">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-xs bg-[#C5A059] inline-block border border-[#A68038]" />
            <span>
              {mode === 'visited54' && !hasScratchedFirstCountry
                ? 'Tap Any Visited Country on Map to Scratch & Reveal All 54 Flags'
                : 'Your 54 Conquered Flags (Gold)'}
            </span>
          </span>
          {mode === 'whereNext' && (
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-[#6E6764] inline-block" />
              <span>Unexplored Territory Pins (Tap Any Country to Stamp)</span>
            </span>
          )}
        </div>
        <span className="font-mono-stamp text-[11px] text-[#6E6764]">
          PASSPORT NO. XIQUI-25-LUX-54 · GIFTED BY GANESH
        </span>
      </div>
    </div>
  );
};
