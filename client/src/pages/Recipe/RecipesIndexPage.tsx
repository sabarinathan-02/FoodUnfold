import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, ChefHat, Clock, Search, UtensilsCrossed } from 'lucide-react';
import { foodService } from '@/services/foodService';
import { useAppState } from '@/context/AppStateContext';
import { SafeFoodImage } from '@/components/ui/safe-image';
import { Badge } from '@/components/ui/badge';
import { cn, formatMinutes } from '@/lib/utils';

export function RecipesIndexPage() {
  const allRecipes = useMemo(() => foodService.getAllRecipes(), []);
  const { savedRecipeIds, toggleSaveRecipe } = useAppState();
  const [query, setQuery] = useState('');
  const [difficulty, setDifficulty] = useState<'All' | 'Easy' | 'Medium' | 'Traditional'>('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allRecipes.filter((rec) => {
      if (difficulty !== 'All' && rec.difficulty !== difficulty) return false;
      if (!q) return true;
      return (
        rec.title.toLowerCase().includes(q) ||
        rec.ingredients.some((i) => i.name.toLowerCase().includes(q))
      );
    });
  }, [allRecipes, query, difficulty]);

  return (
    <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 pt-5 sm:pt-7 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-baseline gap-2.5">
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#2B2A27]">
            Recipes
          </h1>
          <span className="text-xs sm:text-sm text-[#6B675E]">{filtered.length}</span>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {(['All', 'Easy', 'Medium', 'Traditional'] as const).map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setDifficulty(level)}
              className={cn(
                'shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium cursor-pointer transition-colors',
                difficulty === level
                  ? 'border-[#1F4D3A] bg-[#1F4D3A] text-[#FFFDF8]'
                  : 'border-[#DED5C2] bg-[#FFFDF8] text-[#2B2A27] hover:border-[#1F4D3A]/40'
              )}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      <div className="relative max-w-xl">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#6B675E]" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search recipes by dish or ingredient..."
          className="h-11 w-full rounded-xl border border-[#DED5C2] bg-[#FFFDF8] pl-10 pr-4 text-sm text-[#2B2A27] placeholder:text-[#6B675E] focus:border-[#1F4D3A] focus:outline-none focus:ring-2 focus:ring-[#1F4D3A]/15"
        />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
        {filtered.map((rec) => {
          const isSaved = savedRecipeIds.includes(rec.id);
          return (
            <Link
              key={rec.id}
              to={`/recipes/${rec.foodSlug}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[#DED5C2] bg-[#FFFDF8] transition-all hover:border-[#1F4D3A]/45 hover:shadow-md"
            >
              <div className="relative overflow-hidden">
                <SafeFoodImage
                  src={rec.image}
                  alt={rec.title}
                  aspectClass="aspect-[4/3]"
                  className="transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <Badge variant="solid" className="absolute top-2.5 left-2.5 bg-[#2B2A27]/80">
                  {rec.difficulty}
                </Badge>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    toggleSaveRecipe(rec.id, rec.title);
                  }}
                  aria-label={isSaved ? `Unsave ${rec.title}` : `Save ${rec.title}`}
                  className={cn(
                    'absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full border transition-all cursor-pointer backdrop-blur-[2px]',
                    isSaved
                      ? 'border-[#1F4D3A] bg-[#1F4D3A] text-[#FFFDF8]'
                      : 'border-[#DED5C2]/80 bg-[#FFFDF8]/92 text-[#2B2A27] hover:bg-[#FFFDF8] hover:text-[#1F4D3A]'
                  )}
                >
                  <Bookmark className={cn('h-3.5 w-3.5', isSaved && 'fill-current')} />
                </button>
              </div>
              <div className="p-3 sm:p-3.5 flex flex-1 flex-col gap-2">
                <h2 className="font-semibold text-sm sm:text-[15px] text-[#2B2A27] group-hover:text-[#1F4D3A] transition-colors line-clamp-1">
                  {rec.title}
                </h2>
                <div className="flex items-center justify-between text-[11px] sm:text-xs text-[#6B675E]">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-[#1F4D3A]" />
                    {formatMinutes(rec.totalMinutes)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <UtensilsCrossed className="h-3 w-3" />
                    {rec.steps.length} steps
                  </span>
                  <span className="hidden sm:inline-flex items-center gap-1 font-medium text-[#1F4D3A]">
                    <ChefHat className="h-3.5 w-3.5" />
                    Cook
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
