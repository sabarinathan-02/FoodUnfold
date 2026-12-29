import type { Food } from '@/types';

export interface Coordinates {
  lat: number;
  lon: number;
}

export interface LiveRestaurant {
  id: string;
  name: string;
  lat: number;
  lon: number;
  distanceKm: number;
  address: string;
  area: string;
  cuisineTags: string[];
  openingHours?: string;
  phone?: string;
  website?: string;
  amenityType: string;
  matchStatus: 'likely' | 'nearby';
  matchReason?: string;
  directionsUrl: string;
  mapsSearchUrl: string;
}

export interface CityPreset {
  label: string;
  lat: number;
  lon: number;
}

export const CITY_PRESETS: CityPreset[] = [
  { label: 'Chennai', lat: 13.0827, lon: 80.2707 },
  { label: 'Madurai', lat: 9.9252, lon: 78.1198 },
  { label: 'Kochi', lat: 9.9312, lon: 76.2673 },
  { label: 'Bengaluru', lat: 12.9716, lon: 77.5946 },
  { label: 'Mumbai', lat: 19.076, lon: 72.8777 },
  { label: 'Hyderabad', lat: 17.385, lon: 78.4867 },
  { label: 'Kolkata', lat: 22.5726, lon: 88.3639 },
  { label: 'Delhi', lat: 28.6139, lon: 77.209 },
];

const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];

const liveCache = new Map<string, { ts: number; data: LiveRestaurant[] }>();
const CACHE_TTL_MS = 1000 * 60 * 5;

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function distanceKmBetween(a: Coordinates, b: Coordinates): number {
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const sinLat = Math.sin(dLat / 2);
  const sinLon = Math.sin(dLon / 2);
  const h = sinLat * sinLat + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLon * sinLon;
  return Number((R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h))).toFixed(1));
}

export function getGoogleMapsDishSearchUrl(dishName: string | undefined, locationLabel: string): string {
  const q = dishName ? `${dishName} near ${locationLabel}` : `restaurants near ${locationLabel}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}

export async function geocodeLocation(query: string): Promise<{ label: string; coords: Coordinates } | null> {
  const clean = query.trim();
  if (!clean) return null;

  const preset = CITY_PRESETS.find((c) => c.label.toLowerCase() === clean.toLowerCase());
  if (preset) {
    return { label: preset.label, coords: { lat: preset.lat, lon: preset.lon } };
  }

  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(clean)}`,
      { headers: { Accept: 'application/json' } }
    );
    if (!res.ok) return null;
    const rows = (await res.json()) as Array<{ lat: string; lon: string; display_name: string }>;
    if (!rows[0]) return null;
    const shortLabel = rows[0].display_name.split(',').slice(0, 2).join(',').trim();
    return {
      label: shortLabel || clean,
      coords: { lat: Number(rows[0].lat), lon: Number(rows[0].lon) },
    };
  } catch {
    return null;
  }
}

export function requestBrowserGps(): Promise<{ label: string; coords: Coordinates }> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Location access is not supported in this browser.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const coords = { lat: pos.coords.latitude, lon: pos.coords.longitude };
        let label = 'Your location';
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${coords.lat}&lon=${coords.lon}`,
            { headers: { Accept: 'application/json' } }
          );
          if (res.ok) {
            const data = (await res.json()) as {
              address?: { suburb?: string; neighbourhood?: string; city?: string; town?: string; state_district?: string };
            };
            const area =
              data.address?.suburb ||
              data.address?.neighbourhood ||
              data.address?.city ||
              data.address?.town ||
              data.address?.state_district;
            if (area) label = area;
          }
        } catch {
          // Keep default "Your location"
        }
        resolve({ label, coords });
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          reject(new Error('Location permission was denied. Pick a city or search an area instead.'));
        } else {
          reject(new Error('Could not detect your GPS location. Pick a city or search an area instead.'));
        }
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 120000 }
    );
  });
}

function getDishMatchKeywords(dish?: Food): string[] {
  if (!dish) return [];
  const base = [
    dish.name.toLowerCase(),
    dish.cuisine.toLowerCase(),
    dish.region.toLowerCase(),
    dish.state.toLowerCase(),
    ...dish.name.toLowerCase().split(/\s+/),
    ...(dish.altNames ?? []).map((a) => a.toLowerCase()),
  ];

  const extras: string[] = [];
  if (dish.categories.includes('Street Food')) extras.push('street', 'chaat', 'fast_food', 'snack', 'pav');
  if (dish.categories.includes('Sweets')) extras.push('sweet', 'dessert', 'mithai', 'bakery', 'ice_cream', 'cafe');
  if (dish.categories.includes('South Indian') || dish.cuisine.includes('Kerala') || dish.cuisine.includes('Chettinad')) {
    extras.push('south_indian', 'indian', 'tiffin', 'dosa', 'idli', 'veg', 'udupi', 'kerala', 'chettinad', 'tamil');
  }
  if (dish.cuisine.includes('Maharashtrian')) extras.push('maharashtrian', 'mumbai', 'indian', 'chaat', 'pav', 'snack', 'fast_food');
  if (dish.cuisine.includes('Gujarati')) extras.push('gujarati', 'indian', 'farsan', 'veg', 'snack');
  if (dish.cuisine.includes('Rajasthani')) extras.push('rajasthani', 'indian', 'north_indian', 'thali', 'veg');
  if (dish.cuisine.includes('Bengali')) extras.push('bengali', 'sweet', 'mithai', 'indian', 'dessert');
  if (dish.cuisine.includes('Hyderabadi')) extras.push('hyderabadi', 'biryani', 'mughlai', 'indian', 'kebab');
  if (dish.cuisine.includes('North Indian')) extras.push('north_indian', 'punjabi', 'indian', 'dhaba', 'curry');
  if (dish.slug === 'filter-coffee') extras.push('coffee', 'cafe', 'tea', 'bakery', 'south_indian');
  if (dish.slug === 'jigarthanda') extras.push('ice_cream', 'juice', 'dessert', 'sweet', 'drink', 'cafe');

  return Array.from(new Set([...base, ...extras].filter((k) => k.length >= 3)));
}

interface OverpassElement {
  id: number;
  type: 'node' | 'way' | 'relation';
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

export async function fetchLiveNearbyRestaurants(params: {
  coords: Coordinates;
  radiusKm: number;
  dish?: Food;
  signal?: AbortSignal;
}): Promise<LiveRestaurant[]> {
  const { coords, radiusKm, dish, signal } = params;
  const radiusMeters = Math.min(10000, Math.max(500, Math.round(radiusKm * 1000)));
  const cacheKey = `${coords.lat.toFixed(3)}:${coords.lon.toFixed(3)}:${radiusMeters}`;

  let rawPlaces: LiveRestaurant[] | null = null;
  const cached = liveCache.get(cacheKey);
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
    rawPlaces = cached.data;
  }

  if (!rawPlaces) {
    const query = `
[out:json][timeout:18];
(
  node["amenity"~"^(restaurant|cafe|fast_food|food_court|ice_cream)$"]["name"](around:${radiusMeters},${coords.lat},${coords.lon});
  way["amenity"~"^(restaurant|cafe|fast_food|food_court|ice_cream)$"]["name"](around:${radiusMeters},${coords.lat},${coords.lon});
);
out center tags 80;
`.trim();

    let json: { elements?: OverpassElement[] } | null = null;
    for (const endpoint of OVERPASS_ENDPOINTS) {
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
          body: `data=${encodeURIComponent(query)}`,
          signal,
        });
        if (res.ok) {
          json = (await res.json()) as { elements?: OverpassElement[] };
          break;
        }
      } catch (err) {
        if (signal?.aborted) throw err;
      }
    }

    if (!json?.elements) {
      throw new Error('Could not reach live map data right now. Please try again.');
    }

    const seenNames = new Set<string>();
    const parsed: LiveRestaurant[] = [];

    for (const el of json.elements) {
      const tags = el.tags ?? {};
      const name = tags.name?.trim();
      const lat = el.lat ?? el.center?.lat;
      const lon = el.lon ?? el.center?.lon;
      if (!name || lat === undefined || lon === undefined) continue;

      const dedupeKey = `${name.toLowerCase()}:${lat.toFixed(3)}`;
      if (seenNames.has(dedupeKey)) continue;
      seenNames.add(dedupeKey);

      const cuisineRaw = tags.cuisine ?? '';
      const cuisineTags = cuisineRaw
        .split(/[;,]/)
        .map((s) => s.trim().replace(/_/g, ' '))
        .filter(Boolean)
        .map((s) => s.replace(/\b\w/g, (c) => c.toUpperCase()))
        .slice(0, 4);

      const streetParts = [
        tags['addr:housenumber'],
        tags['addr:street'],
        tags['addr:suburb'] || tags['addr:neighbourhood'],
        tags['addr:city'] || tags['addr:town'],
      ].filter(Boolean);

      const area = tags['addr:suburb'] || tags['addr:neighbourhood'] || tags['addr:city'] || tags['addr:street'] || 'Nearby area';
      const amenityType = (tags.amenity ?? 'restaurant').replace(/_/g, ' ');

      parsed.push({
        id: `${el.type}-${el.id}`,
        name,
        lat,
        lon,
        distanceKm: distanceKmBetween(coords, { lat, lon }),
        address: streetParts.join(', ') || `${lat.toFixed(4)}, ${lon.toFixed(4)}`,
        area,
        cuisineTags: cuisineTags.length > 0 ? cuisineTags : [amenityType.replace(/\b\w/g, (c) => c.toUpperCase())],
        openingHours: tags.opening_hours,
        phone: tags.phone || tags['contact:phone'],
        website: tags.website || tags['contact:website'],
        amenityType,
        matchStatus: 'nearby',
        directionsUrl: `https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}`,
        mapsSearchUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name} ${area}`)}`,
      });
    }

    liveCache.set(cacheKey, { ts: Date.now(), data: parsed });
    rawPlaces = parsed;
  }

  // Re-score against currently selected dish
  const keywords = getDishMatchKeywords(dish);
  const scored = rawPlaces.map((place) => {
    if (!dish || keywords.length === 0) {
      return { ...place, matchStatus: 'nearby' as const, matchReason: undefined };
    }

    const haystack = [place.name, place.amenityType, ...place.cuisineTags].join(' ').toLowerCase();
    const hit = keywords.find((k) => haystack.includes(k));
    if (hit) {
      return {
        ...place,
        matchStatus: 'likely' as const,
        matchReason: `Matches ${hit.replace(/_/g, ' ')}`,
      };
    }
    return { ...place, matchStatus: 'nearby' as const, matchReason: undefined };
  });

  return scored
    .sort((a, b) => {
      if (a.matchStatus !== b.matchStatus) return a.matchStatus === 'likely' ? -1 : 1;
      return a.distanceKm - b.distanceKm;
    })
    .slice(0, 30);
}
