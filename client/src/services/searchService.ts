import { FOODS } from '@/data/foods';
import type { DietaryType, Food, SearchInterpretation, TasteTag, TextureTag } from '@/types';

const TASTE_KEYWORDS: TasteTag[] = ['Spicy', 'Tangy', 'Mild', 'Sweet', 'Savoury', 'Nutty', 'Aromatic', 'Refreshing'];
const TEXTURE_KEYWORDS: TextureTag[] = ['Crispy', 'Soft', 'Fluffy', 'Chewy', 'Creamy', 'Crunchy', 'Flaky', 'Tender', 'Spongy', 'Silky'];
const REGION_KEYWORDS = ['Tamil Nadu', 'Madurai', 'Chettinad', 'Kerala', 'Malabar', 'Karnataka', 'Mysuru', 'Andhra Pradesh', 'Andhra', 'Maharashtra', 'Mumbai', 'Gujarat', 'Hyderabad', 'Telangana', 'Punjab', 'Delhi', 'Rajasthan', 'West Bengal', 'Bengal', 'Odisha', 'South India', 'North Indian'];
const OCCASION_KEYWORDS = ['breakfast', 'lunch', 'dinner', 'snack', 'street food', 'sweet', 'dessert', 'festival', 'coffee', 'tea'];
const INGREDIENT_KEYWORDS = ['coconut', 'rice', 'rice flour', 'lentil', 'urad', 'moong', 'jaggery', 'potato', 'tamarind', 'chicken', 'fish', 'egg', 'chickpea', 'peanuts', 'ghee', 'butter', 'sesame', 'pepper', 'curry leaves', 'gram flour', 'besan', 'banana', 'plantain', 'mint', 'garlic', 'coffee', 'milk', 'cardamom'];

export const POPULAR_SEARCHES = [
  'Something crispy and spicy',
  'Vegetarian breakfast under 30 minutes',
  'Sweet dishes from Tamil Nadu',
  'Foods made with coconut',
  'Mumbai street food',
];

export const SUGGESTED_SEARCHES = [
  'Kerala steamed breakfast',
  'Bengali sweet',
  'Rajasthani lunch',
  'Andhra breakfast',
  'Crispy street snacks',
];

export function interpretQuery(rawQuery: string): SearchInterpretation {
  const q = rawQuery.toLowerCase().trim();
  const detectedTastes: TasteTag[] = [];
  const detectedTextures: TextureTag[] = [];
  const detectedRegions: string[] = [];
  const detectedDietary: DietaryType[] = [];
  const detectedOccasions: string[] = [];
  const detectedIngredients: string[] = [];

  for (const taste of TASTE_KEYWORDS) {
    if (q.includes(taste.toLowerCase()) || (taste === 'Savoury' && q.includes('savory'))) {
      detectedTastes.push(taste);
    }
  }
  for (const texture of TEXTURE_KEYWORDS) {
    if (q.includes(texture.toLowerCase()) || (texture === 'Crispy' && q.includes('crisp'))) {
      detectedTextures.push(texture);
    }
  }
  for (const region of REGION_KEYWORDS) {
    if (q.includes(region.toLowerCase())) {
      detectedRegions.push(region);
    }
  }
  if (q.includes('vegetarian') || /\bveg\b/.test(q)) detectedDietary.push('vegetarian');
  if (q.includes('vegan')) detectedDietary.push('vegan');
  if (q.includes('non-veg') || q.includes('non veg') || q.includes('chicken') || q.includes('fish')) {
    detectedDietary.push('non-vegetarian');
  }

  for (const occ of OCCASION_KEYWORDS) {
    if (q.includes(occ)) detectedOccasions.push(occ);
  }
  for (const ing of INGREDIENT_KEYWORDS) {
    if (q.includes(ing)) detectedIngredients.push(ing);
  }

  let maxMinutes: number | undefined;
  const minMatch = q.match(/under\s+(\d+)\s*min/);
  if (minMatch) {
    maxMinutes = Number(minMatch[1]);
  }

  let similarTo: string | undefined;
  const simMatch = q.match(/similar to\s+([a-z\s]+)/);
  if (simMatch) {
    similarTo = simMatch[1].trim();
  }

  return {
    query: rawQuery,
    detectedTastes,
    detectedTextures,
    detectedRegions,
    detectedDietary,
    detectedOccasions,
    detectedIngredients,
    maxMinutes,
    similarTo,
  };
}

export type SearchSuggestionItem =
  | {
      id: string;
      kind: 'recent';
      label: string;
      query: string;
    }
  | {
      id: string;
      kind: 'query';
      label: string;
      query: string;
      badge?: string;
    }
  | {
      id: string;
      kind: 'dish';
      label: string;
      query: string;
      food: Food;
    }
  | {
      id: string;
      kind: 'tag';
      label: string;
      query: string;
      category: 'Ingredient' | 'Region' | 'Cuisine' | 'Taste' | 'Texture';
    };

const SMART_QUERY_TEMPLATES: string[] = [
  ...POPULAR_SEARCHES,
  ...SUGGESTED_SEARCHES,
  'Crispy Tamil Nadu breakfast',
  'Spicy vegetarian dinner',
  'Sweet dishes from Karnataka',
  'Street food in Madurai',
  'Foods made with jaggery',
  'Foods made with tamarind',
  'Foods made with black pepper',
  'Soft steamed breakfast',
  'Quick vegetarian snacks under 30 minutes',
  'Non-vegetarian Chettinad dinner',
  'Bengali sponge sweet',
  'Rajasthani dal baati',
  'Mumbai street food with pav',
  'Kerala tea-time banana snack',
  'South Indian filter coffee',
  'Something similar to masala dosa',
];

function buildAllTags(): Array<{ label: string; category: 'Ingredient' | 'Region' | 'Cuisine' | 'Taste' | 'Texture' }> {
  const seen = new Set<string>();
  const tags: Array<{ label: string; category: 'Ingredient' | 'Region' | 'Cuisine' | 'Taste' | 'Texture' }> = [];

  const push = (label: string, category: 'Ingredient' | 'Region' | 'Cuisine' | 'Taste' | 'Texture') => {
    const clean = label.split('(')[0].trim();
    const key = `${category}:${clean.toLowerCase()}`;
    if (!clean || clean.length > 26 || seen.has(key)) return;
    seen.add(key);
    tags.push({ label: clean, category });
  };

  for (const t of TASTE_KEYWORDS) push(t, 'Taste');
  for (const t of TEXTURE_KEYWORDS) push(t, 'Texture');
  for (const r of REGION_KEYWORDS) push(r, 'Region');
  for (const f of FOODS) {
    push(f.cuisine, 'Cuisine');
    for (const ing of f.ingredients) push(ing, 'Ingredient');
  }
  return tags;
}

const ALL_SEARCH_TAGS = buildAllTags();

export function getSearchSuggestions(
  rawQuery: string,
  recentSearches: string[],
  maxItems = 10
): SearchSuggestionItem[] {
  const q = rawQuery.trim().toLowerCase();
  const items: SearchSuggestionItem[] = [];
  const usedLabels = new Set<string>();

  const addQuery = (item: Extract<SearchSuggestionItem, { kind: 'recent' | 'query' }>) => {
    const key = item.label.toLowerCase();
    if (usedLabels.has(key)) return;
    usedLabels.add(key);
    items.push(item);
  };

  if (!q) {
    // Focused empty input: recent searches -> popular queries -> trending dishes
    for (const recent of recentSearches.slice(0, 3)) {
      addQuery({ id: `recent-${recent}`, kind: 'recent', label: recent, query: recent });
    }
    for (const pop of POPULAR_SEARCHES.slice(0, 4)) {
      addQuery({ id: `pop-${pop}`, kind: 'query', label: pop, query: pop, badge: 'Popular' });
    }
    const trendingDishes = [...FOODS]
      .sort((a, b) => b.popularityScore - a.popularityScore)
      .slice(0, 3);
    for (const food of trendingDishes) {
      items.push({ id: `dish-${food.id}`, kind: 'dish', label: food.name, query: food.name, food });
    }
    return items.slice(0, maxItems);
  }

  // 1. Matching recent searches
  for (const recent of recentSearches) {
    if (recent.toLowerCase().includes(q)) {
      addQuery({ id: `recent-${recent}`, kind: 'recent', label: recent, query: recent });
      if (items.length >= 2) break;
    }
  }

  // 2. Direct dish matches (ranked by prefix > name > altName > cuisine/region/ingredients)
  const matchedDishes = FOODS.map((food) => {
    const nameLower = food.name.toLowerCase();
    let score = 0;
    if (nameLower.startsWith(q)) score = 100;
    else if (nameLower.includes(q)) score = 80;
    else if (food.altNames?.some((a) => a.toLowerCase().includes(q))) score = 70;
    else if (food.ingredients.some((i) => i.toLowerCase().includes(q))) score = 45;
    else if (food.region.toLowerCase().includes(q) || food.state.toLowerCase().includes(q)) score = 40;
    else if (food.cuisine.toLowerCase().includes(q)) score = 38;
    else if (food.taste.some((t) => t.toLowerCase().includes(q)) || food.texture.some((t) => t.toLowerCase().includes(q))) score = 32;
    return { food, score };
  })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || b.food.popularityScore - a.food.popularityScore)
    .slice(0, 4);

  // 3. Matching smart query phrases
  for (const template of SMART_QUERY_TEMPLATES) {
    if (template.toLowerCase().includes(q)) {
      addQuery({ id: `tpl-${template}`, kind: 'query', label: template, query: template });
      if (items.length >= 5) break;
    }
  }

  // 4. Matching attribute/filter tags (ingredients, regions, cuisines, tastes, textures)
  const matchedTags = ALL_SEARCH_TAGS.filter((t) => t.label.toLowerCase().includes(q))
    .sort((a, b) => {
      const aStarts = a.label.toLowerCase().startsWith(q) ? 0 : 1;
      const bStarts = b.label.toLowerCase().startsWith(q) ? 0 : 1;
      return aStarts - bStarts || a.label.length - b.label.length;
    })
    .slice(0, 3);

  for (const tag of matchedTags) {
    const queryText = tag.category === 'Ingredient' ? `Foods made with ${tag.label.toLowerCase()}` : tag.label;
    items.push({
      id: `tag-${tag.category}-${tag.label}`,
      kind: 'tag',
      label: tag.label,
      query: queryText,
      category: tag.category,
    });
  }

  // Append dish cards for instant jump-to-dish navigation
  for (const { food } of matchedDishes) {
    items.push({ id: `dish-${food.id}`, kind: 'dish', label: food.name, query: food.name, food });
  }

  // 5. Fallback natural-language suggestions if query is typed cleanly
  if (items.length === 0) {
    const { results } = searchFoods(rawQuery);
    for (const food of results.slice(0, 4)) {
      items.push({ id: `dish-fb-${food.id}`, kind: 'dish', label: food.name, query: food.name, food });
    }
  }

  return items.slice(0, maxItems);
}

export function searchFoods(rawQuery: string): { results: Food[]; interpretation: SearchInterpretation } {
  const interpretation = interpretQuery(rawQuery);
  const q = rawQuery.toLowerCase().trim();

  if (!q) {
    return { results: FOODS, interpretation };
  }

  // Handle "similar to X"
  if (interpretation.similarTo) {
    const anchor = FOODS.find(
      (f) =>
        f.name.toLowerCase().includes(interpretation.similarTo!) ||
        f.slug.includes(interpretation.similarTo!.replace(/\s+/g, '-'))
    );
    if (anchor) {
      const scored = FOODS.filter((f) => f.id !== anchor.id)
        .map((food) => {
          let score = 0;
          if (anchor.relatedSlugs.includes(food.slug)) score += 6;
          if (food.cuisine === anchor.cuisine) score += 3;
          score += food.texture.filter((t) => anchor.texture.includes(t)).length * 2;
          score += food.taste.filter((t) => anchor.taste.includes(t)).length * 1.5;
          score += food.commonlyEaten.filter((o) => anchor.commonlyEaten.includes(o)).length;
          return { food, score };
        })
        .filter((item) => item.score >= 3)
        .sort((a, b) => b.score - a.score)
        .map((item) => item.food);
      return { results: scored, interpretation };
    }
  }

  const hasStructuredIntents =
    interpretation.detectedTastes.length > 0 ||
    interpretation.detectedTextures.length > 0 ||
    interpretation.detectedRegions.length > 0 ||
    interpretation.detectedDietary.length > 0 ||
    interpretation.detectedOccasions.length > 0 ||
    interpretation.detectedIngredients.length > 0 ||
    Boolean(interpretation.maxMinutes);

  const stopWords = new Set(['something', 'food', 'foods', 'dish', 'dishes', 'made', 'with', 'from', 'and', 'the', 'under', 'minutes', 'min', 'that', 'are', 'for', 'a', 'an', 'in', 'of']);
  const tokens = q.split(/\s+/).filter((t) => t.length > 2 && !stopWords.has(t));

  const scored = FOODS.map((food) => {
    let score = 0;
    const text = [
      food.name,
      ...(food.altNames ?? []),
      food.region,
      food.state,
      food.cuisine,
      food.shortDescription,
      ...food.taste,
      ...food.texture,
      ...food.commonlyEaten,
      ...food.ingredients,
      ...food.categories,
    ]
      .join(' ')
      .toLowerCase();

    if (food.name.toLowerCase() === q) score += 30;
    if (food.name.toLowerCase().includes(q)) score += 18;
    if (text.includes(q)) score += 8;

    for (const token of tokens) {
      if (food.name.toLowerCase().includes(token)) score += 6;
      else if (text.includes(token)) score += 2.5;
    }

    if (hasStructuredIntents) {
      for (const taste of interpretation.detectedTastes) {
        if (food.taste.includes(taste) || (taste === 'Spicy' && food.spiceLevel >= 2)) score += 5;
      }
      for (const tex of interpretation.detectedTextures) {
        if (food.texture.includes(tex)) score += 5;
      }
      for (const reg of interpretation.detectedRegions) {
        if (
          food.region.toLowerCase().includes(reg.toLowerCase()) ||
          food.state.toLowerCase().includes(reg.toLowerCase()) ||
          food.cuisine.toLowerCase().includes(reg.toLowerCase())
        ) {
          score += 6;
        }
      }
      for (const diet of interpretation.detectedDietary) {
        if (diet === 'vegetarian' && (food.dietaryType === 'vegetarian' || food.dietaryType === 'vegan')) score += 5;
        else if (diet === 'vegan' && food.dietaryType === 'vegan') score += 6;
        else if (diet === 'non-vegetarian' && (food.dietaryType === 'non-vegetarian' || food.dietaryType === 'eggetarian')) score += 5;
      }
      for (const occ of interpretation.detectedOccasions) {
        if (
          food.commonlyEaten.some((o) => o.toLowerCase().includes(occ)) ||
          food.categories.some((c) => c.toLowerCase().includes(occ)) ||
          (occ === 'sweet' && food.taste.includes('Sweet'))
        ) {
          score += 4;
        }
      }
      for (const ing of interpretation.detectedIngredients) {
        if (food.ingredients.some((fi) => fi.toLowerCase().includes(ing))) score += 5;
      }
      if (interpretation.maxMinutes) {
        if (food.prepTimeMinutes <= interpretation.maxMinutes) score += 4;
        else score -= 6;
      }
    }

    return { food, score };
  })
    .filter((item) => item.score >= 2.5)
    .sort((a, b) => b.score - a.score);

  return {
    results: scored.map((s) => s.food),
    interpretation,
  };
}
