import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bookmark,
  CheckCircle2,
  ChefHat,
  History,
  LogIn,
  LogOut,
  MapPin,
  PlusCircle,
  Settings2,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import { useAppState } from '@/context/AppStateContext';
import { foodService } from '@/services/foodService';
import { FoodCard } from '@/components/food/FoodCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { SafeFoodImage } from '@/components/ui/safe-image';
import { EmptyState } from '@/components/ui/empty-state';
import { cn, formatMinutes } from '@/lib/utils';
import type { DietaryType, TasteTag, TextureTag } from '@/types';

const TASTE_OPTIONS: TasteTag[] = ['Spicy', 'Tangy', 'Mild', 'Sweet', 'Savoury', 'Nutty', 'Aromatic', 'Refreshing'];
const TEXTURE_OPTIONS: TextureTag[] = ['Crispy', 'Soft', 'Fluffy', 'Chewy', 'Creamy', 'Crunchy', 'Silky'];
const DIET_OPTIONS: DietaryType[] = ['vegetarian', 'vegan', 'eggetarian', 'non-vegetarian'];
const CUISINE_OPTIONS = ['South Indian', 'Kerala', 'Chettinad', 'Andhra', 'Tamil Nadu Street Food', 'Maharashtrian', 'Indian Street Food', 'Gujarati', 'Rajasthani', 'Bengali', 'North Indian', 'Hyderabadi'];

export function ProfilePage() {
  const {
    demoUser,
    signOutDemo,
    preferences,
    updatePreferences,
    savedFoodIds,
    triedFoodIds,
    savedRecipeIds,
    recentlyExploredIds,
  } = useAppState();

  const navigate = useNavigate();
  const [tab, setTab] = useState<'saved' | 'tried' | 'recipes' | 'history' | 'preferences'>('saved');
  const [name, setName] = useState(preferences.name);
  const [location, setLocation] = useState(preferences.location);

  // Sync local form fields whenever active user or preferences update
  useEffect(() => {
    setName(preferences.name);
    setLocation(preferences.location);
  }, [preferences.name, preferences.location]);

  const savedFoods = savedFoodIds
    .map((id) => foodService.getFoodById(id))
    .filter((f): f is NonNullable<typeof f> => Boolean(f));
  const triedFoods = triedFoodIds
    .map((id) => foodService.getFoodById(id))
    .filter((f): f is NonNullable<typeof f> => Boolean(f));
  const historyFoods = recentlyExploredIds
    .map((id) => foodService.getFoodById(id))
    .filter((f): f is NonNullable<typeof f> => Boolean(f));
  const savedRecipes = savedRecipeIds
    .map((id) => foodService.getRecipeById(id))
    .filter((r): r is NonNullable<typeof r> => Boolean(r));

  const toggleItem = <T extends string>(arr: T[], value: T) =>
    arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value];

  if (!demoUser) {
    return (
      <div className="mx-auto max-w-lg px-4 sm:px-6 pt-12 pb-16">
        <div className="rounded-3xl border border-[#DED5C2] bg-[#FFFDF8] p-7 text-center space-y-5 shadow-xs">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E8F0EC] text-[#1F4D3A]">
            <UserRound className="h-7 w-7" />
          </div>
          <div className="space-y-1.5">
            <h1 className="font-serif text-2xl font-semibold text-[#2B2A27]">Sign in to your profile</h1>
            <p className="text-sm text-[#6B675E]">
              Access your saved dishes, tried list, recipes, and taste preferences.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <Button asChild size="lg" className="flex-1">
              <Link to="/auth/sign-in" state={{ from: '/profile' }}>
                <LogIn className="h-4 w-4" />
                Sign in
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="flex-1">
              <Link to="/auth/sign-up">Create account</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 pt-5 sm:pt-7 space-y-6">
      {/* Profile Header Card */}
      <section className="rounded-3xl border border-[#DED5C2] bg-[#FFFDF8] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 overflow-hidden items-center justify-center rounded-2xl bg-[#1F4D3A] text-2xl font-serif font-semibold text-[#FFFDF8]">
            {demoUser.picture ? (
              <img src={demoUser.picture} alt={demoUser.name} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
            ) : (
              demoUser.name.charAt(0).toUpperCase()
            )}
          </div>
          <div>
            <h1 className="font-serif text-2xl font-semibold text-[#2B2A27]">{demoUser.name}</h1>
            <p className="text-xs sm:text-sm text-[#6B675E] inline-flex items-center gap-1 mt-0.5">
              <MapPin className="h-3.5 w-3.5" />
              {preferences.location}
            </p>
            <p className="text-xs text-[#6B675E] mt-0.5">{demoUser.email}</p>
            <div className="flex flex-wrap items-center gap-1.5 mt-2">
              {preferences.dietary.map((d) => (
                <Badge key={d} variant="veg" className="capitalize">{d}</Badge>
              ))}
              {preferences.tastePreferences.slice(0, 3).map((t) => (
                <Badge key={t} variant="neutral">{t}</Badge>
              ))}
              <button
                type="button"
                onClick={() => setTab('preferences')}
                className={cn(
                  'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors cursor-pointer',
                  tab === 'preferences'
                    ? 'border-[#1F4D3A] bg-[#1F4D3A] text-[#FFFDF8]'
                    : 'border-[#DED5C2] bg-[#F6F1E7] text-[#1F4D3A] hover:border-[#1F4D3A]/50 hover:bg-[#E8F0EC]'
                )}
              >
                <Settings2 className="h-3 w-3" />
                Edit preferences
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <Link to="/community">
              <PlusCircle className="h-3.5 w-3.5" />
              Contribute
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link to="/admin">
              <ShieldCheck className="h-3.5 w-3.5" />
              Moderation
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              signOutDemo();
              navigate('/');
            }}
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign out
          </Button>
        </div>
      </section>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar border-b border-[#DED5C2] pb-2">
        {[
          { id: 'saved', label: 'Saved dishes' },
          { id: 'tried', label: 'Tried dishes' },
          { id: 'recipes', label: 'Saved recipes' },
          { id: 'history', label: 'Discovery history' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as typeof tab)}
            className={cn(
              'shrink-0 rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors cursor-pointer',
              tab === item.id
                ? 'bg-[#1F4D3A] text-[#FFFDF8]'
                : 'text-[#6B675E] hover:bg-[#EFE9DC] hover:text-[#2B2A27]'
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === 'saved' && (
        savedFoods.length === 0 ? (
          <EmptyState
            icon={Bookmark}
            title="No saved dishes yet"
            description="Tap the bookmark icon on any dish to save it here."
            actionLabel="Discover dishes"
            onAction={() => navigate('/')}
          />
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {savedFoods.map((food) => <FoodCard key={food.id} food={food} />)}
          </div>
        )
      )}

      {tab === 'tried' && (
        triedFoods.length === 0 ? (
          <EmptyState
            icon={CheckCircle2}
            title="No tried dishes yet"
            description="Mark dishes as tried from any dish page to track what you've tasted."
            actionLabel="Explore dishes"
            onAction={() => navigate('/explore')}
          />
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {triedFoods.map((food) => <FoodCard key={food.id} food={food} />)}
          </div>
        )
      )}

      {tab === 'history' && (
        historyFoods.length === 0 ? (
          <EmptyState
            icon={History}
            title="No history yet"
            description="Dishes you view will appear here automatically."
            actionLabel="Start exploring"
            onAction={() => navigate('/')}
          />
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {historyFoods.map((food) => <FoodCard key={food.id} food={food} />)}
          </div>
        )
      )}

      {tab === 'recipes' && (
        savedRecipes.length === 0 ? (
          <EmptyState
            icon={ChefHat}
            title="No saved recipes yet"
            description="Bookmark recipes you want to cook next."
            actionLabel="Browse recipes"
            onAction={() => navigate('/recipes')}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedRecipes.map((rec) => (
              <Link
                key={rec.id}
                to={`/recipes/${rec.foodSlug}`}
                className="flex gap-3 rounded-2xl border border-[#DED5C2] bg-[#FFFDF8] p-3 hover:border-[#1F4D3A]/45"
              >
                <div className="w-24 shrink-0 overflow-hidden rounded-xl">
                  <SafeFoodImage src={rec.image} alt={rec.title} aspectClass="aspect-[4/3]" />
                </div>
                <div className="min-w-0 space-y-1">
                  <h3 className="text-sm font-semibold text-[#2B2A27] truncate">{rec.title}</h3>
                  <p className="text-xs text-[#6B675E]">{rec.difficulty} · {formatMinutes(rec.totalMinutes)}</p>
                  <span className="inline-block text-xs font-medium text-[#1F4D3A]">Open recipe →</span>
                </div>
              </Link>
            ))}
          </div>
        )
      )}

      {tab === 'preferences' && (
        <div className="rounded-2xl border border-[#DED5C2] bg-[#FFFDF8] p-5 space-y-5 max-w-3xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1 text-xs font-medium text-[#6B675E]">
              <span>Display name</span>
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </label>
            <label className="space-y-1 text-xs font-medium text-[#6B675E]">
              <span>Location</span>
              <Input value={location} onChange={(e) => setLocation(e.target.value)} />
            </label>
          </div>

          <PrefRow title="Dietary preferences">
            {DIET_OPTIONS.map((d) => (
              <PrefButton
                key={d}
                active={preferences.dietary.includes(d)}
                onClick={() => updatePreferences({ dietary: toggleItem(preferences.dietary, d) })}
              >
                {d}
              </PrefButton>
            ))}
          </PrefRow>

          <PrefRow title="Favourite cuisines">
            {CUISINE_OPTIONS.map((c) => (
              <PrefButton
                key={c}
                active={preferences.favouriteCuisines.includes(c)}
                onClick={() => updatePreferences({ favouriteCuisines: toggleItem(preferences.favouriteCuisines, c) })}
              >
                {c}
              </PrefButton>
            ))}
          </PrefRow>

          <PrefRow title="Taste preferences">
            {TASTE_OPTIONS.map((t) => (
              <PrefButton
                key={t}
                active={preferences.tastePreferences.includes(t)}
                onClick={() => updatePreferences({ tastePreferences: toggleItem(preferences.tastePreferences, t) })}
              >
                {t}
              </PrefButton>
            ))}
          </PrefRow>

          <PrefRow title="Texture preferences">
            {TEXTURE_OPTIONS.map((t) => (
              <PrefButton
                key={t}
                active={preferences.texturePreferences.includes(t)}
                onClick={() => updatePreferences({ texturePreferences: toggleItem(preferences.texturePreferences, t) })}
              >
                {t}
              </PrefButton>
            ))}
          </PrefRow>

          <Button onClick={() => updatePreferences({ name: name.trim() || preferences.name, location: location.trim() || preferences.location })}>
            Save profile details
          </Button>
        </div>
      )}
    </div>
  );
}

function PrefRow({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6B675E]">{title}</h3>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
}

function PrefButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'rounded-full border px-3 py-1 text-xs font-medium capitalize cursor-pointer transition-colors',
        active
          ? 'border-[#1F4D3A] bg-[#1F4D3A] text-[#FFFDF8]'
          : 'border-[#DED5C2] bg-[#F6F1E7] text-[#2B2A27] hover:border-[#1F4D3A]/40'
      )}
    >
      {children}
    </button>
  );
}
