import { useEffect, useMemo, useRef, useState } from 'react';
import { Crosshair, LocateFixed, MapPin, Minus, Plus } from 'lucide-react';
import type { Coordinates, LiveRestaurant } from '@/services/restaurantService';
import { cn } from '@/lib/utils';

interface LiveMapProps {
  center: Coordinates;
  locationLabel: string;
  radiusKm: number;
  places: LiveRestaurant[];
  selectedPlace: LiveRestaurant | null;
  locating: boolean;
  onSelectPlace: (place: LiveRestaurant | null) => void;
  onRelocate: () => void;
}

const TILE_SIZE = 256;

function latLngToWorld(lat: number, lon: number, zoom: number) {
  const scale = TILE_SIZE * Math.pow(2, zoom);
  const clampedLat = Math.max(-85.0511, Math.min(85.0511, lat));
  const sinLat = Math.sin((clampedLat * Math.PI) / 180);
  const x = ((lon + 180) / 360) * scale;
  const y = (0.5 - Math.log((1 + sinLat) / (1 - sinLat)) / (4 * Math.PI)) * scale;
  return { x, y };
}

function worldToLatLng(x: number, y: number, zoom: number): Coordinates {
  const scale = TILE_SIZE * Math.pow(2, zoom);
  const lon = (x / scale) * 360 - 180;
  const n = Math.PI - (2 * Math.PI * y) / scale;
  const lat = (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
  return { lat, lon };
}

function zoomForRadius(radiusKm: number): number {
  if (radiusKm <= 1.5) return 15;
  if (radiusKm <= 3.5) return 14;
  if (radiusKm <= 7) return 13;
  return 12;
}

export function LiveMap({
  center,
  locationLabel,
  radiusKm,
  places,
  selectedPlace,
  locating,
  onSelectPlace,
  onRelocate,
}: LiveMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 520, height: 470 });
  const [zoom, setZoom] = useState(() => zoomForRadius(radiusKm));
  const [viewCenter, setViewCenter] = useState<Coordinates>(center);
  const dragRef = useRef<{ startX: number; startY: number; worldX: number; worldY: number } | null>(null);

  // Track container dimensions cleanly
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => setSize({ width: el.clientWidth || 520, height: el.clientHeight || 470 });
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Re-center when city / GPS center or radius changes
  useEffect(() => {
    setViewCenter(center);
    setZoom(zoomForRadius(radiusKm));
  }, [center.lat, center.lon, radiusKm]);

  // Smoothly focus when a restaurant card is clicked
  useEffect(() => {
    if (!selectedPlace) return;
    setViewCenter({ lat: selectedPlace.lat, lon: selectedPlace.lon });
    setZoom((z) => Math.max(z, 15));
  }, [selectedPlace]);

  const centerWorld = useMemo(
    () => latLngToWorld(viewCenter.lat, viewCenter.lon, zoom),
    [viewCenter.lat, viewCenter.lon, zoom]
  );

  // Compute visible OpenStreetMap standard tiles (free, zero API key, zero watermark)
  // with automatic Esri World Street Map fallback on error
  const tiles = useMemo(() => {
    const maxTile = Math.pow(2, zoom);
    const leftPx = centerWorld.x - size.width / 2;
    const topPx = centerWorld.y - size.height / 2;
    const startX = Math.floor(leftPx / TILE_SIZE);
    const endX = Math.floor((leftPx + size.width) / TILE_SIZE);
    const startY = Math.max(0, Math.floor(topPx / TILE_SIZE));
    const endY = Math.min(maxTile - 1, Math.floor((topPx + size.height) / TILE_SIZE));

    const list: Array<{ key: string; url: string; fallbackUrl: string; left: number; top: number }> = [];
    for (let tx = startX; tx <= endX; tx++) {
      for (let ty = startY; ty <= endY; ty++) {
        const wrappedX = ((tx % maxTile) + maxTile) % maxTile;
        list.push({
          key: `${zoom}-${tx}-${ty}`,
          url: `https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/${zoom}/${ty}/${wrappedX}`,
          fallbackUrl: `https://tile.openstreetmap.org/${zoom}/${wrappedX}/${ty}.png`,
          left: tx * TILE_SIZE - leftPx,
          top: ty * TILE_SIZE - topPx,
        });
      }
    }
    return list;
  }, [centerWorld, size, zoom]);

  const toScreen = (lat: number, lon: number) => {
    const w = latLngToWorld(lat, lon, zoom);
    return {
      x: w.x - centerWorld.x + size.width / 2,
      y: w.y - centerWorld.y + size.height / 2,
    };
  };

  const userPoint = toScreen(center.lat, center.lon);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      worldX: centerWorld.x,
      worldY: centerWorld.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setViewCenter(worldToLatLng(dragRef.current.worldX - dx, dragRef.current.worldY - dy, zoom));
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  const handleRecenter = () => {
    onSelectPlace(null);
    setViewCenter(center);
    setZoom(zoomForRadius(radiusKm));
  };

  return (
    <div className="rounded-2xl border border-[#DED5C2] bg-[#FFFDF8] overflow-hidden shadow-xs">
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onDoubleClick={() => setZoom((z) => Math.min(18, z + 1))}
        className="relative h-76 sm:h-84 lg:h-[470px] w-full overflow-hidden bg-[#EDEAE2] select-none touch-none cursor-grab active:cursor-grabbing"
      >
        {/* Real Esri World Street Map tiles (free, crisp, no API key) with OpenStreetMap fallback */}
        {tiles.map((tile) => (
          <img
            key={tile.key}
            src={tile.url}
            alt=""
            draggable={false}
            onError={(e) => {
              const img = e.currentTarget;
              if (img.dataset.fallbackApplied !== 'true') {
                img.dataset.fallbackApplied = 'true';
                img.src = tile.fallbackUrl;
              }
            }}
            className="pointer-events-none absolute h-[256px] w-[256px] max-w-none"
            style={{ left: tile.left, top: tile.top }}
          />
        ))}

        {/* Current Location Dot */}
        <div
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 z-10"
          style={{ left: userPoint.x, top: userPoint.y }}
          title={locationLabel}
        >
          <span className="absolute -inset-3 rounded-full bg-[#1F4D3A]/15 animate-ping" />
          <span className="relative flex h-4 w-4 items-center justify-center rounded-full border-2 border-[#FFFDF8] bg-[#1F4D3A] shadow-md" />
        </div>

        {/* Live Restaurant Pins */}
        {places.map((place) => {
          const pt = toScreen(place.lat, place.lon);
          if (pt.x < -30 || pt.x > size.width + 30 || pt.y < -40 || pt.y > size.height + 20) return null;
          const isSelected = selectedPlace?.id === place.id;
          const isLikely = place.matchStatus === 'likely';

          return (
            <button
              key={place.id}
              type="button"
              onClick={() => onSelectPlace(place)}
              title={`${place.name} · ${place.distanceKm} km`}
              aria-label={`Focus map on ${place.name}`}
              className={cn(
                'absolute -translate-x-1/2 -translate-y-full flex flex-col items-center cursor-pointer transition-transform',
                isSelected ? 'z-30 scale-110' : isLikely ? 'z-20 hover:scale-110' : 'z-10 hover:scale-105'
              )}
              style={{ left: pt.x, top: pt.y }}
            >
              {isSelected && (
                <span className="mb-1 max-w-[160px] truncate rounded-full bg-[#1F4D3A] px-2.5 py-0.5 text-[11px] font-semibold text-[#FFFDF8] shadow-md">
                  {place.name}
                </span>
              )}
              <span
                className={cn(
                  'flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#FFFDF8] shadow-md transition-colors',
                  isSelected
                    ? 'bg-[#1F4D3A] text-[#FFFDF8]'
                    : isLikely
                      ? 'bg-[#B5573B] text-[#FFFDF8]'
                      : 'bg-[#FFFDF8] text-[#2B2A27]'
                )}
              >
                <MapPin className="h-3.5 w-3.5" />
              </span>
            </button>
          );
        })}

        {/* Floating Map Controls (Top-Right: Relocate + Zoom) */}
        <div className="absolute right-3 top-3 z-40 flex flex-col gap-2">
          <button
            type="button"
            onClick={onRelocate}
            disabled={locating}
            title="Relocate to my current GPS location"
            aria-label="Relocate to my current GPS location"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#DED5C2] bg-[#FFFDF8]/95 text-[#1F4D3A] shadow-sm backdrop-blur-xs hover:bg-[#E8F0EC] transition-colors cursor-pointer disabled:opacity-60"
          >
            <LocateFixed className={cn('h-4 w-4', locating && 'animate-pulse')} />
          </button>

          <button
            type="button"
            onClick={handleRecenter}
            title="Recenter on selected area"
            aria-label="Recenter on selected area"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#DED5C2] bg-[#FFFDF8]/95 text-[#2B2A27] shadow-sm backdrop-blur-xs hover:bg-[#EFE9DC] transition-colors cursor-pointer"
          >
            <Crosshair className="h-4 w-4" />
          </button>

          <div className="flex flex-col overflow-hidden rounded-xl border border-[#DED5C2] bg-[#FFFDF8]/95 shadow-sm backdrop-blur-xs">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(18, z + 1))}
              aria-label="Zoom in"
              className="flex h-8.5 w-9 items-center justify-center text-[#2B2A27] hover:bg-[#EFE9DC] transition-colors cursor-pointer border-b border-[#EFE9DC]"
            >
              <Plus className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(10, z - 1))}
              aria-label="Zoom out"
              className="flex h-8.5 w-9 items-center justify-center text-[#2B2A27] hover:bg-[#EFE9DC] transition-colors cursor-pointer"
            >
              <Minus className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Minimal bottom-left legend pill + subtle required attribution */}
        <div className="pointer-events-none absolute bottom-2 left-2.5 right-2.5 z-30 flex items-end justify-between gap-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#FFFDF8]/92 px-2.5 py-1 text-[10px] font-medium text-[#2B2A27] border border-[#DED5C2]/80 shadow-xs backdrop-blur-xs">
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[#B5573B]" />
              Match
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[#1F4D3A]" />
              You
            </span>
          </div>
          <span className="rounded bg-[#FFFDF8]/75 px-1.5 py-0.5 text-[9px] text-[#6B675E]/85">
            © Esri · © OpenStreetMap
          </span>
        </div>
      </div>

      {/* Compact footer bar with easy Relocate action */}
      <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 border-t border-[#DED5C2] bg-[#FFFDF8] text-xs">
        <span className="text-[#6B675E] truncate">
          {selectedPlace ? (
            <>
              <strong className="text-[#2B2A27]">{selectedPlace.name}</strong> · {selectedPlace.distanceKm} km
            </>
          ) : (
            <>
              Near <strong className="text-[#2B2A27]">{locationLabel}</strong> · {radiusKm} km
            </>
          )}
        </span>
        <button
          type="button"
          onClick={selectedPlace ? handleRecenter : onRelocate}
          disabled={locating}
          className="inline-flex items-center gap-1 font-semibold text-[#1F4D3A] hover:underline shrink-0 cursor-pointer disabled:opacity-60"
        >
          <LocateFixed className="h-3.5 w-3.5" />
          {selectedPlace ? 'Recenter' : locating ? 'Locating...' : 'Relocate'}
        </button>
      </div>
    </div>
  );
}
