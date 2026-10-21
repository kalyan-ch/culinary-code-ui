export interface IngredientDTO {
  id?: string;
  name: string;
  unit?: string;
  notes?: string;
  quantity?: number;
  /** The original line an imported ingredient was parsed from. */
  rawText?: string;
}

export interface RecipeStepDTO {
  stepNumber?: number;
  instruction: string;
  timerMinutes?: number;
}

/** An entry of the shared ingredient catalogue, offered by the recipe form's picker. */
export interface IngredientOption {
  id: string;
  name: string;
  category?: string;
  defaultUnit?: string;
}

export interface TagDTO {
  id: string;
  name: string;
}

export interface RecipeDTO {
  id: string;
  title: string;
  description?: string;
  cuisine?: string;
  tags: string[];
  published: boolean;
  owned: boolean;
}

/** Rounded for display: kcal and mg whole, grams to 1 decimal. Estimates from USDA data. */
export interface Nutrients {
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  satFatG: number;
  fibreG: number;
  sugarsG: number;
  sodiumMg: number;
}

export type UnresolvedReason = "no_quantity" | "unknown_unit" | "no_nutrition_data" | "no_conversion";

export interface RecipeNutrition {
  total: Nutrients;
  /** Null when the recipe has no servings. */
  perServing: Nutrients | null;
  complete: boolean;
  unresolved: { ingredient: string; reason: UnresolvedReason }[];
  /** To-taste spices and condiments, counted as zero. */
  notCounted: string[];
}

export interface RecipeDetailDTO {
  id: string;
  title: string;
  description?: string;
  cookTimeMinutes?: number;
  prepTimeMinutes?: number;
  servings?: number;
  cuisine?: string;
  ingredients: IngredientDTO[];
  steps: RecipeStepDTO[];
  tags: string[];
  published: boolean;
  owned: boolean;
  imageUrl?: string;
  /** Both absent for a recipe typed in by hand. */
  sourceUrl?: string;
  sourceName?: string;
  /** Absent when the recipe has no ingredients. */
  nutrition?: RecipeNutrition | null;
}

export interface RecipeCreateRequest {
  title: string;
  description?: string;
  cookTimeMinutes?: number;
  prepTimeMinutes?: number;
  servings?: number;
  ingredients: IngredientDTO[];
  steps: RecipeStepDTO[];
  tags: string[];
  cuisine?: string;
  imageUrl?: string;
  published: boolean;
  /** Set only when saving an import; marks the recipe as imported. Ignored on update. */
  sourceUrl?: string;
  sourceName?: string;
}

export type RecipeUpdateRequest = RecipeCreateRequest;

/** What POST /recipe/import returns: the form's fields, unsaved, for the user to review. */
export interface RecipeImportDraft {
  title: string;
  description?: string;
  servings?: number;
  prepTimeMinutes?: number;
  cookTimeMinutes?: number;
  /** The site's raw value; may not be in CUISINES. */
  cuisine?: string;
  imageUrl?: string;
  ingredients: (IngredientDTO & { rawText: string })[];
  steps: { instruction: string }[];
  /** Curated tag names only. */
  tags: string[];
  sourceUrl: string;
  sourceName: string;
  /** Set when the user already imported this URL. */
  existingRecipeId?: string;
  warnings: string[];
}

export interface UserDTO {
  id: string;
  email: string;
  displayName: string;
}

export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

/** Display order for the grid and the meal selects; values match the API's lower-case enum. */
export const MEAL_TYPES = ["breakfast", "lunch", "dinner", "snack"] as const;
export type MealType = (typeof MEAL_TYPES)[number];

/** Dates are ISO `YYYY-MM-DD` calendar days, not instants — see lib/dates.ts. */
export interface MealPlanRequest {
  name: string;
  startDate: string;
  endDate: string;
}

export interface MealPlanSummary extends MealPlanRequest {
  id: string;
  entryCount: number;
}

export interface MealPlanEntry {
  id: string;
  plannedDate: string;
  mealType: MealType;
  servings: number;
  notes: string | null;
  /** Both null when the recipe was unpublished by its owner; `available` is then false. */
  recipeId: string | null;
  recipeTitle: string | null;
  available: boolean;
  /** One serving's worth; null when the entry is unavailable. */
  nutrition: { perServing: Nutrients | null; complete: boolean } | null;
}

export interface MealPlanDetail extends MealPlanRequest {
  id: string;
  entries: MealPlanEntry[];
}

export interface MealPlanEntryUpdateRequest {
  plannedDate: string;
  mealType: MealType;
  servings: number;
  notes?: string | null;
}

export interface MealPlanEntryCreateRequest extends Omit<MealPlanEntryUpdateRequest, "servings"> {
  recipeId: string;
  /** Null lets the API use the recipe's own servings. */
  servings?: number | null;
}

/** Every field is optional; the API defaults to dinners over the whole plan, own recipes only. */
export interface MealPlanFillRequest {
  mealTypes?: MealType[];
  from?: string;
  to?: string;
  includePublished?: boolean;
  /** A tag name, matched case-insensitively. */
  tag?: string;
  cuisine?: string;
  maxTotalMinutes?: number;
  /** Aims each day at this many kcal per person, ±10%. */
  dailyKcalTarget?: number;
}

export interface MealPlanFillResult {
  added: number;
  /** Slots that stayed empty because no matching recipe was left, in slot order. */
  unfilled: { plannedDate: string; mealType: MealType }[];
  /** Recipes left out for missing nutrition data; 0 without a calorie target. */
  excludedIncomplete: number;
  /** Days whose closest pick still missed the target, with their kcal per person. */
  offTarget: { plannedDate: string; kcal: number }[];
}
