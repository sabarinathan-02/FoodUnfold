import { BrowserRouter, Navigate, Route, Routes, useSearchParams } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AppStateProvider } from '@/context/AppStateContext';
import { ErrorBoundary } from '@/components/ui/error-boundary';
import { AppShell } from '@/components/layout/AppShell';
import { DiscoverPage } from '@/pages/Discover/DiscoverPage';
import { ExplorePage } from '@/pages/Explore/ExplorePage';
import { FoodDetailPage } from '@/pages/FoodDetail/FoodDetailPage';
import { RecipesIndexPage } from '@/pages/Recipe/RecipesIndexPage';
import { RecipeDetailPage } from '@/pages/Recipe/RecipeDetailPage';
import { GuidedCookingPage } from '@/pages/GuidedCooking/GuidedCookingPage';
import { NearbyRestaurantsPage } from '@/pages/Restaurants/NearbyRestaurantsPage';
import { FoodExplorerPage } from '@/pages/FoodExplorer/FoodExplorerPage';
import { CollectionsPage } from '@/pages/Collections/CollectionsPage';
import { ProfilePage } from '@/pages/Profile/ProfilePage';
import { CommunityPage } from '@/pages/Community/CommunityPage';
import { AdminModerationPage } from '@/pages/Admin/AdminModerationPage';
import {
  ForgotPasswordPage,
  ResetPasswordPage,
  SignInPage,
  SignUpPage,
} from '@/pages/Auth/AuthPages';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      refetchOnWindowFocus: false,
    },
  },
});

function SearchRedirect() {
  const [params] = useSearchParams();
  const q = params.get('q');
  return <Navigate to={q ? `/?q=${encodeURIComponent(q)}` : '/'} replace />;
}

export function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AppStateProvider>
          <BrowserRouter>
            <Routes>
              {/* Fullscreen focused flows */}
              <Route path="/cook/:slug" element={<GuidedCookingPage />} />
              <Route path="/auth/sign-in" element={<SignInPage />} />
              <Route path="/auth/sign-up" element={<SignUpPage />} />
              <Route path="/auth/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/auth/reset-password" element={<ResetPasswordPage />} />

              {/* Main application shell */}
              <Route element={<AppShell />}>
                <Route path="/" element={<DiscoverPage />} />
                <Route path="/discover" element={<Navigate to="/" replace />} />
                <Route path="/explore" element={<ExplorePage />} />
                <Route path="/food/:slug" element={<FoodDetailPage />} />
                <Route path="/recipes" element={<RecipesIndexPage />} />
                <Route path="/recipes/:slug" element={<RecipeDetailPage />} />
                <Route path="/restaurants" element={<NearbyRestaurantsPage />} />
                <Route path="/restaurants/:slug" element={<NearbyRestaurantsPage />} />
                <Route path="/search" element={<SearchRedirect />} />
                <Route path="/for-you" element={<FoodExplorerPage />} />
                <Route path="/collections" element={<CollectionsPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/community" element={<CommunityPage />} />
                <Route path="/admin" element={<AdminModerationPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </AppStateProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
