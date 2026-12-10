import React, { useMemo, useState, useRef, useEffect } from 'react';
import { feature } from 'topojson-client';
import worldData from 'world-atlas/countries-110m.json';
import {
  VISITED_COUNTRIES,
  UNEXPLORED_DESTINATIONS,
  VisitedCountry,
  UnexploredDestination,
} from '../data/passportData';
import {
  Globe,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Move,
  MapPin,
} from 'lucide-react';
import { PassportImmigrationStamp } from './PassportImmigrationStamp';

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

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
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
  // panOffset is stored in SVG coordinate units relative to the current preset center
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragStateRef = useRef<{
    active: boolean;
    startClientX: number;
    startClientY: number;
    startPanX: number;
    startPanY: number;
    movedDistance: number;
  }>({
    active: false,
    startClientX: 0,
    startClientY: 0,
    startPanX: 0,
    startPanY: 0,
    movedDistance: 0,
  });

  const visitedByIsoNumeric = useMemo(() => {
    const map = new Map<string, VisitedCountry>();
    VISITED_COUNTRIES.forEach((c) => {
      if (c.isoNumeric) map.set(c.isoNumeric, c);
    });
    return map;
  }, []);

  const activeVisitedCountry = useMemo(() => {
    if (!selectedVisitedCode) return VISITED_COUNTRIES[0];
    return VISITED_COUNTRIES.find((c) => c.code === selectedVisitedCode) || VISITED_COUNTRIES[0];
  }, [selectedVisitedCode]);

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

  // Clamp a pan offset so the viewport always stays within the valid world map region
  const clampPanOffset = (
    rawX: number,
    rawY: number,
    targetPreset: ViewportPreset = preset,
    targetZoom: number = zoomScale
  ) => {
    const [bx, by, bw, bh] = VIEWPORT_CONFIGS[targetPreset].box;
    const nw = bw / targetZoom;
    const nh = bh / targetZoom;
    const baseNx = bx + (bw - nw) / 2;
    const baseNy = by + (bh - nh) / 2;

    // Allow panning across the full world map bounds [10..890] x [15..435]
    const minNx = Math.min(10, bx);
    const maxNx = Math.max(890 - nw, bx + bw - nw);
    const minNy = Math.min(15, by);
    const maxNy = Math.max(435 - nh, by + bh - nh);

    const clampedNx = clamp(baseNx + rawX, minNx, maxNx);
    const clampedNy = clamp(baseNy + rawY, minNy, maxNy);

    return {
      x: clampedNx - baseNx,
      y: clampedNy - baseNy,
    };
  };

  // Focus and center the map on a specific [lon, lat] coordinate
  const focusOnCoordinates = (lon: number, lat: number, desiredZoom?: number) => {
    const [targetSvgX, targetSvgY] = projectCoord(lon, lat);
    const [bx, by, bw, bh] = VIEWPORT_CONFIGS[preset].box;
    const nextZoom = desiredZoom ?? Math.max(zoomScale, 2.2);
    const centerBaseX = bx + bw / 2;
    const centerBaseY = by + bh / 2;
    const desiredPanX = targetSvgX - centerBaseX;
    const desiredPanY = targetSvgY - centerBaseY;
    setZoomScale(nextZoom);
    setPanOffset(clampPanOffset(desiredPanX, desiredPanY, preset, nextZoom));
  };

  // When selectedVisitedCode changes externally (e.g. clicking a country card in the grid below) and zoomed in, center on it
  useEffect(() => {
    if (mode === 'visited54' && selectedVisitedCode && zoomScale > 1.05) {
      const found = VISITED_COUNTRIES.find((c) => c.code === selectedVisitedCode);
      if (found) {
        focusOnCoordinates(found.coordinates[0], found.coordinates[1], zoomScale);
      }
    }
  }, [selectedVisitedCode]);

  // Compute dynamic viewBox based on zoomScale + panOffset
  const computedBoxValues = useMemo(() => {
    const [bx, by, bw, bh] = currentView.box;
    const nw = bw / zoomScale;
    const nh = bh / zoomScale;
    const clamped = clampPanOffset(panOffset.x, panOffset.y, preset, zoomScale);
    const nx = bx + (bw - nw) / 2 + clamped.x;
    const ny = by + (bh - nh) / 2 + clamped.y;
    return { nx, ny, nw, nh };
  }, [currentView, zoomScale, panOffset, preset]);

  const computedViewBox = `${computedBoxValues.nx.toFixed(1)} ${computedBoxValues.ny.toFixed(
    1
  )} ${computedBoxValues.nw.toFixed(1)} ${computedBoxValues.nh.toFixed(1)}`;

  const handleZoomIn = () => {
    const nextZoom = Math.min(4.0, Number((zoomScale * 1.35).toFixed(2)));
    setZoomScale(nextZoom);
    setPanOffset((prev) => clampPanOffset(prev.x, prev.y, preset, nextZoom));
  };

  const handleZoomOut = () => {
    const nextZoom = Math.max(1, Number((zoomScale / 1.35).toFixed(2)));
    setZoomScale(nextZoom);
    if (nextZoom <= 1.02) {
      setPanOffset({ x: 0, y: 0 });
    } else {
      setPanOffset((prev) => clampPanOffset(prev.x, prev.y, preset, nextZoom));
    }
  };

  const handleNudgePan = (dxFactor: number, dyFactor: number) => {
    const stepX = computedBoxValues.nw * 0.28 * dxFactor;
    const stepY = computedBoxValues.nh * 0.28 * dyFactor;
    setPanOffset((prev) =>
      clampPanOffset(prev.x + stepX, prev.y + stepY, preset, zoomScale)
    );
  };

  const handleSelectPreset = (key: ViewportPreset) => {
    setPreset(key);
    setZoomScale(1);
    setPanOffset({ x: 0, y: 0 });
  };

  const handleResetView = () => {
    setPreset('world');
    setZoomScale(1);
    setPanOffset({ x: 0, y: 0 });
  };

  // Pointer drag handlers for smooth mouse & touch panning
  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.button !== undefined && e.button !== 0) return;
    dragStateRef.current = {
      active: true,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startPanX: panOffset.x,
      startPanY: panOffset.y,
      movedDistance: 0,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragStateRef.current.active || !svgRef.current) return;
    const dxPx = e.clientX - dragStateRef.current.startClientX;
    const dyPx = e.clientY - dragStateRef.current.startClientY;
    const dist = Math.hypot(dxPx, dyPx);
    dragStateRef.current.movedDistance = dist;

    if (dist > 4) {
      if (!isDragging) setIsDragging(true);
      const rect = svgRef.current.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const svgPerPxX = computedBoxValues.nw / rect.width;
        const svgPerPxY = computedBoxValues.nh / rect.height;
        const nextPanX = dragStateRef.current.startPanX - dxPx * svgPerPxX;
        const nextPanY = dragStateRef.current.startPanY - dyPx * svgPerPxY;
        setPanOffset(clampPanOffset(nextPanX, nextPanY, preset, zoomScale));
      }
    }
  };

  const handlePointerUpOrCancel = () => {
    dragStateRef.current.active = false;
    if (isDragging) {
      setTimeout(() => setIsDragging(false), 40);
    }
  };

  const wasDraggedRecently = () => dragStateRef.current.movedDistance > 6;

  // Sorted list of countries for the Quick Jump & Zoom selector
  const sortedVisitedForJump = useMemo(
    () => [...VISITED_COUNTRIES].sort((a, b) => a.name.localeCompare(b.name)),
    []
  );

  const sortedUnexploredForJump = useMemo(
    () => [...UNEXPLORED_DESTINATIONS].sort((a, b) => a.name.localeCompare(b.name)),
    []
  );

  return (
    <div className="bg-white border border-[#C5A059]/30 rounded-2xl overflow-hidden shadow-xs">
      {/* Map Header & Region / Zoom / Quick-Jump Controls — Optimized for iPhone & iPad */}
      <div className="px-3.5 py-3.5 sm:px-6 border-b border-[#EAE5DC] flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-[#FAF8F5]/70">
        <div className="flex items-center gap-2.5">
          <Globe className="w-4 h-4 text-[#C5A059] shrink-0" />
          <span className="font-mono-stamp text-[11px] sm:text-xs uppercase tracking-wider text-[#231F20] font-semibold">
            {mode === 'visited54'
              ? hasScratchedFirstCountry
                ? 'Your 54 Gold-Stamped Countries, Xiqui'
                : 'Scratch Your First Country on the Map to Reveal All 54 Stamps!'
              : indiaUnlocked
              ? 'Global Airspace Unlocked · Pick Up to 5 Dream Stamps'
              : 'Ganesh’s VIP Airspace Gatekeeper · Unexplored Territories'}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2">
          {/* Quick-Jump & Center Country Dropdown so Xiqui can immediately fly to any specific country on iPhone/iPad */}
          <div className="relative flex items-center bg-white border border-[#C5A059]/55 rounded-xl px-3 py-1.5 min-h-[42px] sm:min-h-[38px] w-full sm:w-auto shadow-2xs">
            <MapPin className="w-4 h-4 text-[#9A7432] mr-2 shrink-0" />
            <select
              aria-label="Jump and zoom to a specific country on the map"
              value={mode === 'visited54' ? selectedVisitedCode || '' : ''}
              onChange={(e) => {
                const code = e.target.value;
                if (!code) return;
                if (mode === 'visited54') {
                  const found = VISITED_COUNTRIES.find((c) => c.code === code);
                  if (found) {
                    focusOnCoordinates(found.coordinates[0], found.coordinates[1], 2.5);
                    onSelectVisited?.(found);
                  }
                } else {
                  const found = UNEXPLORED_DESTINATIONS.find((u) => u.code === code);
                  if (found) {
                    focusOnCoordinates(found.coordinates[0], found.coordinates[1], 2.2);
                    onSelectUnexplored?.(found);
                  }
                }
              }}
              className="w-full sm:w-auto text-xs font-medium text-[#231F20] bg-transparent focus:outline-none cursor-pointer pr-1 sm:max-w-[230px]"
            >
              <option value="">
                {mode === 'visited54'
                  ? 'Jump & Zoom to Country (54)...'
                  : 'Jump & Zoom to Country...'}
              </option>
              {mode === 'visited54'
                ? sortedVisitedForJump.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.flag} {c.name}
                    </option>
                  ))
                : sortedUnexploredForJump.map((u) => (
                    <option key={u.code} value={u.code}>
                      {u.flag} {u.name}
                    </option>
                  ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between sm:justify-start gap-2">
            {/* Zoom In / Zoom Out Buttons */}
            <div className="flex items-center gap-1 bg-white border border-[#EAE5DC] p-1 rounded-xl">
              <button
                type="button"
                onClick={handleZoomIn}
                className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#231F20] hover:bg-[#FAF3E3] active:bg-[#FAF3E3] transition-colors flex items-center gap-1 min-h-[36px] cursor-pointer"
                title="Zoom In"
              >
                <ZoomIn className="w-3.5 h-3.5 text-[#9A7432]" />
                <span>Zoom In</span>
              </button>
              <button
                type="button"
                onClick={handleZoomOut}
                disabled={zoomScale <= 1 && panOffset.x === 0 && panOffset.y === 0}
                className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#231F20] disabled:opacity-40 hover:bg-[#FAF3E3] active:bg-[#FAF3E3] transition-colors flex items-center gap-1 min-h-[36px] cursor-pointer"
                title="Zoom Out"
              >
                <ZoomOut className="w-3.5 h-3.5 text-[#9A7432]" />
                <span>Zoom Out</span>
              </button>
            </div>

            {/* Region Zoom Preset Controls */}
            <div className="flex items-center gap-1 bg-[#EAE5DC]/70 p-1 rounded-xl overflow-x-auto ios-scroll max-w-full">
              {(Object.keys(VIEWPORT_CONFIGS) as ViewportPreset[]).map((key) => {
                const active = preset === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleSelectPreset(key)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap shrink-0 min-h-[36px] cursor-pointer ${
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
      </div>

      {/* Vector SVG Canvas with Drag-to-Pan & On-Screen Directional Pad */}
      <div className="relative bg-[#F6F3EC] w-full aspect-[4/3] sm:aspect-[16/9] lg:aspect-[2/1] overflow-hidden select-none">
        <svg
          ref={svgRef}
          viewBox={computedViewBox}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUpOrCancel}
          onPointerCancel={handlePointerUpOrCancel}
          onPointerLeave={handlePointerUpOrCancel}
          style={{
            touchAction:
              zoomScale > 1.02 || preset !== 'world' ? 'none' : 'pan-y pinch-zoom',
          }}
          className={`w-full h-full ${
            isDragging
              ? 'cursor-grabbing'
              : zoomScale > 1
              ? 'cursor-grab transition-all duration-150 ease-out'
              : 'transition-all duration-300 ease-out'
          }`}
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
              let cursor = zoomScale > 1 ? 'grab' : 'default';

              if (visited) {
                if (mode === 'visited54') {
                  cursor = 'pointer';
                  if (!hasScratchedFirstCountry && visited.code !== 'PRT') {
                    fill = 'url(#unscratchedFoilFill)';
                  } else {
                    fill = isSelectedVisited ? '#9E782F' : 'url(#champagneGoldFill)';
                  }
                } else {
                  fill = '#D9C398';
                }
              } else if (mode === 'whereNext' && unexplored) {
                cursor = 'pointer';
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
                      ? (currentView.strokeWidth * 1.1) / Math.sqrt(zoomScale)
                      : currentView.strokeWidth / Math.sqrt(zoomScale)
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
                    if (wasDraggedRecently()) return;
                    if (mode === 'visited54' && visited && onSelectVisited) {
                      if (zoomScale > 1.05) {
                        focusOnCoordinates(
                          visited.coordinates[0],
                          visited.coordinates[1],
                          zoomScale
                        );
                      }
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
                  onClick={() => {
                    if (wasDraggedRecently()) return;
                    if (zoomScale > 1.05) {
                      focusOnCoordinates(
                        country.coordinates[0],
                        country.coordinates[1],
                        zoomScale
                      );
                    }
                    onSelectVisited?.(country);
                  }}
                  onMouseEnter={() =>
                    setHoveredLabel(
                      !hasScratchedFirstCountry
                        ? `${country.flag} ${country.name} · Tap to Scratch Your First Visited Country!`
                        : `${country.flag} ${country.name} · ${country.stampCode}`
                    )
                  }
                  onMouseLeave={() => setHoveredLabel(null)}
                >
                  {/* Invisible Touch Hit-Target Circle for iPhone & iPad */}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={Math.max(6.5, currentView.pinRadius * 2.6) * pinScale}
                    fill="transparent"
                  />
                  {isSelected && (
                    <>
                      <circle
                        cx={cx}
                        cy={cy}
                        r={currentView.pinRadius * 3.1 * pinScale}
                        fill="rgba(110, 26, 43, 0.14)"
                        stroke="#6E1A2B"
                        strokeDasharray="1.8 1.4"
                        strokeWidth={currentView.strokeWidth * 1.3 * pinScale}
                      />
                      <circle
                        cx={cx}
                        cy={cy}
                        r={currentView.pinRadius * 2.1 * pinScale}
                        fill="none"
                        stroke="#231F20"
                        strokeWidth={currentView.strokeWidth * 1.4 * pinScale}
                      />
                    </>
                  )}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={
                      (isSelected
                        ? currentView.pinRadius * 1.35
                        : currentView.pinRadius * 0.85) * pinScale
                    }
                    fill={
                      !hasScratchedFirstCountry && country.code !== 'PRT'
                        ? '#8C7A5B'
                        : isSelected
                        ? '#6E1A2B'
                        : '#B58D3D'
                    }
                    stroke="#FAF8F5"
                    strokeWidth={currentView.strokeWidth * 1.1 * pinScale}
                  />
                </g>
              );
            })}

          {/* Interactive Pins for Unexplored Destinations in Chapter III */}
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
                  onClick={() => {
                    if (wasDraggedRecently()) return;
                    onSelectUnexplored?.(dest);
                  }}
                  onMouseEnter={() =>
                    setHoveredLabel(
                      `${dest.flag} ${dest.name} · Tap to Select for Your Next Chapter`
                    )
                  }
                  onMouseLeave={() => setHoveredLabel(null)}
                >
                  {/* Invisible Touch Hit-Target Circle for iPhone & iPad */}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={Math.max(7.5, currentView.pinRadius * 2.8) * pinScale}
                    fill="transparent"
                  />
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

        {/* Realistic Hand-Stamped Passport Immigration Seal on the Map for the Active Country (Revealed after first scratch) */}
        {mode === 'visited54' && hasScratchedFirstCountry && activeVisitedCountry && (
          <div className="absolute top-2.5 left-2.5 sm:top-3.5 sm:left-3.5 z-10 pointer-events-none">
            <PassportImmigrationStamp country={activeVisitedCountry} />
          </div>
        )}

        {/* On-Screen Directional Pan D-Pad + Drag Hint (Shown when zoomed in or in regional view) */}
        {(zoomScale > 1 || preset !== 'world') && (
          <div className="absolute top-2.5 right-2.5 flex flex-col items-end gap-1.5">
            <div className="bg-white/95 backdrop-blur-xs border border-[#C5A059]/60 rounded-2xl p-1.5 shadow-md flex flex-col items-center gap-1">
              <button
                type="button"
                onClick={() => handleNudgePan(0, -1)}
                className="w-8 h-8 sm:w-8 sm:h-8 rounded-lg bg-[#FAF8F5] hover:bg-[#FAF3E3] active:bg-[#FAF3E3] border border-[#EAE5DC] flex items-center justify-center text-[#231F20] cursor-pointer"
                title="Pan North / Up"
                aria-label="Pan Map Up"
              >
                <ChevronUp className="w-4 h-4 text-[#9A7432]" />
              </button>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleNudgePan(-1, 0)}
                  className="w-8 h-8 sm:w-8 sm:h-8 rounded-lg bg-[#FAF8F5] hover:bg-[#FAF3E3] active:bg-[#FAF3E3] border border-[#EAE5DC] flex items-center justify-center text-[#231F20] cursor-pointer"
                  title="Pan West / Left"
                  aria-label="Pan Map Left"
                >
                  <ChevronLeft className="w-4 h-4 text-[#9A7432]" />
                </button>
                <button
                  type="button"
                  onClick={() => setPanOffset({ x: 0, y: 0 })}
                  className="w-8 h-8 sm:w-8 sm:h-8 rounded-lg bg-[#FAF3E3] hover:bg-[#E8D5B0] active:bg-[#E8D5B0] border border-[#C5A059]/50 flex items-center justify-center text-[#231F20] cursor-pointer"
                  title="Re-center current view"
                  aria-label="Center Map"
                >
                  <Move className="w-3.5 h-3.5 text-[#9A7432]" />
                </button>
                <button
                  type="button"
                  onClick={() => handleNudgePan(1, 0)}
                  className="w-8 h-8 sm:w-8 sm:h-8 rounded-lg bg-[#FAF8F5] hover:bg-[#FAF3E3] active:bg-[#FAF3E3] border border-[#EAE5DC] flex items-center justify-center text-[#231F20] cursor-pointer"
                  title="Pan East / Right"
                  aria-label="Pan Map Right"
                >
                  <ChevronRight className="w-4 h-4 text-[#9A7432]" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => handleNudgePan(0, 1)}
                className="w-8 h-8 sm:w-8 sm:h-8 rounded-lg bg-[#FAF8F5] hover:bg-[#FAF3E3] active:bg-[#FAF3E3] border border-[#EAE5DC] flex items-center justify-center text-[#231F20] cursor-pointer"
                title="Pan South / Down"
                aria-label="Pan Map Down"
              >
                <ChevronDown className="w-4 h-4 text-[#9A7432]" />
              </button>
            </div>
            <span className="hidden sm:inline-block bg-[#231F20]/85 text-[#FAF8F5] font-mono-stamp text-[10px] px-2.5 py-1 rounded-lg shadow-2xs pointer-events-none">
              Drag map or use arrows to move
            </span>
          </div>
        )}

        {/* Floating Tooltip / Status Caption */}
        <div className="absolute bottom-2.5 left-2.5 right-2.5 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <div className="bg-white/95 backdrop-blur-xs border border-[#C5A059]/45 px-3 py-1.5 rounded-xl shadow-xs text-[11px] sm:text-xs text-[#231F20] font-medium max-w-full">
            {hoveredLabel ||
              (mode === 'visited54'
                ? hasScratchedFirstCountry
                  ? 'Tap any gold country or use "Jump & Zoom to Country" above'
                  : '✨ Tap any visited country on the map (or use Jump & Zoom above) to reveal all 54 stamps!'
                : indiaUnlocked
                ? 'India VIP Visa Approved! Tap any unexplored country to choose up to 5 dream destinations'
                : 'Tap any unexplored pin or country on the map to choose where you want to travel next')}
          </div>

          {(preset !== 'world' || zoomScale > 1 || panOffset.x !== 0 || panOffset.y !== 0) && (
            <button
              type="button"
              onClick={handleResetView}
              className="pointer-events-auto bg-[#231F20] text-[#FAF8F5] px-3 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1.5 shadow-xs hover:bg-[#3A3436] transition-colors cursor-pointer min-h-[34px]"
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
                : 'Your 54 Conquered Flags (Gold) · Drag or Use Arrow Controls When Zoomed'}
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
