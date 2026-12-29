import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { COLLECTIONS as DEFAULT_COLLECTIONS } from '@/data/collections';
import { DEFAULT_USER_PREFERENCES, INITIAL_SUBMISSIONS } from '@/data/community';
import { readStorage, STORAGE_KEYS, writeStorage } from '@/services/storageService';
import { revokeOAuthSessions } from '@/services/oauthService';
import type { Collection, CommunitySubmission, SubmissionStatus, UserPreference } from '@/types';
import { slugify } from '@/lib/utils';

interface DemoUser {
  name: string;
  email: string;
  picture?: string;
  role: 'explorer' | 'admin';
  provider?: 'email' | 'google' | 'facebook';
}

interface AppStateContextValue {
  savedFoodIds: string[];
  triedFoodIds: string[];
  savedRecipeIds: string[];
  recentlyExploredIds: string[];
  recentSearches: string[];
  dismissedFoodIds: string[];
  knownFoodIds: string[];
  preferences: UserPreference;
  collections: Collection[];
  submissions: CommunitySubmission[];
  demoUser: DemoUser | null;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  toggleSaveFood: (foodId: string, label?: string) => void;
  toggleTriedFood: (foodId: string, label?: string) => void;
  toggleSaveRecipe: (recipeId: string, label?: string) => void;
  recordExplored: (foodId: string) => void;
  recordSearch: (query: string) => void;
  removeRecentSearch: (query: string) => void;
  clearRecentSearches: () => void;
  markKnown: (foodId: string, label?: string) => void;
  markNotInterested: (foodId: string, label?: string) => void;
  resetFeedback: () => void;
  updatePreferences: (next: Partial<UserPreference>) => void;
  createCollection: (name: string, description: string, coverImage?: string) => Collection;
  toggleFoodInCollection: (collectionId: string, foodId: string) => void;
  deleteCollection: (collectionId: string) => void;
  addSubmission: (payload: Omit<CommunitySubmission, 'id' | 'submittedAt' | 'status'>) => CommunitySubmission;
  updateSubmissionStatus: (id: string, status: SubmissionStatus, reviewerNote?: string) => void;
  signInDemo: (user: DemoUser) => void;
  signOutDemo: () => void;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [savedFoodIds, setSavedFoodIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.SAVED_FOODS, ['masala-dosa', 'jigarthanda', 'appam'])
  );
  const [triedFoodIds, setTriedFoodIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.TRIED_FOODS, ['idli-sambar', 'plain-dosa'])
  );
  const [savedRecipeIds, setSavedRecipeIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.SAVED_RECIPES, ['rec-masala-dosa'])
  );
  const [recentlyExploredIds, setRecentlyExploredIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.RECENTLY_EXPLORED, ['masala-dosa', 'kothu-parotta', 'puttu', 'jigarthanda'])
  );
  const [recentSearches, setRecentSearches] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.RECENT_SEARCHES, ['Something crispy and spicy', 'Kerala breakfast', 'Foods made with coconut'])
  );
  const [dismissedFoodIds, setDismissedFoodIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.DISMISSED_FOODS, [])
  );
  const [knownFoodIds, setKnownFoodIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.KNOWN_FOODS, [])
  );
  const [preferences, setPreferences] = useState<UserPreference>(() =>
    readStorage<UserPreference>(STORAGE_KEYS.PREFERENCES, DEFAULT_USER_PREFERENCES)
  );
  const [customCollections, setCustomCollections] = useState<Collection[]>(() =>
    readStorage<Collection[]>(STORAGE_KEYS.CUSTOM_COLLECTIONS, [])
  );
  const [collectionFoodOverrides, setCollectionFoodOverrides] = useState<Record<string, string[]>>(() =>
    readStorage<Record<string, string[]>>(STORAGE_KEYS.COLLECTION_FOODS, {})
  );
  const [submissions, setSubmissions] = useState<CommunitySubmission[]>(() =>
    readStorage<CommunitySubmission[]>(STORAGE_KEYS.SUBMISSIONS, INITIAL_SUBMISSIONS)
  );
  const [demoUser, setDemoUser] = useState<DemoUser | null>(() =>
    readStorage<DemoUser | null>(STORAGE_KEYS.DEMO_USER, {
      name: DEFAULT_USER_PREFERENCES.name,
      email: DEFAULT_USER_PREFERENCES.email,
      role: 'explorer',
    })
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => writeStorage(STORAGE_KEYS.SAVED_FOODS, savedFoodIds), [savedFoodIds]);
  useEffect(() => writeStorage(STORAGE_KEYS.TRIED_FOODS, triedFoodIds), [triedFoodIds]);
  useEffect(() => writeStorage(STORAGE_KEYS.SAVED_RECIPES, savedRecipeIds), [savedRecipeIds]);
  useEffect(() => writeStorage(STORAGE_KEYS.RECENTLY_EXPLORED, recentlyExploredIds), [recentlyExploredIds]);
  useEffect(() => writeStorage(STORAGE_KEYS.RECENT_SEARCHES, recentSearches), [recentSearches]);
  useEffect(() => writeStorage(STORAGE_KEYS.DISMISSED_FOODS, dismissedFoodIds), [dismissedFoodIds]);
  useEffect(() => writeStorage(STORAGE_KEYS.KNOWN_FOODS, knownFoodIds), [knownFoodIds]);
  useEffect(() => writeStorage(STORAGE_KEYS.PREFERENCES, preferences), [preferences]);
  useEffect(() => writeStorage(STORAGE_KEYS.CUSTOM_COLLECTIONS, customCollections), [customCollections]);
  useEffect(() => writeStorage(STORAGE_KEYS.COLLECTION_FOODS, collectionFoodOverrides), [collectionFoodOverrides]);
  useEffect(() => writeStorage(STORAGE_KEYS.SUBMISSIONS, submissions), [submissions]);
  useEffect(() => writeStorage(STORAGE_KEYS.DEMO_USER, demoUser), [demoUser]);

  const collections = useMemo(() => {
    return [...customCollections, ...DEFAULT_COLLECTIONS].map((col) => ({
      ...col,
      foodIds: collectionFoodOverrides[col.id] ?? col.foodIds,
    }));
  }, [customCollections, collectionFoodOverrides]);

  const toggleSaveFood = useCallback(
    (foodId: string, label?: string) => {
      setSavedFoodIds((prev) => {
        const exists = prev.includes(foodId);
        showToast(exists ? `Removed ${label ?? 'dish'} from saved` : `Saved ${label ?? 'dish'}`);
        return exists ? prev.filter((id) => id !== foodId) : [foodId, ...prev];
      });
    },
    [showToast]
  );

  const toggleTriedFood = useCallback(
    (foodId: string, label?: string) => {
      setTriedFoodIds((prev) => {
        const exists = prev.includes(foodId);
        showToast(exists ? `Unmarked ${label ?? 'dish'} as tried` : `Marked ${label ?? 'dish'} as tried`);
        return exists ? prev.filter((id) => id !== foodId) : [foodId, ...prev];
      });
    },
    [showToast]
  );

  const toggleSaveRecipe = useCallback(
    (recipeId: string, label?: string) => {
      setSavedRecipeIds((prev) => {
        const exists = prev.includes(recipeId);
        showToast(exists ? `Removed ${label ?? 'recipe'} from saved` : `Saved ${label ?? 'recipe'} to profile`);
        return exists ? prev.filter((id) => id !== recipeId) : [recipeId, ...prev];
      });
    },
    [showToast]
  );

  const recordExplored = useCallback((foodId: string) => {
    setRecentlyExploredIds((prev) => [foodId, ...prev.filter((id) => id !== foodId)].slice(0, 12));
  }, []);

  const recordSearch = useCallback((query: string) => {
    const trimmed = query.trim();
    if (!trimmed) return;
    setRecentSearches((prev) => [trimmed, ...prev.filter((q) => q.toLowerCase() !== trimmed.toLowerCase())].slice(0, 8));
  }, []);

  const removeRecentSearch = useCallback((query: string) => {
    setRecentSearches((prev) => prev.filter((q) => q.toLowerCase() !== query.toLowerCase()));
  }, []);

  const clearRecentSearches = useCallback(() => {
    setRecentSearches([]);
  }, []);

  const markKnown = useCallback(
    (foodId: string, label?: string) => {
      setKnownFoodIds((prev) => (prev.includes(foodId) ? prev : [foodId, ...prev]));
      showToast(`Got it — we'll prioritise newer dishes beyond ${label ?? 'this one'}`);
    },
    [showToast]
  );

  const markNotInterested = useCallback(
    (foodId: string, label?: string) => {
      setDismissedFoodIds((prev) => (prev.includes(foodId) ? prev : [foodId, ...prev]));
      showToast(`Hidden ${label ?? 'dish'} from recommendations`);
    },
    [showToast]
  );

  const resetFeedback = useCallback(() => {
    setDismissedFoodIds([]);
    setKnownFoodIds([]);
    showToast('Recommendation feedback reset');
  }, [showToast]);

  const updatePreferences = useCallback(
    (next: Partial<UserPreference>) => {
      setPreferences((prev) => ({ ...prev, ...next }));
      if (next.name || next.email) {
        setDemoUser((prev) =>
          prev
            ? {
                ...prev,
                name: next.name ? next.name.trim() || prev.name : prev.name,
                email: next.email ? next.email.trim() || prev.email : prev.email,
              }
            : prev
        );
      }
      showToast('Preferences saved');
    },
    [showToast]
  );

  const createCollection = useCallback(
    (name: string, description: string, coverImage = '/images/foods/masala-dosa.jpg'): Collection => {
      const col: Collection = {
        id: `col-custom-${Date.now()}`,
        slug: slugify(name),
        name: name.trim(),
        description: description.trim() || 'A personal list of dishes to uncover.',
        coverImage,
        foodIds: [],
        tag: 'Personal',
        isCustom: true,
      };
      setCustomCollections((prev) => [col, ...prev]);
      showToast(`Created collection "${col.name}"`);
      return col;
    },
    [showToast]
  );

  const toggleFoodInCollection = useCallback(
    (collectionId: string, foodId: string) => {
      const baseCollection = [...customCollections, ...DEFAULT_COLLECTIONS].find((c) => c.id === collectionId);
      const current = collectionFoodOverrides[collectionId] ?? baseCollection?.foodIds ?? [];
      const exists = current.includes(foodId);
      const next = exists ? current.filter((id) => id !== foodId) : [foodId, ...current];
      setCollectionFoodOverrides((prev) => ({ ...prev, [collectionId]: next }));
      showToast(
        exists
          ? `Removed from ${baseCollection?.name ?? 'collection'}`
          : `Added to ${baseCollection?.name ?? 'collection'}`
      );
    },
    [collectionFoodOverrides, customCollections, showToast]
  );

  const deleteCollection = useCallback(
    (collectionId: string) => {
      setCustomCollections((prev) => prev.filter((c) => c.id !== collectionId));
      showToast('Collection removed');
    },
    [showToast]
  );

  const addSubmission = useCallback(
    (payload: Omit<CommunitySubmission, 'id' | 'submittedAt' | 'status'>): CommunitySubmission => {
      const sub: CommunitySubmission = {
        ...payload,
        id: `sub-${Date.now()}`,
        submittedAt: new Date().toISOString().slice(0, 10),
        status: 'pending',
      };
      setSubmissions((prev) => [sub, ...prev]);
      showToast('Submission sent for review');
      return sub;
    },
    [showToast]
  );

  const updateSubmissionStatus = useCallback(
    (id: string, status: SubmissionStatus, reviewerNote?: string) => {
      setSubmissions((prev) =>
        prev.map((sub) =>
          sub.id === id ? { ...sub, status, reviewerNote: reviewerNote ?? sub.reviewerNote } : sub
        )
      );
      showToast(`Submission marked as ${status.replace('-', ' ')}`);
    },
    [showToast]
  );

  const signInDemo = useCallback(
    (user: DemoUser) => {
      setDemoUser(user);
      setPreferences((prev) => ({ ...prev, name: user.name, email: user.email }));
      showToast(`Signed in as ${user.name}`);
    },
    [showToast]
  );

  const signOutDemo = useCallback(() => {
    revokeOAuthSessions();
    setDemoUser(null);
    showToast('Signed out');
  }, [showToast]);

  return (
    <AppStateContext.Provider
      value={{
        savedFoodIds,
        triedFoodIds,
        savedRecipeIds,
        recentlyExploredIds,
        recentSearches,
        dismissedFoodIds,
        knownFoodIds,
        preferences,
        collections,
        submissions,
        demoUser,
        toastMessage,
        showToast,
        toggleSaveFood,
        toggleTriedFood,
        toggleSaveRecipe,
        recordExplored,
        recordSearch,
        removeRecentSearch,
        clearRecentSearches,
        markKnown,
        markNotInterested,
        resetFeedback,
        updatePreferences,
        createCollection,
        toggleFoodInCollection,
        deleteCollection,
        addSubmission,
        updateSubmissionStatus,
        signInDemo,
        signOutDemo,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used inside AppStateProvider');
  return ctx;
}
