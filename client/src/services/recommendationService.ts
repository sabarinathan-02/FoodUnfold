import { FOODS } from '@/data/foods';
import type { Food, RecommendationResult, UserPreference } from '@/types';

/**
 * Deterministic recommendation engine built on local mock data.
 * Designed behind a clean service interface so a backend engine can replace it later.
 */
export function getRecommendations(
  preferences: UserPreference,
  options: {
    triedIds?: string[];
    knownIds?: string[];
    dismissedIds?: string[];
    mode?: 'default' | 'similar' | 'different';
    anchorFood?: Food;
    limit?: number;
  } = {}
): RecommendationResult[] {
  const { triedIds = [], knownIds = [], dismissedIds = [], mode = 'default', anchorFood, limit = 8 } = options;
  const dismissedSet = new Set(dismissedIds);
  const triedSet = new Set(triedIds);
  const knownSet = new Set(knownIds);

  const scored: RecommendationResult[] = FOODS.filter((f) => !dismissedSet.has(f.id)).map((food) => {
    let score = 0;
    const reasons: string[] = [];

    // Dietary alignment
    if (preferences.dietary.length > 0) {
      const matchesDiet = preferences.dietary.some((d) => {
        if (d === 'vegetarian') return food.dietaryType === 'vegetarian' || food.dietaryType === 'vegan';
        if (d === 'vegan') return food.dietaryType === 'vegan';
        return food.dietaryType === d;
      });
      if (matchesDiet) {
        score += 18;
      } else {
        score -= 40;
      }
    }

    // Avoid ingredients penalty
    const avoidedHit = preferences.avoidIngredients.some((ing) =>
      food.ingredients.some((fi) => fi.toLowerCase().includes(ing.toLowerCase()))
    );
    if (avoidedHit) score -= 50;

    // Favourite cuisines
    if (preferences.favouriteCuisines.some((c) => food.cuisine.toLowerCase().includes(c.toLowerCase()))) {
      score += 14;
      reasons.push(food.cuisine);
    }

    // Taste preferences
    const matchedTastes = food.taste.filter((t) => preferences.tastePreferences.includes(t));
    if (matchedTastes.length > 0) {
      score += matchedTastes.length * 8;
      reasons.push(matchedTastes[0].toLowerCase());
    }

    // Texture preferences
    const matchedTextures = food.texture.filter((t) => preferences.texturePreferences.includes(t));
    if (matchedTextures.length > 0) {
      score += matchedTextures.length * 8;
      reasons.push(matchedTextures[0].toLowerCase());
    }

    // Favourite ingredients
    const matchedIngredients = preferences.favouriteIngredients.filter((ing) =>
      food.ingredients.some((fi) => fi.toLowerCase().includes(ing.toLowerCase()))
    );
    if (matchedIngredients.length > 0) {
      score += matchedIngredients.length * 5;
      reasons.push(matchedIngredients[0].toLowerCase());
    }

    // Familiarity vs novelty
    if (preferences.familiarityMode === 'adventurous') {
      if (!triedSet.has(food.id) && !knownSet.has(food.id)) score += 12;
      score += (100 - food.popularityScore) * 0.6;
    } else if (preferences.familiarityMode === 'familiar') {
      score += food.popularityScore * 0.2;
    } else {
      if (!knownSet.has(food.id)) score += 6;
      score += food.popularityScore * 0.08;
    }

    if (knownSet.has(food.id)) score -= 18;
    if (triedSet.has(food.id)) score -= 8;

    // Interactive feedback modes
    if (mode === 'similar' && anchorFood) {
      if (food.id === anchorFood.id) score -= 100;
      if (food.cuisine === anchorFood.cuisine) score += 20;
      score += food.texture.filter((t) => anchorFood.texture.includes(t)).length * 10;
      score += food.taste.filter((t) => anchorFood.taste.includes(t)).length * 8;
    } else if (mode === 'different' && anchorFood) {
      if (food.id === anchorFood.id) score -= 100;
      if (food.cuisine !== anchorFood.cuisine) score += 20;
      if (food.state !== anchorFood.state) score += 12;
      const sharedTastes = food.taste.filter((t) => anchorFood.taste.includes(t)).length;
      score -= sharedTastes * 6;
    }

    const reasonText =
      mode === 'similar' && anchorFood
        ? `Similar taste & texture profile to ${anchorFood.name}.`
        : mode === 'different' && anchorFood
          ? `A fresh regional contrast to ${anchorFood.name} from ${food.region}.`
          : reasons.length >= 2
            ? `Recommended because you enjoy ${reasons.slice(0, 2).join(' and ')} dishes.`
            : reasons.length === 1
              ? `Matches your preference for ${reasons[0]} flavours.`
              : `A well-loved dish from ${food.region} worth exploring.`;

    return {
      food,
      score,
      reason: reasonText,
    };
  });

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
