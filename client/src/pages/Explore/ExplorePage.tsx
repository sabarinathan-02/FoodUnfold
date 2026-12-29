import { useMemo, useState } from 'react';
import { Filter, Search, SlidersHorizontal, X } from 'lucide-react';
import { foodService } from '@/services/foodService';
import { FoodCard } from '@/components/food/FoodCard';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/ui/empty-state';
import { cn } from '@/lib/utils';
import type { DietaryType, TasteTag, TextureTag } from '@/types';

const CATEGORY_OPTIONS = ['Breakfast', 'Lunch', 'Dinner', 'Street Food', 'Snacks', 'Sweets'];
const TASTE_OPTIONS: TasteTag[] = ['Spicy', 'Tangy', 'Mild', 'Sweet', 'Savoury', 'Nutty', 'Aromatic', 'Refreshing'];
const TEXTURE_OPTIONS: TextureTag[] = ['Crispy', 'Soft', 'Fluffy', 'Chewy', 'Creamy', 'Crunchy', 'Silky', 'Spongy'];
const DIETARY_OPTIONS: Array<{ value: DietaryType; label: string }> = [
  { value: 'vegetarian', label: 'Vegetarian' },
  { value: 'vegan', label: 'Vegan' },
  { value: 'eggetarian', label: 'Eggetarian' },
  { value: 'non-vegetarian', label: 'Non-vegetarian' },
];
const TIME_OPTIONS = [
  { value: 0, label: 'Any time' },
  { value: 20, label: 'Under 20 min' },
  { value: 30, label: 'Under 30 min' },
  { value: 45, label: 'Under 45 min' },
];

export function ExplorePage() {
  const { regions, cuisines, ingredients } = useMemo(() => foodService.getFilterOptions(), []);

  const [query, setQuery] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedRegions, setSelectedRegions] = useState<string[]>([]);
  const [selectedCuisines, setSelectedCuisines] = useState<string[]>([]);
  const [selectedTastes, setSelectedTastes] = useState<TasteTag[]>([]);
  const [selectedTextures, setSelectedTextures] = useState<TextureTag[]>([]);
  const [selectedDietary, setSelectedDietary] = useState<DietaryType[]>([]);
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([]);
  const [maxPrepMinutes, setMaxPrepMinutes] = useState<number>(0);
  const [sortBy, setSortBy] = useState<'popular' | 'quickest' | 'name-asc' | 'spice-desc' | 'spice-asc'>('popular');
  const [filtersOpen, setFiltersOpen] = useState(false);

  const toggleItem = <T extends string>(list: T[], setList: (next: T[]) => void, value: T) => {
    setList(list.includes(value) ? list.filter((i) => i !== value) : [...list, value]);
  };

  const clearAll = () => {
    setQuery('');
    setSelectedCategories([]);
    setSelectedRegions([]);
    setSelectedCuisines([]);
    setSelectedTastes([]);
    setSelectedTextures([]);
    setSelectedDietary([]);
    setSelectedIngredients([]);
    setMaxPrepMinutes(0);
    setSortBy('popular');
  };

  const activeFilterCount =
    selectedCategories.length +
    selectedRegions.length +
    selectedCuisines.length +
    selectedTastes.length +
    selectedTextures.length +
    selectedDietary.length +
    selectedIngredients.length +
    (maxPrepMinutes > 0 ? 1 : 0);

  const results = useMemo(
    () =>
      foodService.filterFoods({
        query,
        categories: selectedCategories,
        regions: selectedRegions,
        cuisines: selectedCuisines,
        tastes: selectedTastes,
        textures: selectedTextures,
        dietary: selectedDietary,
        ingredients: selectedIngredients,
        maxPrepMinutes: maxPrepMinutes || undefined,
        sortBy,
      }),
    [
      query,
      selectedCategories,
      selectedRegions,
      selectedCuisines,
      selectedTastes,
      selectedTextures,
      selectedDietary,
      selectedIngredients,
      maxPrepMinutes,
      sortBy,
    ]
  );

  return (
    <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 space-y-5">
      {/* Header row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl sm:text-[28px] font-semibold tracking-tight text-[#2B2A27]">
            Explore dishes
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setFiltersOpen((o) => !o)}
            className="lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
          </Button>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            aria-label="Sort dishes"
            className="h-9 rounded-lg border border-[#DED5C2] bg-[#FFFDF8] px-3 text-xs sm:text-sm font-medium text-[#2B2A27] focus:border-[#1F4D3A] focus:outline-none"
          >
            <option value="popular">Sort: Popular</option>
            <option value="quickest">Sort: Quickest</option>
            <option value="name-asc">Sort: A – Z</option>
            <option value="spice-desc">Sort: Spiciest first</option>
            <option value="spice-asc">Sort: Mildest first</option>
          </select>
        </div>
      </div>

      {/* Search bar */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#6B675E]" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter by dish name, ingredient, or regional style..."
          className="h-11 w-full rounded-xl border border-[#DED5C2] bg-[#FFFDF8] pl-10 pr-4 text-sm text-[#2B2A27] placeholder:text-[#6B675E] focus:border-[#1F4D3A] focus:outline-none focus:ring-2 focus:ring-[#1F4D3A]/15"
        />
      </div>

      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Compact Collapsible Filter Panel */}
        <aside
          className={cn(
            'w-full lg:w-[270px] shrink-0 rounded-2xl border border-[#DED5C2] bg-[#FFFDF8] p-4 space-y-4',
            filtersOpen ? 'block' : 'hidden lg:block'
          )}
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2B2A27]">
              <Filter className="h-4 w-4 text-[#1F4D3A]" />
              Filters
            </span>
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={clearAll}
                className="text-xs font-medium text-[#B5573B] hover:underline cursor-pointer"
              >
                Clear all
              </button>
            )}
          </div>

          <FilterGroup title="Dietary">
            {DIETARY_OPTIONS.map((opt) => (
              <FilterChip
                key={opt.value}
                active={selectedDietary.includes(opt.value)}
                onClick={() => toggleItem(selectedDietary, setSelectedDietary, opt.value)}
              >
                {opt.label}
              </FilterChip>
            ))}
          </FilterGroup>

          <FilterGroup title="Category">
            {CATEGORY_OPTIONS.map((cat) => (
              <FilterChip
                key={cat}
                active={selectedCategories.includes(cat)}
                onClick={() => toggleItem(selectedCategories, setSelectedCategories, cat)}
              >
                {cat}
              </FilterChip>
            ))}
          </FilterGroup>

          <FilterGroup title="Region">
            {regions.map((reg) => (
              <FilterChip
                key={reg}
                active={selectedRegions.includes(reg)}
                onClick={() => toggleItem(selectedRegions, setSelectedRegions, reg)}
              >
                {reg}
              </FilterChip>
            ))}
          </FilterGroup>

          <FilterGroup title="Taste">
            {TASTE_OPTIONS.map((taste) => (
              <FilterChip
                key={taste}
                active={selectedTastes.includes(taste)}
                onClick={() => toggleItem(selectedTastes, setSelectedTastes, taste)}
              >
                {taste}
              </FilterChip>
            ))}
          </FilterGroup>

          <FilterGroup title="Texture">
            {TEXTURE_OPTIONS.map((tex) => (
              <FilterChip
                key={tex}
                active={selectedTextures.includes(tex)}
                onClick={() => toggleItem(selectedTextures, setSelectedTextures, tex)}
              >
                {tex}
              </FilterChip>
            ))}
          </FilterGroup>

          <FilterGroup title="Cuisine">
            {cuisines.map((c) => (
              <FilterChip
                key={c}
                active={selectedCuisines.includes(c)}
                onClick={() => toggleItem(selectedCuisines, setSelectedCuisines, c)}
              >
                {c}
              </FilterChip>
            ))}
          </FilterGroup>

          <FilterGroup title="Preparation time">
            {TIME_OPTIONS.map((t) => (
              <FilterChip
                key={t.value}
                active={maxPrepMinutes === t.value}
                onClick={() => setMaxPrepMinutes(t.value)}
              >
                {t.label}
              </FilterChip>
            ))}
          </FilterGroup>

          <FilterGroup title="Key ingredients">
            {ingredients.map((ing) => (
              <FilterChip
                key={ing}
                active={selectedIngredients.includes(ing)}
                onClick={() => toggleItem(selectedIngredients, setSelectedIngredients, ing)}
              >
                {ing}
              </FilterChip>
            ))}
          </FilterGroup>
        </aside>

        {/* Main Results Grid */}
        <div className="flex-1 min-w-0 space-y-3.5 w-full">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-[#6B675E]">
              Showing <span className="font-semibold text-[#2B2A27]">{results.length}</span>{' '}
              {results.length === 1 ? 'dish' : 'dishes'}
            </p>
            {activeFilterCount > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                {selectedDietary.map((d) => (
                  <ActivePill key={d} label={d} onRemove={() => toggleItem(selectedDietary, setSelectedDietary, d)} />
                ))}
                {selectedCategories.map((c) => (
                  <ActivePill key={c} label={c} onRemove={() => toggleItem(selectedCategories, setSelectedCategories, c)} />
                ))}
                {selectedRegions.map((r) => (
                  <ActivePill key={r} label={r} onRemove={() => toggleItem(selectedRegions, setSelectedRegions, r)} />
                ))}
                {selectedTastes.map((t) => (
                  <ActivePill key={t} label={t} onRemove={() => toggleItem(selectedTastes, setSelectedTastes, t)} />
                ))}
                {selectedTextures.map((t) => (
                  <ActivePill key={t} label={t} onRemove={() => toggleItem(selectedTextures, setSelectedTextures, t)} />
                ))}
                {selectedCuisines.map((c) => (
                  <ActivePill key={c} label={c} onRemove={() => toggleItem(selectedCuisines, setSelectedCuisines, c)} />
                ))}
                {selectedIngredients.map((i) => (
                  <ActivePill key={i} label={i} onRemove={() => toggleItem(selectedIngredients, setSelectedIngredients, i)} />
                ))}
                {maxPrepMinutes > 0 && (
                  <ActivePill label={`≤ ${maxPrepMinutes} min`} onRemove={() => setMaxPrepMinutes(0)} />
                )}
              </div>
            )}
          </div>

          {results.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No dishes match this combination"
              description="Try removing a filter or widening the preparation time to discover more foods."
              actionLabel="Clear all filters"
              onAction={clearAll}
            />
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
              {results.map((food) => (
                <FoodCard key={food.id} food={food} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2 border-t border-[#EFE9DC] pt-3 first:border-t-0 first:pt-0">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6B675E]">{title}</h3>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'rounded-full border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer capitalize',
        active
          ? 'border-[#1F4D3A] bg-[#1F4D3A] text-[#FFFDF8]'
          : 'border-[#DED5C2] bg-[#F6F1E7]/70 text-[#2B2A27] hover:border-[#1F4D3A]/45'
      )}
    >
      {children}
    </button>
  );
}

function ActivePill({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <Badge variant="default" className="pr-1 capitalize">
      {label}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${label} filter`}
        className="rounded-full p-0.5 hover:bg-[#1F4D3A]/15 cursor-pointer"
      >
        <X className="h-3 w-3" />
      </button>
    </Badge>
  );
}
