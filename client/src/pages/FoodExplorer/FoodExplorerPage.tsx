import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  Check,
  EyeOff,
  RefreshCw,
  Shuffle,
  Sparkles,
  ThumbsUp,
} from 'lucide-react';
import { useAppState } from '@/context/AppStateContext';
import { getRecommendations } from '@/services/recommendationService';
import { SafeFoodImage } from '@/components/ui/safe-image';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { DietaryType, Food, TasteTag, TextureTag } from '@/types';

const TASTE_TAGS: TasteTag[] = ['Spicy', 'Tangy', 'Mild', 'Sweet', 'Savoury', 'Nutty', 'Aromatic', 'Refreshing'];
const TEXTURE_TAGS: TextureTag[] = ['Crispy', 'Soft', 'Fluffy', 'Chewy', 'Creamy', 'Crunchy', 'Silky', 'Spongy'];
const CUISINE_TAGS = ['South Indian', 'Kerala', 'Chettinad', 'Andhra', 'Tamil Nadu Street Food', 'Maharashtrian', 'Indian Street Food', 'Gujarati', 'Rajasthani', 'Bengali', 'North Indian', 'Hyderabadi'];
const DIETARY_TAGS: Array<{ value: DietaryType; label: string }> = [
  { value: 'vegetarian', label: 'Vegetarian' },
  { value: 'vegan', label: 'Vegan' },
  { value: 'eggetarian', label: 'Eggetarian' },
  { value: 'non-vegetarian', label: 'Non-vegetarian' },
];
const INGREDIENT_CHIPS = ['Coconut', 'Curry leaves', 'Black pepper', 'Tamarind', 'Jaggery', 'Ghee', 'Peanuts', 'Potatoes'];

export function FoodExplorerPage() {
  const {
    preferences,
    updatePreferences,
    savedFoodIds,
    triedFoodIds,
    knownFoodIds,
    dismissedFoodIds,
    toggleSaveFood,
    toggleTriedFood,
    markKnown,
    markNotInterested,
    resetFeedback,
  } = useAppState();

  const [mode, setMode] = useState<'default' | 'similar' | 'different'>('default');
  const [anchorFood, setAnchorFood] = useState<Food | undefined>(undefined);
  const [showControls, setShowControls] = useState(true);

  const toggleArr = <T extends string>(arr: T[], item: T): T[] =>
    arr.includes(item) ? arr.filter((i) => i !== item) : [...arr, item];

  const recommendations = useMemo(
    () =>
      getRecommendations(preferences, {
        triedIds: triedFoodIds,
        knownIds: knownFoodIds,
        dismissedIds: dismissedFoodIds,
        mode,
        anchorFood,
        limit: 8,
      }),
    [preferences, triedFoodIds, knownFoodIds, dismissedFoodIds, mode, anchorFood]
  );

  return (
    <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8 pt-5 sm:pt-7 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#B5573B]">
            <Sparkles className="h-3.5 w-3.5" />
            Personalized Discovery
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#2B2A27] mt-0.5">
            For You
          </h1>
          <p className="text-sm text-[#6B675E] mt-0.5">
            Dishes tuned to your tastes and textures.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowControls((s) => !s)}>
            {showControls ? 'Hide tastes' : 'Edit tastes'}
          </Button>
          {(dismissedFoodIds.length > 0 || knownFoodIds.length > 0 || mode !== 'default') && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setMode('default');
                setAnchorFood(undefined);
                resetFeedback();
              }}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Reset feedback
            </Button>
          )}
        </div>
      </div>

      {/* Preference Editor Panel */}
      {showControls && (
        <section className="rounded-2xl border border-[#DED5C2] bg-[#FFFDF8] p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <PrefGroup title="Taste preferences">
              {TASTE_TAGS.map((t) => (
                <PrefChip
                  key={t}
                  active={preferences.tastePreferences.includes(t)}
                  onClick={() => updatePreferences({ tastePreferences: toggleArr(preferences.tastePreferences, t) })}
                >
                  {t}
                </PrefChip>
              ))}
            </PrefGroup>

            <PrefGroup title="Texture preferences">
              {TEXTURE_TAGS.map((t) => (
                <PrefChip
                  key={t}
                  active={preferences.texturePreferences.includes(t)}
                  onClick={() => updatePreferences({ texturePreferences: toggleArr(preferences.texturePreferences, t) })}
                >
                  {t}
                </PrefChip>
              ))}
            </PrefGroup>

            <PrefGroup title="Dietary">
              {DIETARY_TAGS.map((d) => (
                <PrefChip
                  key={d.value}
                  active={preferences.dietary.includes(d.value)}
                  onClick={() => updatePreferences({ dietary: toggleArr(preferences.dietary, d.value) })}
                >
                  {d.label}
                </PrefChip>
              ))}
            </PrefGroup>

            <PrefGroup title="Favourite cuisines">
              {CUISINE_TAGS.map((c) => (
                <PrefChip
                  key={c}
                  active={preferences.favouriteCuisines.includes(c)}
                  onClick={() => updatePreferences({ favouriteCuisines: toggleArr(preferences.favouriteCuisines, c) })}
                >
                  {c}
                </PrefChip>
              ))}
            </PrefGroup>

            <PrefGroup title="Ingredients you enjoy">
              {INGREDIENT_CHIPS.map((ing) => (
                <PrefChip
                  key={ing}
                  active={preferences.favouriteIngredients.includes(ing)}
                  onClick={() =>
                    updatePreferences({ favouriteIngredients: toggleArr(preferences.favouriteIngredients, ing) })
                  }
                >
                  {ing}
                </PrefChip>
              ))}
            </PrefGroup>

            <PrefGroup title="Familiarity vs novelty">
              {(['familiar', 'balanced', 'adventurous'] as const).map((level) => (
                <PrefChip
                  key={level}
                  active={preferences.familiarityMode === level}
                  onClick={() => updatePreferences({ familiarityMode: level })}
                >
                  {level}
                </PrefChip>
              ))}
            </PrefGroup>
          </div>
        </section>
      )}

      {/* Active Mode Notice */}
      {mode !== 'default' && anchorFood && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#1F4D3A]/30 bg-[#E8F0EC] px-4 py-2.5 text-sm text-[#1F4D3A]">
          <span>
            Showing dishes <strong>{mode === 'similar' ? 'similar to' : 'different from'}</strong>{' '}
            {anchorFood.name}.
          </span>
          <button
            type="button"
            onClick={() => {
              setMode('default');
              setAnchorFood(undefined);
            }}
            className="text-xs font-semibold underline cursor-pointer"
          >
            Back to your matches
          </button>
        </div>
      )}

      {/* Recommendation Cards with Explanations & Feedback */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {recommendations.map(({ food, reason }) => {
          const isSaved = savedFoodIds.includes(food.id);
          const isTried = triedFoodIds.includes(food.id);
          return (
            <article
              key={food.id}
              className="flex flex-col sm:flex-row gap-4 rounded-2xl border border-[#DED5C2] bg-[#FFFDF8] p-3.5 transition-colors hover:border-[#1F4D3A]/45"
            >
              <Link to={`/food/${food.slug}`} className="relative sm:w-44 shrink-0 overflow-hidden rounded-xl">
                <SafeFoodImage src={food.image} alt={food.name} aspectClass="aspect-[4/3] sm:h-full" />
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    toggleSaveFood(food.id, food.name);
                  }}
                  aria-label={isSaved ? `Unsave ${food.name}` : `Save ${food.name}`}
                  className={cn(
                    'absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full border transition-all cursor-pointer backdrop-blur-[2px]',
                    isSaved
                      ? 'border-[#1F4D3A] bg-[#1F4D3A] text-[#FFFDF8]'
                      : 'border-[#DED5C2]/80 bg-[#FFFDF8]/92 text-[#2B2A27] hover:bg-[#FFFDF8] hover:text-[#1F4D3A]'
                  )}
                >
                  <Bookmark className={cn('h-3.5 w-3.5', isSaved && 'fill-current')} />
                </button>
              </Link>

              <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <Link to={`/food/${food.slug}`} className="hover:text-[#1F4D3A]">
                      <h2 className="text-base font-semibold text-[#2B2A27]">{food.name}</h2>
                      <p className="text-xs text-[#6B675E]">{food.region} · {food.cuisine}</p>
                    </Link>
                    <Badge variant={food.dietaryType === 'vegetarian' || food.dietaryType === 'vegan' ? 'veg' : 'nonveg'} className="capitalize shrink-0">
                      {food.dietaryType}
                    </Badge>
                  </div>

                  <p className="text-xs font-medium text-[#1F4D3A] bg-[#E8F0EC]/75 rounded-lg px-2.5 py-1.5">
                    {reason}
                  </p>

                  <div className="flex flex-wrap gap-1 pt-0.5">
                    {food.taste.slice(0, 2).map((t) => <Badge key={t} variant="outline">{t}</Badge>)}
                    {food.texture.slice(0, 2).map((t) => <Badge key={t} variant="neutral">{t}</Badge>)}
                  </div>
                </div>

                {/* Feedback Controls */}
                <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#EFE9DC]">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('similar');
                      setAnchorFood(food);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#DED5C2] px-2 py-1 text-[11px] font-medium text-[#2B2A27] hover:bg-[#EFE9DC] cursor-pointer"
                  >
                    <ThumbsUp className="h-3 w-3" />
                    Similar
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('different');
                      setAnchorFood(food);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#DED5C2] px-2 py-1 text-[11px] font-medium text-[#2B2A27] hover:bg-[#EFE9DC] cursor-pointer"
                  >
                    <Shuffle className="h-3 w-3" />
                    Different
                  </button>
                  <button
                    type="button"
                    onClick={() => markKnown(food.id, food.name)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#DED5C2] px-2 py-1 text-[11px] font-medium text-[#6B675E] hover:bg-[#EFE9DC] cursor-pointer"
                  >
                    Know this
                  </button>
                  <button
                    type="button"
                    onClick={() => markNotInterested(food.id, food.name)}
                    aria-label={`Not interested in ${food.name}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#DED5C2] px-2 py-1 text-[11px] font-medium text-[#6B675E] hover:text-[#9E2F2F] hover:bg-[#F9E7E5] cursor-pointer"
                  >
                    <EyeOff className="h-3 w-3" />
                    Skip
                  </button>
                  <div className="ml-auto flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => toggleTriedFood(food.id, food.name)}
                      aria-label={isTried ? `Unmark ${food.name} as tried` : `Mark ${food.name} as tried`}
                      className={cn(
                        'rounded-full p-1.5 border cursor-pointer transition-colors',
                        isTried
                          ? 'border-[#1F4D3A] bg-[#1F4D3A] text-[#FFFDF8]'
                          : 'border-[#DED5C2] text-[#6B675E] hover:border-[#1F4D3A]'
                      )}
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}

function PrefGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <h2 className="text-xs font-semibold uppercase tracking-wider text-[#6B675E]">{title}</h2>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
}

function PrefChip({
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
        'rounded-full border px-2.5 py-1 text-xs font-medium capitalize transition-colors cursor-pointer',
        active
          ? 'border-[#1F4D3A] bg-[#1F4D3A] text-[#FFFDF8]'
          : 'border-[#DED5C2] bg-[#F6F1E7] text-[#2B2A27] hover:border-[#1F4D3A]/45'
      )}
    >
      {children}
    </button>
  );
}
