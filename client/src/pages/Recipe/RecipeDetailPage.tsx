import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Check,
  ChefHat,
  Clock,
  Minus,
  Play,
  Plus,
  RotateCcw,
  Users,
  Utensils,
} from 'lucide-react';
import { foodService } from '@/services/foodService';
import { useAppState } from '@/context/AppStateContext';
import { readStorage, STORAGE_KEYS, writeStorage } from '@/services/storageService';
import { SafeFoodImage } from '@/components/ui/safe-image';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/ui/empty-state';
import { cn, formatMinutes, scaleQuantity } from '@/lib/utils';

export function RecipeDetailPage() {
  const { slug = '' } = useParams();
  const recipe = foodService.getRecipeByFoodSlug(slug);
  const food = foodService.getFoodBySlug(slug);
  const { savedRecipeIds, toggleSaveRecipe } = useAppState();

  const [servings, setServings] = useState(recipe?.defaultServings ?? 4);
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>(() =>
    readStorage<Record<string, boolean>>(`${STORAGE_KEYS.INGREDIENT_CHECKS}.${slug}`, {})
  );

  useEffect(() => {
    if (recipe) {
      setServings(recipe.defaultServings);
      setCheckedMap(readStorage<Record<string, boolean>>(`${STORAGE_KEYS.INGREDIENT_CHECKS}.${slug}`, {}));
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [recipe, slug]);

  useEffect(() => {
    writeStorage(`${STORAGE_KEYS.INGREDIENT_CHECKS}.${slug}`, checkedMap);
  }, [checkedMap, slug]);

  const groupedIngredients = useMemo(() => {
    if (!recipe) return [];
    const groups = new Map<string, typeof recipe.ingredients>();
    for (const ing of recipe.ingredients) {
      const key = ing.group ?? 'Ingredients';
      const arr = groups.get(key) ?? [];
      arr.push(ing);
      groups.set(key, arr);
    }
    return Array.from(groups.entries());
  }, [recipe]);

  if (!recipe) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <EmptyState
          icon={Utensils}
          title="Recipe not found"
          description="We couldn't find a recipe for this dish yet."
          actionLabel="Browse recipes"
          onAction={() => window.history.back()}
        />
      </div>
    );
  }

  const factor = servings / recipe.defaultServings;
  const isSaved = savedRecipeIds.includes(recipe.id);
  const checkedCount = recipe.ingredients.filter((i) => checkedMap[i.id]).length;

  const toggleIngredient = (id: string) => {
    setCheckedMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="mx-auto max-w-[1120px] px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 space-y-7">
      <div className="flex items-center justify-between gap-2">
        <Link
          to={food ? `/food/${food.slug}` : '/recipes'}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6B675E] hover:text-[#1F4D3A]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to {food ? food.name : 'Recipes'}
        </Link>
      </div>

      {/* Recipe Header */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="relative lg:col-span-5 overflow-hidden rounded-3xl border border-[#DED5C2] bg-[#FFFDF8]">
          <SafeFoodImage src={recipe.image} alt={recipe.title} aspectClass="aspect-[4/3]" priority />
          <button
            type="button"
            onClick={() => toggleSaveRecipe(recipe.id, recipe.title)}
            aria-label={isSaved ? `Unsave ${recipe.title}` : `Save ${recipe.title}`}
            title={isSaved ? 'Recipe saved' : 'Save recipe'}
            className={cn(
              'absolute right-3.5 top-3.5 flex h-10 w-10 items-center justify-center rounded-full border shadow-sm transition-all cursor-pointer backdrop-blur-[3px]',
              isSaved
                ? 'border-[#1F4D3A] bg-[#1F4D3A] text-[#FFFDF8]'
                : 'border-[#DED5C2]/85 bg-[#FFFDF8]/92 text-[#2B2A27] hover:bg-[#FFFDF8] hover:text-[#1F4D3A]'
            )}
          >
            <Bookmark className={cn('h-4.5 w-4.5', isSaved && 'fill-current')} />
          </button>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="default">{recipe.difficulty}</Badge>
            {food && <Badge variant="outline">{food.region}</Badge>}
          </div>

          <h1 className="font-serif text-3xl sm:text-[34px] font-semibold tracking-tight text-[#2B2A27]">
            {recipe.title}
          </h1>

          {/* Meta stats */}
          <div className="grid grid-cols-3 gap-2.5 pt-1">
            <StatTile label="Prep" value={formatMinutes(recipe.prepMinutes)} icon={Clock} />
            <StatTile label="Cook" value={formatMinutes(recipe.cookMinutes)} icon={ChefHat} />
            <StatTile label="Total" value={formatMinutes(recipe.totalMinutes)} icon={Clock} />
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <Button asChild size="lg" className="h-12 px-6 rounded-xl">
              <Link to={`/cook/${recipe.foodSlug}`}>
                <Play className="h-4.5 w-4.5 fill-current" />
                Start Guided Cooking
              </Link>
            </Button>
            {food && (
              <Button asChild variant="outline" size="lg" className="h-12 rounded-xl">
                <Link to={`/restaurants/${food.slug}`}>Prefer eating out?</Link>
              </Button>
            )}
          </div>
        </div>
      </section>

      {/* Ingredients & Instructions Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Ingredient Checklist */}
        <aside className="lg:col-span-4 rounded-2xl border border-[#DED5C2] bg-[#FFFDF8] p-5 space-y-4 lg:sticky lg:top-20">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-serif text-xl font-semibold text-[#2B2A27]">Ingredients</h2>
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-[#6B675E]">
                {checkedCount}/{recipe.ingredients.length} ready
              </span>
              {checkedCount > 0 && (
                <button
                  type="button"
                  onClick={() => setCheckedMap({})}
                  title="Reset checklist"
                  aria-label="Reset checklist"
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-[#DED5C2] bg-[#F6F1E7] text-[#B5573B] hover:border-[#B5573B]/45 hover:bg-[#F7EAE5] transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Servings scaler inside the Ingredients card */}
          <div
            title={
              servings !== recipe.defaultServings
                ? `Scaled for ${servings} servings (default ${recipe.defaultServings})`
                : `Default: ${recipe.defaultServings} servings`
            }
            className="flex items-center justify-between rounded-xl border border-[#DED5C2] bg-[#F6F1E7]/75 px-3 py-2"
          >
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B675E]">
              <Users className="h-3.5 w-3.5 text-[#1F4D3A]" />
              Servings
            </span>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                aria-label="Decrease servings"
                onClick={() => setServings((s) => Math.max(1, s - 1))}
                className="flex h-7 w-7 items-center justify-center rounded-full border border-[#DED5C2] bg-[#FFFDF8] text-[#2B2A27] hover:bg-[#EFE9DC] cursor-pointer"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="text-sm font-semibold tabular-nums min-w-[20px] text-center">{servings}</span>
              <button
                type="button"
                aria-label="Increase servings"
                onClick={() => setServings((s) => Math.min(20, s + 1))}
                className="flex h-7 w-7 items-center justify-center rounded-full border border-[#DED5C2] bg-[#FFFDF8] text-[#2B2A27] hover:bg-[#EFE9DC] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {groupedIngredients.map(([groupName, items]) => (
              <div key={groupName} className="space-y-2">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#6B675E]">
                  {groupName}
                </h3>
                <ul className="space-y-1.5">
                  {items.map((ing) => {
                    const checked = Boolean(checkedMap[ing.id]);
                    const scaled = ing.quantity ? scaleQuantity(ing.quantity, factor) : '';
                    return (
                      <li key={ing.id}>
                        <button
                          type="button"
                          onClick={() => toggleIngredient(ing.id)}
                          className={cn(
                            'flex w-full items-start gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm transition-colors cursor-pointer',
                            checked ? 'bg-[#E8F0EC]/60 text-[#6B675E]' : 'hover:bg-[#F6F1E7]'
                          )}
                        >
                          <span
                            className={cn(
                              'mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-md border transition-colors',
                              checked
                                ? 'border-[#1F4D3A] bg-[#1F4D3A] text-[#FFFDF8]'
                                : 'border-[#C9BFA8] bg-[#FFFDF8]'
                            )}
                          >
                            {checked && <Check className="h-3 w-3" />}
                          </span>
                          <span className={cn('leading-snug', checked && 'line-through')}>
                            {(scaled || ing.unit) && (
                              <strong className="font-semibold text-[#2B2A27] mr-1">
                                {scaled} {ing.unit ?? ''}
                              </strong>
                            )}
                            {ing.name}
                            {ing.notes && (
                              <span className="block text-xs text-[#6B675E] no-underline">{ing.notes}</span>
                            )}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>

        </aside>

        {/* Numbered Cooking Steps */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-semibold text-[#2B2A27]">Cooking steps</h2>
            <span className="text-xs text-[#6B675E]">{recipe.steps.length} clear steps</span>
          </div>

          <ol className="space-y-3">
            {recipe.steps.map((step) => (
              <li
                key={step.stepNumber}
                className="flex flex-col sm:flex-row gap-4 rounded-2xl border border-[#DED5C2] bg-[#FFFDF8] p-3.5 sm:p-4 items-start"
              >
                <div className="w-full sm:w-40 shrink-0 overflow-hidden rounded-xl border border-[#EFE9DC]">
                  <SafeFoodImage
                    src={step.image ?? recipe.image}
                    alt={step.title}
                    aspectClass="aspect-[4/3]"
                  />
                </div>

                <div className="flex-1 min-w-0 space-y-2 w-full">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="flex h-6.5 w-6.5 shrink-0 items-center justify-center rounded-full bg-[#1F4D3A] text-xs font-semibold text-[#FFFDF8]">
                        {step.stepNumber}
                      </span>
                      <h3 className="text-[15px] font-semibold text-[#2B2A27] truncate">
                        {step.title}
                      </h3>
                    </div>
                    {step.durationMinutes && (
                      <Badge variant="outline" className="shrink-0">
                        <Clock className="h-3 w-3" />
                        {step.durationMinutes} min
                      </Badge>
                    )}
                  </div>

                  <p className="text-sm leading-snug text-[#2B2A27]/90">
                    {step.instruction}
                  </p>

                  {step.tip && (
                    <p className="rounded-lg bg-[#F6F1E7] px-2.5 py-1.5 text-xs text-[#6B675E]">
                      <strong className="text-[#1F4D3A]">Tip:</strong> {step.tip}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ol>

          {recipe.servingSuggestions.length > 0 && (
            <div className="rounded-2xl border border-[#DED5C2] bg-[#E8F0EC]/60 p-4 space-y-2.5">
              <h3 className="font-serif text-sm font-semibold text-[#1F4D3A]">Serve with</h3>
              <div className="flex flex-wrap gap-1.5">
                {recipe.servingSuggestions.map((s) => (
                  <span
                    key={s}
                    className="rounded-full border border-[#1F4D3A]/20 bg-[#FFFDF8] px-3 py-1 text-xs font-medium text-[#2B2A27]"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function StatTile({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: React.ElementType;
}) {
  return (
    <div className="rounded-xl border border-[#DED5C2] bg-[#FFFDF8] p-3">
      <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[#6B675E]">
        <Icon className="h-3.5 w-3.5 text-[#1F4D3A]" />
        {label}
      </span>
      <p className="mt-1 text-sm font-semibold text-[#2B2A27]">{value}</p>
    </div>
  );
}
