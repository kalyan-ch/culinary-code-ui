export interface IngredientDTO {
  id?: string;
  name: string;
  unit?: string;
  notes?: string;
  quantity?: number;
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
}

export type RecipeUpdateRequest = RecipeCreateRequest;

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
