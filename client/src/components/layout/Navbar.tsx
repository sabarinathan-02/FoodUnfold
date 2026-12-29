import { useState } from 'react';
import { NavLink, useLocation, useNavigate, Link } from 'react-router-dom';
import { Bookmark, Compass, LogIn, Search, Sparkles, UtensilsCrossed } from 'lucide-react';
import { Logo } from './Logo';
import { SearchAutocomplete } from '@/components/search/SearchAutocomplete';
import { cn } from '@/lib/utils';
import { useAppState } from '@/context/AppStateContext';

const DESKTOP_LINKS = [
  { to: '/', label: 'Discover', end: true },
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/recipes', label: 'Recipes', icon: UtensilsCrossed },
  { to: '/collections', label: 'Collections', icon: Bookmark },
  { to: '/for-you', label: 'For You', icon: Sparkles },
];

export function Navbar() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isDiscover = pathname === '/' || pathname === '/discover';
  const { demoUser, recordSearch } = useAppState();
  const [navSearch, setNavSearch] = useState('');

  const handleSearchSubmit = (query: string) => {
    const q = query.trim();
    if (!q) {
      navigate('/');
      return;
    }
    recordSearch(q);
    navigate(`/?q=${encodeURIComponent(q)}`);
    setNavSearch('');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#DED5C2] bg-[#F6F1E7]/95 backdrop-blur-md">
      <div className="mx-auto flex h-15 max-w-[1360px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6 min-w-0">
          <Logo compact />

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1">
            {DESKTOP_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  cn(
                    'rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-[#E8F0EC] text-[#1F4D3A]'
                      : 'text-[#6B675E] hover:bg-[#EFE9DC] hover:text-[#2B2A27]'
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {/* Show navbar search only on secondary pages so Discover has one single search bar */}
          {!isDiscover && (
            <>
              <div className="hidden lg:block">
                <SearchAutocomplete
                  variant="navbar"
                  value={navSearch}
                  onChange={setNavSearch}
                  onSubmitQuery={handleSearchSubmit}
                  placeholder="Quick search dishes..."
                  ariaLabel="Quick search dishes"
                  showSubmitButton={false}
                />
              </div>

              <Link
                to="/"
                aria-label="Search foods on Discover"
                className="flex lg:hidden h-9 w-9 items-center justify-center rounded-full border border-[#DED5C2] bg-[#FFFDF8] text-[#2B2A27] hover:bg-[#EFE9DC] transition-colors"
              >
                <Search className="h-4 w-4" />
              </Link>
            </>
          )}

          {demoUser ? (
            <Link
              to="/profile"
              aria-label="User profile"
              className="flex h-9 items-center gap-2 rounded-full border border-[#DED5C2] bg-[#FFFDF8] px-2.5 sm:pr-3.5 text-sm font-medium text-[#2B2A27] hover:border-[#1F4D3A]/40 hover:bg-[#EFE9DC]/60 transition-colors"
            >
              <span className="flex h-6 w-6 shrink-0 overflow-hidden items-center justify-center rounded-full bg-[#1F4D3A] text-[11px] font-semibold text-[#FFFDF8]">
                {demoUser.picture ? (
                  <img src={demoUser.picture} alt={demoUser.name} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  demoUser.name.charAt(0).toUpperCase()
                )}
              </span>
              <span className="hidden sm:inline max-w-[96px] truncate">
                {demoUser.name.split(' ')[0]}
              </span>
            </Link>
          ) : (
            <Link
              to="/auth/sign-in"
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#1F4D3A] px-3.5 text-xs sm:text-sm font-medium text-[#FFFDF8] hover:bg-[#173C2D] transition-colors"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Sign in</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
