import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  ExternalLink,
  LocateFixed,
  MapPin,
  Navigation,
  Phone,
  RefreshCw,
  Search,
  Store,
  Utensils,
} from 'lucide-react';
import { foodService } from '@/services/foodService';
import {
  CITY_PRESETS,
  fetchLiveNearbyRestaurants,
  geocodeLocation,
  getGoogleMapsDishSearchUrl,
  requestBrowserGps,
  type Coordinates,
  type LiveRestaurant,
} from '@/services/restaurantService';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { LiveMap } from '@/components/restaurant/LiveMap';
import { cn } from '@/lib/utils';

export function NearbyRestaurantsPage() {
  const { slug } = useParams();
  const allFoods = useMemo(() => foodService.getAllFoods(), []);
  const initialDish = slug ? foodService.getFoodBySlug(slug) : undefined;

  const [selectedDishSlug, setSelectedDishSlug] = useState(slug ?? '');
  const [locationLabel, setLocationLabel] = useState(
    initialDish?.state.includes('Maharashtra')
      ? 'Mumbai'
      : initialDish?.state.includes('Kerala')
        ? 'Kochi'
        : initialDish?.state.includes('West Bengal')
          ? 'Kolkata'
          : initialDish?.state.includes('Telangana')
            ? 'Hyderabad'
            : initialDish?.state.includes('Karnataka')
              ? 'Bengaluru'
              : 'Chennai'
  );
  const [coords, setCoords] = useState<Coordinates>(() => {
    const match = CITY_PRESETS.find((c) => c.label === locationLabel) ?? CITY_PRESETS[0];
    return { lat: match.lat, lon: match.lon };
  });
  const [locationInput, setLocationInput] = useState(locationLabel);
  const [radiusKm, setRadiusKm] = useState(3);
  const [onlyLikely, setOnlyLikely] = useState(false);

  const [restaurants, setRestaurants] = useState<LiveRestaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [locating, setLocating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [selectedPlace, setSelectedPlace] = useState<LiveRestaurant | null>(null);

  const activeDish = selectedDishSlug ? foodService.getFoodBySlug(selectedDishSlug) : undefined;

  // Fetch live nearby places from OpenStreetMap Overpass API
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setErrorMsg(null);
    setSelectedPlace(null);

    void fetchLiveNearbyRestaurants({
      coords,
      radiusKm,
      dish: activeDish,
      signal: controller.signal,
    })
      .then((results) => {
        if (!controller.signal.aborted) {
          setRestaurants(results);
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setRestaurants([]);
        setErrorMsg(
          err instanceof Error ? err.message : 'Something went wrong loading nearby places.'
        );
        setLoading(false);
      });

    return () => controller.abort();
  }, [coords, radiusKm, activeDish, reloadKey]);

  const handleSearchLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!locationInput.trim()) return;
    setLocating(true);
    setErrorMsg(null);
    const resolved = await geocodeLocation(locationInput);
    setLocating(false);
    if (!resolved) {
      setErrorMsg(`Could not find "${locationInput.trim()}". Try another city or neighbourhood.`);
      return;
    }
    setLocationLabel(resolved.label);
    setLocationInput(resolved.label);
    setCoords(resolved.coords);
  };

  const handleUseGps = async () => {
    setLocating(true);
    setErrorMsg(null);
    try {
      const gps = await requestBrowserGps();
      setLocationLabel(gps.label);
      setLocationInput(gps.label);
      setCoords(gps.coords);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not detect your location.');
    } finally {
      setLocating(false);
    }
  };

  const visiblePlaces = useMemo(() => {
    if (!onlyLikely || !activeDish) return restaurants;
    return restaurants.filter((r) => r.matchStatus === 'likely');
  }, [restaurants, onlyLikely, activeDish]);

  const likelyCount = useMemo(
    () => restaurants.filter((r) => r.matchStatus === 'likely').length,
    [restaurants]
  );

  const googleMapsSearchUrl = getGoogleMapsDishSearchUrl(activeDish?.name, locationLabel);

  return (
    <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 space-y-5">
      {/* Header */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to={activeDish ? `/food/${activeDish.slug}` : '/'}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6B675E] hover:text-[#1F4D3A]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to {activeDish ? activeDish.name : 'Discover'}
          </Link>

          <a
            href={googleMapsSearchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#1F4D3A]/30 bg-[#E8F0EC] px-3.5 py-1.5 text-xs font-semibold text-[#1F4D3A] hover:bg-[#D7E6DF] transition-colors"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Search live reviews on Google Maps
          </a>
        </div>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-2">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#2B2A27]">
              {activeDish ? `${activeDish.name} near ${locationLabel}` : `Restaurants near ${locationLabel}`}
            </h1>
            <p className="text-xs sm:text-sm text-[#6B675E] mt-0.5">
            </p>
          </div>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="rounded-2xl border border-[#DED5C2] bg-[#FFFDF8] p-3.5 sm:p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          {/* Dish picker */}
          <label className="md:col-span-3 space-y-1 text-xs font-medium text-[#6B675E]">
            <span>Dish</span>
            <select
              value={selectedDishSlug}
              onChange={(e) => {
                setSelectedDishSlug(e.target.value);
                setOnlyLikely(false);
              }}
              className="h-10 w-full rounded-xl border border-[#DED5C2] bg-[#F6F1E7] px-3 text-sm font-medium text-[#2B2A27] focus:border-[#1F4D3A] focus:outline-none"
            >
              <option value="">All dishes</option>
              {allFoods.map((f) => (
                <option key={f.id} value={f.slug}>
                  {f.name}
                </option>
              ))}
            </select>
          </label>

          {/* Real location search */}
          <form onSubmit={handleSearchLocation} className="md:col-span-5 space-y-1">
            <span className="block text-xs font-medium text-[#6B675E]">City or area</span>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#6B675E]" />
                <input
                  type="text"
                  value={locationInput}
                  onChange={(e) => setLocationInput(e.target.value)}
                  placeholder="Enter any city, area, or pincode..."
                  className="h-10 w-full rounded-xl border border-[#DED5C2] bg-[#F6F1E7] pl-9 pr-3 text-sm text-[#2B2A27] placeholder:text-[#6B675E] focus:border-[#1F4D3A] focus:outline-none"
                />
              </div>
              <Button type="submit" size="default" disabled={locating} className="shrink-0">
                Go
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={handleUseGps}
                disabled={locating}
                title="Use my current GPS location"
                aria-label="Use my current GPS location"
                className="h-10 w-10 rounded-xl shrink-0"
              >
                <LocateFixed className={cn('h-4 w-4 text-[#1F4D3A]', locating && 'animate-pulse')} />
              </Button>
            </div>
          </form>

          {/* Radius slider */}
          <label className="md:col-span-4 space-y-1 text-xs font-medium text-[#6B675E]">
            <span className="flex justify-between">
              <span>Search radius</span>
              <strong className="text-[#2B2A27]">{radiusKm} km</strong>
            </span>
            <div className="h-10 flex items-center px-1">
              <input
                type="range"
                min={1}
                max={10}
                value={radiusKm}
                onChange={(e) => setRadiusKm(Number(e.target.value))}
                className="w-full accent-[#1F4D3A] cursor-pointer"
              />
            </div>
          </label>
        </div>
      </div>

      {/* Real OpenStreetMap + Live Results */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Clean Interactive Live Map with Relocate & Clickable Pins */}
        <div className="lg:col-span-5 lg:sticky lg:top-20">
          <LiveMap
            center={coords}
            locationLabel={locationLabel}
            radiusKm={radiusKm}
            places={visiblePlaces}
            selectedPlace={selectedPlace}
            locating={locating}
            onSelectPlace={setSelectedPlace}
            onRelocate={() => void handleUseGps()}
          />
        </div>

        {/* Live Restaurant List */}
        <div className="lg:col-span-7 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-serif text-lg font-semibold text-[#2B2A27]">
              {loading
                ? 'Finding live places...'
                : `${visiblePlaces.length} live ${visiblePlaces.length === 1 ? 'place' : 'places'} within ${radiusKm} km`}
            </h2>

            {!loading && activeDish && likelyCount > 0 && (
              <button
                type="button"
                onClick={() => setOnlyLikely((prev) => !prev)}
                className={cn(
                  'rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer',
                  onlyLikely
                    ? 'border-[#1F4D3A] bg-[#1F4D3A] text-[#FFFDF8]'
                    : 'border-[#DED5C2] bg-[#FFFDF8] text-[#1F4D3A] hover:bg-[#E8F0EC]'
                )}
              >
                {onlyLikely ? `Showing likely matches (${likelyCount})` : `Filter likely matches (${likelyCount})`}
              </button>
            )}
          </div>

          {loading ? (
            <div className="space-y-3">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-28 rounded-2xl border border-[#DED5C2] bg-[#FFFDF8] animate-pulse p-4"
                />
              ))}
            </div>
          ) : errorMsg ? (
            <EmptyState
              icon={MapPin}
              title="Live lookup interrupted"
              description={errorMsg}
              actionLabel="Try again"
              onAction={() => setReloadKey((k) => k + 1)}
            />
          ) : visiblePlaces.length === 0 ? (
            <EmptyState
              icon={Store}
              title="No places found here"
              description={
                onlyLikely
                  ? 'No cuisine-tagged matches found in this radius. Try showing all nearby eateries or widening the radius.'
                  : 'Try expanding the search radius or picking a nearby city.'
              }
              actionLabel={onlyLikely ? 'Show all nearby' : 'Expand to 6 km'}
              onAction={() => {
                if (onlyLikely) setOnlyLikely(false);
                else setRadiusKm(6);
              }}
            />
          ) : (
            visiblePlaces.map((place) => {
              const isSelected = selectedPlace?.id === place.id;
              return (
                <article
                  key={place.id}
                  onClick={() => setSelectedPlace(place)}
                  className={cn(
                    'flex flex-col gap-3 rounded-2xl border bg-[#FFFDF8] p-4 transition-all cursor-pointer',
                    isSelected
                      ? 'border-[#1F4D3A] ring-2 ring-[#1F4D3A]/15 shadow-sm'
                      : 'border-[#DED5C2] hover:border-[#1F4D3A]/45'
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <h3 className="text-base font-semibold text-[#2B2A27] truncate">{place.name}</h3>
                      <p className="text-xs text-[#6B675E] truncate flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-[#B5573B]" />
                        {place.address}
                      </p>
                    </div>
                    <Badge variant="outline" className="shrink-0 font-semibold text-[#2B2A27]">
                      {place.distanceKm} km
                    </Badge>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {place.matchStatus === 'likely' ? (
                      <Badge variant="veg">
                        <CheckCircle2 className="h-3 w-3" />
                        Likely match{place.matchReason ? ` · ${place.matchReason}` : ''}
                      </Badge>
                    ) : (
                      <Badge variant="neutral">
                        <Utensils className="h-3 w-3" />
                        Nearby eatery
                      </Badge>
                    )}
                    {place.cuisineTags.slice(0, 3).map((tag) => (
                      <Badge key={tag} variant="outline">{tag}</Badge>
                    ))}
                  </div>

                  {(place.openingHours || place.phone) && (
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#6B675E]">
                      {place.openingHours && (
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {place.openingHours}
                        </span>
                      )}
                      {place.phone && (
                        <a
                          href={`tel:${place.phone}`}
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 hover:text-[#1F4D3A]"
                        >
                          <Phone className="h-3.5 w-3.5" />
                          {place.phone}
                        </a>
                      )}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#EFE9DC]">
                    <a
                      href={place.mapsSearchUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#1F4D3A] hover:underline"
                    >
                      Check reviews & menu
                      <ExternalLink className="h-3 w-3" />
                    </a>

                    <Button asChild size="sm" variant="outline" onClick={(e) => e.stopPropagation()}>
                      <a href={place.directionsUrl} target="_blank" rel="noopener noreferrer">
                        <Navigation className="h-3.5 w-3.5" />
                        Directions
                      </a>
                    </Button>
                  </div>
                </article>
              );
            })
          )}

          {!loading && errorMsg && (
            <div className="flex justify-center">
              <Button variant="ghost" size="sm" onClick={() => setReloadKey((k) => k + 1)}>
                <RefreshCw className="h-3.5 w-3.5" />
                Retry live search
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
