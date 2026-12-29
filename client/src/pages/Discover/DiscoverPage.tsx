import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, RotateCw, Search, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import { foodService } from '@/services/foodService';
import { getRecommendations } from '@/services/recommendationService';
import { searchFoods } from '@/services/searchService';
import { useAppState } from '@/context/AppStateContext';
import { FoodCard } from '@/components/food/FoodCard';
import { SearchAutocomplete } from '@/components/search/SearchAutocomplete';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { cn } from '@/lib/utils';

const PRIMARY_FILTERS = [
  'All',
  'Breakfast',
  'Lunch',
  'Dinner',
  'Street Food',
  'Snacks',
  'Vegetarian',
  'Non-vegetarian',
  'Sweets',
  'Spicy',
  'Tamil Nadu',
  'Kerala',
];

const QUICK_PROMPTS = [
  'Something crispy and spicy',
  'Vegetarian breakfast under 30 minutes',
  'Mumbai street food',
  'Bengali sweet',
  'Foods made with coconut',
];

export function DiscoverPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeQuery = (searchParams.get('q') ?? '').trim();
  const { preferences, triedFoodIds, knownFoodIds, dismissedFoodIds, recentlyExploredIds, recordSearch } =
    useAppState();
  const [searchInput, setSearchInput] = useState(activeQuery);
  const [activeCategory, setActiveCategory] = useState('All');
  const [showAllDishes, setShowAllDishes] = useState(false);

  // Sync input when URL ?q= changes (e.g. from Navbar quick search or browser back/forward)
  useEffect(() => {
    setSearchInput(activeQuery);
  }, [activeQuery]);

  // Live query filters cards directly below as you type (no separate search page)
  const liveQuery = searchInput.trim();

  const { results: searchMatches, interpretation } = useMemo(
    () => searchFoods(liveQuery),
    [liveQuery]
  );

  const filteredFoods = useMemo(() => {
    const categoryFoods = foodService.filterFoods({
      categories: activeCategory === 'All' ? [] : [activeCategory],
      sortBy: 'popular',
    });

    if (!liveQuery) return categoryFoods;

    const categoryIds = new Set(categoryFoods.map((f) => f.id));
    return searchMatches.filter((f) => categoryIds.has(f.id));
  }, [activeCategory, liveQuery, searchMatches]);

  const hasInterpretationChips =
    liveQuery.length > 0 &&
    (interpretation.detectedTastes.length > 0 ||
      interpretation.detectedTextures.length > 0 ||
      interpretation.detectedRegions.length > 0 ||
      interpretation.detectedDietary.length > 0 ||
      interpretation.detectedOccasions.length > 0 ||
      interpretation.detectedIngredients.length > 0 ||
      Boolean(interpretation.maxMinutes) ||
      Boolean(interpretation.similarTo));

  const visibleGridFoods = showAllDishes ? filteredFoods : filteredFoods.slice(0, 12);

  const pickedForYou = useMemo(
    () =>
      getRecommendations(preferences, {
        triedIds: triedFoodIds,
        knownIds: knownFoodIds,
        dismissedIds: dismissedFoodIds,
        limit: 4,
      }),
    [preferences, triedFoodIds, knownFoodIds, dismissedFoodIds]
  );

  const tamilNaduFavs = useMemo(() => foodService.getFoodsByFeatured('tamil-nadu').slice(0, 4), []);
  const regionalFavs = useMemo(() => foodService.getFoodsByFeatured('regional-favourites').slice(0, 4), []);
  const newToTry = useMemo(() => foodService.getFoodsByFeatured('new-to-try').slice(0, 4), []);
  const recentFoods = useMemo(
    () =>
      recentlyExploredIds
        .map((id) => foodService.getFoodById(id))
        .filter((f): f is NonNullable<typeof f> => Boolean(f))
        .slice(0, 4),
    [recentlyExploredIds]
  );

  const handleSearch = (query: string) => {
    const q = query.trim();
    setShowAllDishes(false);
    if (!q) {
      setSearchParams({});
      return;
    }
    recordSearch(q);
    setSearchInput(q);
    setSearchParams({ q });
  };

  const handleSearchInputChange = (next: string) => {
    setSearchInput(next);
    if (!next.trim() && activeQuery) {
      setSearchParams({});
    }
  };

  const handlePromptClick = (prompt: string) => {
    handleSearch(prompt);
  };

  const clearSearch = () => {
    setSearchInput('');
    setSearchParams({});
  };

  const handleSurpriseMe = () => {
    const pick = foodService.getSurpriseFood();
    navigate(`/food/${pick.slug}`);
  };

  return (
    <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 pt-4 sm:pt-5 space-y-7">
      {/* Compact Search Header — Food First, Zero Giant Hero */}
      <section aria-label="Search and quick filters" className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
          <SearchAutocomplete
            variant="hero"
            value={searchInput}
            onChange={handleSearchInputChange}
            onSubmitQuery={handleSearch}
            placeholder="Search dishes, ingredients, cuisines or regions..."
            ariaLabel="Search dishes, ingredients, cuisines or regions"
          />

          <div className="flex items-center gap-2 shrink-0">
            <Button
              type="button"
              onClick={handleSurpriseMe}
              variant="accent"
              size="lg"
              className="flex-1 sm:flex-none rounded-2xl h-12 px-4"
            >
              <RotateCw className="h-4 w-4" />
              Surprise me
            </Button>
          </div>
        </div>

        {/* Subtle Natural-language example prompts */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar text-xs">
          <span className="shrink-0 text-[#6B675E] font-medium">Try:</span>
          {QUICK_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => handlePromptClick(prompt)}
              className="shrink-0 rounded-full border border-dashed border-[#C9BFA8] bg-[#FFFDF8]/70 px-3 py-1 text-[#6B675E] hover:border-[#1F4D3A] hover:text-[#1F4D3A] transition-colors cursor-pointer"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Horizontal Category Filter Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1 pb-0.5">
          {PRIMARY_FILTERS.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setActiveCategory(cat);
                  setShowAllDishes(false);
                }}
                className={cn(
                  'shrink-0 rounded-full px-3.5 py-1.5 text-xs sm:text-[13px] font-medium transition-colors cursor-pointer border',
                  active
                    ? 'border-[#1F4D3A] bg-[#1F4D3A] text-[#FFFDF8]'
                    : 'border-[#DED5C2] bg-[#FFFDF8] text-[#2B2A27] hover:border-[#1F4D3A]/40 hover:bg-[#EFE9DC]/60'
                )}
              >
                {cat}
              </button>
            );
          })}
          <Link
            to="/explore"
            className="shrink-0 inline-flex items-center gap-1 rounded-full border border-[#DED5C2] bg-[#EFE9DC]/70 px-3.5 py-1.5 text-xs sm:text-[13px] font-medium text-[#1F4D3A] hover:bg-[#E8F0EC] transition-colors"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            More
          </Link>
        </div>
      </section>

      {/* Smart Search Interpretation Chips (inline on Discover) */}
      {hasInterpretationChips && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#DED5C2] bg-[#FFFDF8] px-3.5 py-2.5 text-xs">
          <span className="inline-flex items-center gap-1 font-semibold text-[#1F4D3A]">
            <Sparkles className="h-3.5 w-3.5" />
            Understood as:
          </span>
          {interpretation.similarTo && <Badge variant="accent">Similar to: {interpretation.similarTo}</Badge>}
          {interpretation.detectedTastes.map((t) => <Badge key={t} variant="default">{t}</Badge>)}
          {interpretation.detectedTextures.map((t) => <Badge key={t} variant="neutral">{t}</Badge>)}
          {interpretation.detectedRegions.map((r) => <Badge key={r} variant="outline">{r}</Badge>)}
          {interpretation.detectedDietary.map((d) => <Badge key={d} variant="veg" className="capitalize">{d}</Badge>)}
          {interpretation.detectedOccasions.map((o) => <Badge key={o} variant="neutral" className="capitalize">{o}</Badge>)}
          {interpretation.detectedIngredients.map((i) => <Badge key={i} variant="outline" className="capitalize">Ingredient: {i}</Badge>)}
          {interpretation.maxMinutes && <Badge variant="accent">≤ {interpretation.maxMinutes} min</Badge>}
        </div>
      )}

      {/* Primary Visual Food Discovery Grid */}
      <section aria-labelledby="discover-grid-heading" className="space-y-3.5">
        <div className="flex items-baseline justify-between gap-4">
          <div className="flex flex-wrap items-baseline gap-2.5">
            <h1 id="discover-grid-heading" className="font-serif text-xl sm:text-2xl font-semibold tracking-tight text-[#2B2A27]">
              {liveQuery
                ? `Results for "${liveQuery}"`
                : activeCategory === 'All'
                  ? 'Discover dishes'
                  : activeCategory}
            </h1>
            <span className="text-xs sm:text-sm text-[#6B675E]">
              {filteredFoods.length} {filteredFoods.length === 1 ? 'dish' : 'dishes'}
            </span>
            {liveQuery && (
              <button
                type="button"
                onClick={clearSearch}
                className="inline-flex items-center gap-1 rounded-full bg-[#EFE9DC] px-2.5 py-0.5 text-xs font-medium text-[#2B2A27] hover:bg-[#DED5C2] transition-colors cursor-pointer"
              >
                <X className="h-3 w-3" />
                Clear search
              </button>
            )}
          </div>
        </div>

        {visibleGridFoods.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No matching dishes"
            description={
              liveQuery
                ? `No dishes matched "${liveQuery}"${activeCategory !== 'All' ? ` in ${activeCategory}` : ''}. Try broader words like "crispy", "coconut", or "Tamil Nadu".`
                : `We don't have any dishes tagged "${activeCategory}" yet.`
            }
            actionLabel={liveQuery ? 'Clear search' : 'Show all dishes'}
            onAction={() => {
              clearSearch();
              setActiveCategory('All');
            }}
          />
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {visibleGridFoods.map((food, idx) => (
                <FoodCard key={food.id} food={food} priority={idx < 8} />
              ))}
            </div>

            {filteredFoods.length > 12 && (
              <div className="flex justify-center pt-1">
                <Button
                  variant="outline"
                  onClick={() => setShowAllDishes((prev) => !prev)}
                  className="rounded-full px-6"
                >
                  {showAllDishes ? 'Show fewer dishes' : `Show all ${filteredFoods.length} dishes`}
                </Button>
              </div>
            )}
          </>
        )}
      </section>

      {/* Compact Secondary Discovery Shelves */}
      {activeCategory === 'All' && !liveQuery && (
        <div className="space-y-8 pt-2">
          {/* Picked for you */}
          <section aria-labelledby="picked-heading" className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#B5573B]" />
                <h2 id="picked-heading" className="font-serif text-lg sm:text-xl font-semibold text-[#2B2A27]">
                  Picked for you
                </h2>
              </div>
              <Link
                to="/for-you"
                className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-[#1F4D3A] hover:underline"
              >
                Tune tastes
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
              {pickedForYou.map(({ food }) => (
                <FoodCard key={food.id} food={food} />
              ))}
            </div>
          </section>

          {/* Popular in Tamil Nadu */}
          <section aria-labelledby="tn-heading" className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 id="tn-heading" className="font-serif text-lg sm:text-xl font-semibold text-[#2B2A27]">
                Popular in Tamil Nadu
              </h2>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('Tamil Nadu');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-[#1F4D3A] hover:underline cursor-pointer"
              >
                See all
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
              {tamilNaduFavs.map((food) => (
                <FoodCard key={food.id} food={food} />
              ))}
            </div>
          </section>

          {/* Discover regional favourites */}
          <section aria-labelledby="regional-heading" className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 id="regional-heading" className="font-serif text-lg sm:text-xl font-semibold text-[#2B2A27]">
                Discover regional favourites
              </h2>
              <Link
                to="/explore"
                className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-[#1F4D3A] hover:underline"
              >
                Explore regions
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
              {regionalFavs.map((food) => (
                <FoodCard key={food.id} food={food} />
              ))}
            </div>
          </section>

          {/* Something new to try */}
          <section aria-labelledby="new-heading" className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 id="new-heading" className="font-serif text-lg sm:text-xl font-semibold text-[#2B2A27]">
                Something new to try
              </h2>
              <button
                type="button"
                onClick={handleSurpriseMe}
                className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-[#B5573B] hover:underline cursor-pointer"
              >
                Surprise me
                <RotateCw className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
              {newToTry.map((food) => (
                <FoodCard key={food.id} food={food} />
              ))}
            </div>
          </section>

          {/* Recently explored */}
          {recentFoods.length > 0 && (
            <section aria-labelledby="recent-heading" className="space-y-3">
              <h2 id="recent-heading" className="font-serif text-lg sm:text-xl font-semibold text-[#2B2A27]">
                Recently explored
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
                {recentFoods.map((food) => (
                  <FoodCard key={food.id} food={food} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
