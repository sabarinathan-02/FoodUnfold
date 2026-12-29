import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  ChefHat,
  ChevronDown,
  Circle,
  Clock,
  Flame,
  FolderPlus,
  Layers,
  MapPin,
  Sparkles,
  Utensils,
} from 'lucide-react';
import { foodService } from '@/services/foodService';
import { useAppState } from '@/context/AppStateContext';
import { SafeFoodImage } from '@/components/ui/safe-image';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FoodCard } from '@/components/food/FoodCard';
import { IngredientChip } from '@/components/food/IngredientChip';
import { VarietyCard } from '@/components/food/VarietyCard';
import { SaveToCollectionDialog } from '@/components/food/SaveToCollectionDialog';
import { EmptyState } from '@/components/ui/empty-state';
import { cn, formatMinutes } from '@/lib/utils';

export function FoodDetailPage() {
  const { slug = '' } = useParams();
  const food = foodService.getFoodBySlug(slug);
  const { savedFoodIds, triedFoodIds, toggleSaveFood, toggleTriedFood, recordExplored } = useAppState();
  const [storyExpanded, setStoryExpanded] = useState(false);

  useEffect(() => {
    if (food) {
      recordExplored(food.id);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [food, recordExplored]);

  if (!food) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <EmptyState
          icon={Utensils}
          title="Dish not found"
          description="We couldn't find that dish in the FoodUnfold catalogue."
          actionLabel="Back to Discover"
          onAction={() => window.history.back()}
        />
      </div>
    );
  }

  const isSaved = savedFoodIds.includes(food.id);
  const isTried = triedFoodIds.includes(food.id);
  const relatedFoods = foodService.getRelatedFoods(food);
  const isVeg = food.dietaryType === 'vegetarian' || food.dietaryType === 'vegan';
  const normalizeLoc = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  const locationLabel =
    normalizeLoc(food.region) === normalizeLoc(food.state)
      ? food.region
      : `${food.region}, ${food.state}`;

  return (
    <div className="mx-auto max-w-[1160px] px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 space-y-8">
      {/* Breadcrumb back link */}
      <div className="flex items-center justify-between gap-2">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6B675E] hover:text-[#1F4D3A] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Discover
        </Link>
        <Badge variant={isVeg ? 'veg' : 'nonveg'} className="capitalize">
          {food.dietaryType}
        </Badge>
      </div>

      {/* Top Hero Split — Crisp Food Image + Core Actions */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        <div className="lg:col-span-6 space-y-2.5">
          <div className="relative overflow-hidden rounded-3xl border border-[#DED5C2] bg-[#FFFDF8]">
            <SafeFoodImage src={food.image} alt={food.imageAlt} aspectClass="aspect-[4/3]" priority />

            {/* Top-right save icon */}
            <button
              type="button"
              onClick={() => toggleSaveFood(food.id, food.name)}
              aria-label={isSaved ? `Unsave ${food.name}` : `Save ${food.name}`}
              title={isSaved ? 'Saved' : 'Save dish'}
              className={cn(
                'absolute right-3.5 top-3.5 flex h-10 w-10 items-center justify-center rounded-full border shadow-sm transition-all cursor-pointer backdrop-blur-[3px]',
                isSaved
                  ? 'border-[#1F4D3A] bg-[#1F4D3A] text-[#FFFDF8]'
                  : 'border-[#DED5C2]/85 bg-[#FFFDF8]/92 text-[#2B2A27] hover:bg-[#FFFDF8] hover:text-[#1F4D3A]'
              )}
            >
              <Bookmark className={cn('h-4.5 w-4.5', isSaved && 'fill-current')} />
            </button>

            {/* Bottom-right prep time pill */}
            <span className="absolute bottom-3.5 right-3.5 inline-flex items-center gap-1.5 rounded-full bg-[#2B2A27]/80 px-3 py-1 text-xs font-medium text-[#FFFDF8] backdrop-blur-[3px] shadow-xs">
              <Clock className="h-3.5 w-3.5" />
              ~{formatMinutes(food.prepTimeMinutes)}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#DED5C2] bg-[#FFFDF8] px-4 py-2.5 text-xs sm:text-sm font-medium">
            <span className="inline-flex items-center gap-1.5 text-[#B5573B]">
              <MapPin className="h-4 w-4 shrink-0" />
              {locationLabel}
            </span>
            <span className="text-[#6B675E]">{food.cuisine}</span>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-5">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <h1 className="min-w-0 font-serif text-2xl sm:text-3xl leading-tight font-semibold tracking-tight text-[#2B2A27]">
                {food.name}
              </h1>

              <SaveToCollectionDialog
                food={food}
                trigger={
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="shrink-0 whitespace-nowrap rounded-xl"
                  >
                    <FolderPlus className="h-3.5 w-3.5 text-[#1F4D3A]" />
                    Add to collection
                  </Button>
                }
              />
            </div>

            {food.altNames && food.altNames.length > 0 && (
              <p className="text-xs text-[#6B675E]">Also known as: {food.altNames.join(', ')}</p>
            )}

            <p className="text-[15px] leading-relaxed text-[#2B2A27]/90 pt-1">
              {food.shortDescription}
            </p>
          </div>

          {/* Primary Actions — View Recipe + Find Restaurants Near Me */}
          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <Button asChild size="lg" className="flex-1 h-12 rounded-xl">
              <Link to={`/recipes/${food.slug}`}>
                <ChefHat className="h-4.5 w-4.5" />
                View Recipe
              </Link>
            </Button>
            <Button asChild variant="accent" size="lg" className="flex-1 h-12 rounded-xl">
              <Link to={`/restaurants/${food.slug}`}>
                <MapPin className="h-4.5 w-4.5" />
                Find Restaurants Near Me
              </Link>
            </Button>
          </div>

          {/* Centered Tried Toggle — Distinct Untried vs Tried States */}
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => toggleTriedFood(food.id, food.name)}
              aria-pressed={isTried}
              className={cn(
                'inline-flex items-center gap-2 rounded-full border px-5 py-2 text-sm font-medium transition-all cursor-pointer',
                isTried
                  ? 'border-[#1F4D3A] bg-[#1F4D3A] text-[#FFFDF8] shadow-xs hover:bg-[#173C2D]'
                  : 'border-[#C9BFA8] bg-[#FFFDF8] text-[#2B2A27] hover:border-[#1F4D3A] hover:text-[#1F4D3A]'
              )}
            >
              {isTried ? (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Tried
                </>
              ) : (
                <>
                  <Circle className="h-4 w-4 text-[#6B675E]" />
                  Mark as tried
                </>
              )}
            </button>
          </div>

          {/* Quick Fact Blocks */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <InfoBlock icon={Clock} label="Commonly eaten" value={food.commonlyEaten.join(' · ')} />
            <InfoBlock icon={MapPin} label="Origin" value={food.origin} />
            <InfoBlock
              icon={Flame}
              label="Taste"
              value={food.taste.join(', ')}
            />
            <InfoBlock
              icon={Layers}
              label="Texture"
              value={food.texture.join(', ')}
            />
          </div>
        </div>
      </section>

      {/* Ingredients & Regional Varieties */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-2xl border border-[#DED5C2] bg-[#FFFDF8] p-5 space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-serif text-lg font-semibold text-[#2B2A27]">Key ingredients</h2>
            <span className="text-[11px] text-[#6B675E]">Hover to preview · click for images</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {food.ingredients.map((item) => (
              <IngredientChip key={item} name={item} />
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-[#DED5C2] bg-[#FFFDF8] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-semibold text-[#2B2A27]">Regional varieties</h2>
            <span className="text-xs text-[#6B675E]">{food.variations.length} styles</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {food.variations.map((v) => (
              <VarietyCard key={v.name} variation={v} fallbackImage={food.image} />
            ))}
          </div>
        </div>
      </section>

      {/* Origin Story — Progressive Disclosure */}
      <section className="rounded-2xl border border-[#DED5C2] bg-[#FFFDF8] overflow-hidden">
        <button
          type="button"
          onClick={() => setStoryExpanded((prev) => !prev)}
          className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left hover:bg-[#EFE9DC]/40 transition-colors cursor-pointer"
          aria-expanded={storyExpanded}
        >
          <div className="flex items-center gap-2.5">
            <Sparkles className="h-4.5 w-4.5 text-[#1F4D3A]" />
            <div>
              <h2 className="font-serif text-lg font-semibold text-[#2B2A27]">Origin & cultural notes</h2>
              <p className="text-xs text-[#6B675E]">
                {storyExpanded ? 'Hide background details' : 'Tap to read concise history & culinary context'}
              </p>
            </div>
          </div>
          <ChevronDown
            className={cn(
              'h-5 w-5 text-[#6B675E] transition-transform duration-200',
              storyExpanded && 'rotate-180'
            )}
          />
        </button>

        {storyExpanded && (
          <div className="border-t border-[#EFE9DC] px-5 py-4 space-y-2.5">
            <p className="text-sm leading-relaxed text-[#2B2A27]/90 max-w-3xl">{food.originStory}</p>
            {food.originNote && (
              <p className="text-xs italic text-[#6B675E] bg-[#F6F1E7] rounded-lg px-3 py-2 inline-block">
                Historical note: {food.originNote}
              </p>
            )}
          </div>
        )}
      </section>

      {/* Related Dishes */}
      {relatedFoods.length > 0 && (
        <section className="space-y-3.5">
          <h2 className="font-serif text-xl font-semibold text-[#2B2A27]">Related dishes to explore</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            {relatedFoods.map((item) => (
              <FoodCard key={item.id} food={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function InfoBlock({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-[#DED5C2] bg-[#FFFDF8] p-3 space-y-1">
      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#6B675E]">
        <Icon className="h-3.5 w-3.5 text-[#1F4D3A]" />
        {label}
      </span>
      <p className="text-xs sm:text-sm font-medium text-[#2B2A27] leading-snug">{value}</p>
    </div>
  );
}
