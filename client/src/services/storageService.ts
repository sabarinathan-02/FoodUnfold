export const STORAGE_KEYS = {
  SAVED_FOODS: 'foodunfold.savedFoods',
  TRIED_FOODS: 'foodunfold.triedFoods',
  SAVED_RECIPES: 'foodunfold.savedRecipes',
  RECENTLY_EXPLORED: 'foodunfold.recentlyExplored',
  RECENT_SEARCHES: 'foodunfold.recentSearches',
  DISMISSED_FOODS: 'foodunfold.dismissedFoods',
  KNOWN_FOODS: 'foodunfold.knownFoods',
  PREFERENCES: 'foodunfold.preferences',
  CUSTOM_COLLECTIONS: 'foodunfold.customCollections',
  COLLECTION_FOODS: 'foodunfold.collectionFoods',
  SUBMISSIONS: 'foodunfold.submissions',
  DEMO_USER: 'foodunfold.demoUser',
  ACCOUNTS: 'foodunfold.accounts',
  INGREDIENT_CHECKS: 'foodunfold.ingredientChecks',
} as const;

export function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-browsing errors gracefully
  }
}
