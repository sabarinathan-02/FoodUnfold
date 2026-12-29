import { Link, Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { MobileBottomNav } from './MobileBottomNav';
import { Logo } from './Logo';
import { useAppState } from '@/context/AppStateContext';

export function AppShell() {
  const { toastMessage } = useAppState();

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F1E7] text-[#2B2A27]">
      <Navbar />

      <main className="flex-1 pb-20 md:pb-8">
        <Outlet />
      </main>

      <footer className="hidden md:block border-t border-[#DED5C2] bg-[#EFE9DC]/60 mt-10">
        <div className="mx-auto max-w-[1360px] px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <Logo />
            <p className="text-xs text-[#6B675E] max-w-sm">
              Discover regional dishes, understand their flavours and origins, cook with guided steps, and explore nearby dining options.
            </p>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-[#6B675E]">
            <Link to="/explore" className="hover:text-[#1F4D3A]">Explore</Link>
            <Link to="/for-you" className="hover:text-[#1F4D3A]">For You</Link>
            <Link to="/recipes" className="hover:text-[#1F4D3A]">Recipes</Link>
            <Link to="/collections" className="hover:text-[#1F4D3A]">Collections</Link>
            <Link to="/restaurants" className="hover:text-[#1F4D3A]">Nearby</Link>
            <Link to="/community" className="hover:text-[#1F4D3A]">Contribute</Link>
            <Link to="/admin" className="hover:text-[#1F4D3A]">Moderation</Link>
            <Link to="/auth/sign-in" className="hover:text-[#1F4D3A]">Sign in</Link>
          </div>
        </div>
      </footer>

      <MobileBottomNav />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 rounded-full bg-[#2B2A27] px-4 py-2 text-xs sm:text-sm font-medium text-[#FFFDF8] shadow-lg"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
