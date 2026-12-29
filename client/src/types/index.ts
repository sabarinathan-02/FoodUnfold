export type DietaryType = 'vegetarian' | 'non-vegetarian' | 'eggetarian' | 'vegan';

export type TasteTag = 'Spicy' | 'Tangy' | 'Mild' | 'Sweet' | 'Savoury' | 'Nutty' | 'Aromatic' | 'Refreshing';

export type TextureTag = 'Crispy' | 'Soft' | 'Fluffy' | 'Chewy' | 'Creamy' | 'Crunchy' | 'Flaky' | 'Tender' | 'Spongy' | 'Silky';

export type OccasionTag =
  | 'Breakfast'
  | 'Lunch'
  | 'Dinner'
  | 'Evening snack'
  | 'Street food'
  | 'Festival'
  | 'Special occasions'
  | 'Dessert';

export type DifficultyLevel = 'Easy' | 'Medium' | 'Traditional';

export interface FoodVariation {
  name: string;
  note: string;
  tasteHint?: string;
}

export interface Ingredient {
  id: string;
  name: string;
  group?: string;
  quantity?: number;
  unit?: string;
  notes?: string;
  isKey?: boolean;
}

export interface Food {
  id: string;
  slug: string;
  name: string;
  altNames?: string[];
  image: string;
  imageAlt: string;
  region: string;
  state: string;
  country: string;
  cuisine: string;
  shortDescription: string;
  tasteHint: string;
  origin: string;
  originStory: string;
  originNote?: string;
  taste: TasteTag[];
  texture: TextureTag[];
  commonlyEaten: OccasionTag[];
  ingredients: string[];
  variations: FoodVariation[];
  relatedSlugs: string[];
  recipeId: string;
  categories: string[];
  dietaryType: DietaryType;
  prepTimeMinutes: number;
  spiceLevel: 0 | 1 | 2 | 3; // 0 none, 1 mild, 2 medium, 3 spicy
  popularityScore: number;
  featuredIn?: string[];
}

export interface RecipeStep {
  stepNumber: number;
  title: string;
  instruction: string;
  durationMinutes?: number;
  tip?: string;
  image?: string;
}

export interface Recipe {
  id: string;
  foodId: string;
  foodSlug: string;
  title: string;
  summary: string;
  prepMinutes: number;
  cookMinutes: number;
  totalMinutes: number;
  difficulty: DifficultyLevel;
  defaultServings: number;
  image: string;
  ingredients: Ingredient[];
  steps: RecipeStep[];
  servingSuggestions: string[];
}

export interface Collection {
  id: string;
  slug: string;
  name: string;
  description: string;
  coverImage: string;
  foodIds: string[];
  tag: string;
  isCustom?: boolean;
}

export type MenuMatchStatus = 'confirmed' | 'possible' | 'unverified';

export interface Restaurant {
  id: string;
  name: string;
  city: string;
  area: string;
  address: string;
  distanceKm: number;
  rating: number;
  reviewCount: number;
  priceLevel: '₹' | '₹₹' | '₹₹₹';
  openNow: boolean;
  hoursText: string;
  matchStatus: MenuMatchStatus;
  matchingDishes: string[];
  cuisineTags: string[];
  image: string;
  sampleNote: string;
  coordinates: { x: number; y: number }; // percentage on demo map canvas
}

export interface UserPreference {
  name: string;
  location: string;
  email: string;
  dietary: DietaryType[];
  favouriteCuisines: string[];
  tastePreferences: TasteTag[];
  texturePreferences: TextureTag[];
  favouriteIngredients: string[];
  avoidIngredients: string[];
  familiarityMode: 'familiar' | 'balanced' | 'adventurous';
}

export type SubmissionStatus = 'pending' | 'approved' | 'rejected' | 'changes-requested';

export interface CommunitySubmission {
  id: string;
  type: 'dish' | 'recipe' | 'regional-info';
  dishName: string;
  region: string;
  cuisine: string;
  description: string;
  ingredients: string;
  preparationInfo: string;
  foodStory: string;
  imageUrl: string;
  contributorName: string;
  contributorEmail: string;
  submittedAt: string;
  status: SubmissionStatus;
  reviewerNote?: string;
}

export interface RecommendationResult {
  food: Food;
  score: number;
  reason: string;
}

export interface SearchInterpretation {
  query: string;
  detectedTastes: TasteTag[];
  detectedTextures: TextureTag[];
  detectedRegions: string[];
  detectedDietary: DietaryType[];
  detectedOccasions: string[];
  detectedIngredients: string[];
  maxMinutes?: number;
  similarTo?: string;
}
