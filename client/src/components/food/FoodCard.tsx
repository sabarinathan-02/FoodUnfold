import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Check, Flame } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Food } from '@/types';
import { useAppState } from '@/context/AppStateContext';
import { SafeFoodImage } from '@/components/ui/safe-image';

interface FoodCardProps {
  food: Food;
  priority?: boolean;
  subtitleOverride?: string;
  className?: string;
  showSaveLabel?: boolean;
}

export function FoodCard({ food, priority = false, subtitleOverride, className }: FoodCardProps) {
  const { savedFoodIds, triedFoodIds, toggleSaveFood } = useAppState();
  const isSaved = savedFoodIds.includes(food.id);
  const isTried = triedFoodIds.includes(food.id);
  const [pulse, setPulse] = useState(false);

  const handleSave = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setPulse(true);
    window.setTimeout(() => setPulse(false), 260);
    toggleSaveFood(food.id, food.name);
  };

  const isVeg = food.dietaryType === 'vegetarian' || food.dietaryType === 'vegan';

  return (
    <Link
      to={`/food/${food.slug}`}
      className={cn(
        'group flex flex-col overflow-hidden rounded-2xl border border-[#DED5C2] bg-[#FFFDF8] transition-all duration-200 hover:border-[#1F4D3A]/45 hover:shadow-[0_6px_20px_-8px_rgba(31,77,58,0.16)]',
        className
      )}
    >
      <div className="relative overflow-hidden">
        <SafeFoodImage
          src={food.image}
          alt={food.imageAlt || food.name}
          aspectClass="aspect-[4/3]"
          priority={priority}
          className="transition-transform duration-300 group-hover:scale-[1.03]"
        />

        {/* Dietary indicator dot */}
        <span
          title={isVeg ? 'Vegetarian' : food.dietaryType === 'eggetarian' ? 'Contains egg' : 'Non-vegetarian'}
          className="absolute left-2.5 top-2.5 flex h-5 w-5 items-center justify-center rounded-md bg-[#FFFDF8]/92 shadow-xs backdrop-blur-[2px]"
        >
          <span
            className={cn(
              'h-2.5 w-2.5 rounded-full',
              isVeg ? 'bg-[#1E6B38]' : food.dietaryType === 'eggetarian' ? 'bg-[#C4831A]' : 'bg-[#A6342A]'
            )}
          />
        </span>

        {/* Save button */}
        <button
          type="button"
          onClick={handleSave}
          aria-label={isSaved ? `Unsave ${food.name}` : `Save ${food.name}`}
          className={cn(
            'absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full border transition-all cursor-pointer backdrop-blur-[2px]',
            isSaved
              ? 'border-[#1F4D3A] bg-[#1F4D3A] text-[#FFFDF8]'
              : 'border-[#DED5C2]/80 bg-[#FFFDF8]/92 text-[#2B2A27] hover:bg-[#FFFDF8] hover:text-[#1F4D3A]',
            pulse && 'scale-115'
          )}
        >
          <Bookmark className={cn('h-3.5 w-3.5', isSaved && 'fill-current')} />
        </button>

        {isTried && (
          <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-[#1F4D3A]/90 px-2 py-0.5 text-[11px] font-medium text-[#FFFDF8]">
            <Check className="h-3 w-3" />
            Tried
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-3 sm:p-3.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-sm sm:text-[15px] font-semibold leading-snug text-[#2B2A27] group-hover:text-[#1F4D3A] transition-colors line-clamp-1">
            {food.name}
          </h3>
          {food.spiceLevel >= 2 && (
            <span
              title="Spicy dish"
              className="mt-0.5 inline-flex shrink-0 items-center text-[#B5573B]"
            >
              <Flame className="h-3.5 w-3.5 fill-[#B5573B]/15" />
            </span>
          )}
        </div>
        <p className="mt-0.5 text-xs text-[#6B675E] line-clamp-1">
          {food.region} · {food.cuisine}
        </p>
        <p className="mt-2 text-[11px] sm:text-xs font-medium text-[#1F4D3A]/85 line-clamp-1">
          {subtitleOverride ?? food.tasteHint}
        </p>
      </div>
    </Link>
  );
}
