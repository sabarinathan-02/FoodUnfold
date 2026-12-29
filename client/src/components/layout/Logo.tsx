import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <Link
      to="/"
      className={cn('inline-flex items-center gap-2 shrink-0 group focus-visible:outline-2 focus-visible:outline-[#1F4D3A] rounded-lg', className)}
      aria-label="FoodUnfold home"
    >
      <span className="relative flex h-9 w-9 shrink-0 overflow-hidden rounded-xl bg-[#1F4D3A] ring-1 ring-[#1F4D3A]/15 shadow-xs transition-transform group-hover:scale-[1.04]">
        <img
          src="/images/foodunfold-logo-192.png"
          alt="FoodUnfold emblem"
          className="h-full w-full object-cover"
        />
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-serif text-[19px] font-semibold tracking-tight text-[#2B2A27]">
          Food<span className="text-[#1F4D3A]">Unfold</span>
        </span>
        {!compact && (
          <span className="hidden xl:block text-[10px] font-medium tracking-wide text-[#6B675E] mt-0.5">
            Uncover the world of food
          </span>
        )}
      </span>
    </Link>
  );
}
