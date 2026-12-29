import { FOODS, FOOD_BY_ID, FOOD_BY_SLUG } from '@/data/foods';
import { RECIPES, RECIPE_BY_FOOD_SLUG, RECIPE_BY_ID } from '@/data/recipes';
import { COLLECTIONS } from '@/data/collections';
import type { Collection, DietaryType, Food, Recipe, TasteTag, TextureTag } from '@/types';

export interface ExploreFilters {
  query?: string;
  categories?: string[];
  regions?: string[];
  cuisines?: string[];
  tastes?: TasteTag[];
  textures?: TextureTag[];
  dietary?: DietaryType[];
  ingredients?: string[];
  maxPrepMinutes?: number;
  sortBy?: 'popular' | 'quickest' | 'name-asc' | 'spice-desc' | 'spice-asc';
}

export const foodService = {
  getAllFoods(): Food[] {
    return FOODS;
  },

  getFoodBySlug(slug: string): Food | undefined {
    return FOOD_BY_SLUG[slug];
  },

  getFoodById(id: string): Food | undefined {
    return FOOD_BY_ID[id];
  },

  getRelatedFoods(food: Food): Food[] {
    return food.relatedSlugs
      .map((s) => FOOD_BY_SLUG[s])
      .filter((f): f is Food => Boolean(f));
  },

  getFoodsByFeatured(tag: string): Food[] {
    return FOODS.filter((f) => f.featuredIn?.includes(tag));
  },

  getSurpriseFood(excludeSlug?: string): Food {
    const pool = excludeSlug ? FOODS.filter((f) => f.slug !== excludeSlug) : FOODS;
    return pool[Math.floor(Math.random() * pool.length)] ?? FOODS[0];
  },

  filterFoods(filters: ExploreFilters): Food[] {
    const q = filters.query?.trim().toLowerCase() ?? '';

    const filtered = FOODS.filter((food) => {
      if (q) {
        const haystack = [
          food.name,
          ...(food.altNames ?? []),
          food.region,
          food.state,
          food.cuisine,
          food.shortDescription,
          ...food.taste,
          ...food.texture,
          ...food.ingredients,
          ...food.categories,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      if (filters.categories && filters.categories.length > 0 && !filters.categories.includes('All')) {
        const matchesAnyCategory = filters.categories.every((cat) => {
          const lower = cat.toLowerCase();
          if (lower === 'vegetarian') return food.dietaryType === 'vegetarian' || food.dietaryType === 'vegan';
          if (lower === 'non-vegetarian') return food.dietaryType === 'non-vegetarian' || food.dietaryType === 'eggetarian';
          if (lower === 'spicy') return food.spiceLevel >= 2 || food.taste.includes('Spicy');
          return (
            food.categories.some((c) => c.toLowerCase() === lower) ||
            food.commonlyEaten.some((o) => o.toLowerCase() === lower) ||
            food.state.toLowerCase().includes(lower) ||
            food.region.toLowerCase().includes(lower)
          );
        });
        if (!matchesAnyCategory) return false;
      }

      if (filters.regions && filters.regions.length > 0) {
        const ok = filters.regions.some(
          (r) =>
            food.state.toLowerCase().includes(r.toLowerCase()) ||
            food.region.toLowerCase().includes(r.toLowerCase())
        );
        if (!ok) return false;
      }

      if (filters.cuisines && filters.cuisines.length > 0) {
        if (!filters.cuisines.includes(food.cuisine)) return false;
      }

      if (filters.tastes && filters.tastes.length > 0) {
        if (!filters.tastes.some((t) => food.taste.includes(t))) return false;
      }

      if (filters.textures && filters.textures.length > 0) {
        if (!filters.textures.some((t) => food.texture.includes(t))) return false;
      }

      if (filters.dietary && filters.dietary.length > 0) {
        const matchDiet = filters.dietary.some((d) => {
          if (d === 'vegetarian') return food.dietaryType === 'vegetarian' || food.dietaryType === 'vegan';
          return food.dietaryType === d;
        });
        if (!matchDiet) return false;
      }

      if (filters.ingredients && filters.ingredients.length > 0) {
        const ok = filters.ingredients.every((ing) =>
          food.ingredients.some((fi) => fi.toLowerCase().includes(ing.toLowerCase()))
        );
        if (!ok) return false;
      }

      if (filters.maxPrepMinutes && food.prepTimeMinutes > filters.maxPrepMinutes) {
        return false;
      }

      return true;
    });

    const sorted = [...filtered];
    switch (filters.sortBy) {
      case 'quickest':
        sorted.sort((a, b) => a.prepTimeMinutes - b.prepTimeMinutes);
        break;
      case 'name-asc':
        sorted.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'spice-desc':
        sorted.sort((a, b) => b.spiceLevel - a.spiceLevel);
        break;
      case 'spice-asc':
        sorted.sort((a, b) => a.spiceLevel - b.spiceLevel);
        break;
      case 'popular':
      default:
        sorted.sort((a, b) => b.popularityScore - a.popularityScore);
        break;
    }

    return sorted;
  },

  getAllRecipes(): Recipe[] {
    return RECIPES;
  },

  getRecipeById(id: string): Recipe | undefined {
    return RECIPE_BY_ID[id];
  },

  getRecipeByFoodSlug(slug: string): Recipe | undefined {
    return RECIPE_BY_FOOD_SLUG[slug];
  },

  getCollections(): Collection[] {
    return COLLECTIONS;
  },

  getFilterOptions() {
    const regions = Array.from(
      new Set([
        'Tamil Nadu',
        'Kerala',
        'Karnataka',
        'Andhra Pradesh',
        'Telangana',
        'Maharashtra',
        'Gujarat',
        'Rajasthan',
        'West Bengal',
        'Punjab',
      ])
    );
    const cuisines = Array.from(new Set(FOODS.map((f) => f.cuisine))).sort();
    const ingredients = Array.from(
      new Set(
        FOODS.flatMap((f) => f.ingredients)
          .map((i) => i.split('(')[0].trim())
          .filter((i) => i.length < 24)
      )
    )
      .slice(0, 18)
      .sort();

    return { regions, cuisines, ingredients };
  },
};
