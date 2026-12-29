import { NavLink } from 'react-router-dom';
import { Bookmark, Compass, Sparkles, User, UtensilsCrossed } from 'lucide-react';
import { cn } from '@/lib/utils';

const MOBILE_TABS = [
  { to: '/', label: 'Discover', icon: Sparkles, end: true },
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/recipes', label: 'Recipes', icon: UtensilsCrossed },
  { to: '/collections', label: 'Saved', icon: Bookmark },
  { to: '/profile', label: 'Profile', icon: User },
];

export function MobileBottomNav() {
  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#DED5C2] bg-[#FFFDF8]/97 backdrop-blur-md md:hidden pb-safe"
    >
      <div className="grid grid-cols-5 h-15">
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.end}
              className={({ isActive }) =>
                cn(
                  'flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors',
                  isActive ? 'text-[#1F4D3A]' : 'text-[#6B675E] hover:text-[#2B2A27]'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={cn(
                      'flex h-7 w-10 items-center justify-center rounded-full transition-colors',
                      isActive && 'bg-[#E8F0EC]'
                    )}
                  >
                    <Icon className="h-[18px] w-[18px]" strokeWidth={isActive ? 2.2 : 1.8} />
                  </span>
                  <span>{tab.label}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
