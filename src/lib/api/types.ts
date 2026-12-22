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
  servings?: number;
  prepTimeMinutes?: number;
  cookTimeMinutes?: number;
  imageUrl?: string;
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

export type UnresolvedReason =
  "no_quantity" | "unknown_unit" | "no_nutrition_data" | "no_conversion";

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
  /** What the guided flow was asked for; null for plans made without it. */
  settings: PlanSettings | null;
}

/** The wizard's choices, stored with a plan so "Edit" can reopen the wizard prefilled. */
export interface PlanSettings {
  mealTypes: MealType[] | null;
  diets: string[] | null;
  dailyKcalTarget?: number | null;
  dailyProteinG?: number | null;
  dailyCarbsG?: number | null;
  dailyFibreG?: number | null;
  dailyFatG?: number | null;
  includePublished?: boolean | null;
  maxTotalMinutes?: number | null;
  goal?: Goal | null;
  goalWeightKg?: number | null;
}

export interface MealPlanEntryUpdateRequest {
  plannedDate: string;
  mealType: MealType;
  servings: number;
  notes?: string | null;
}

export interface MealPlanEntryCreateRequest extends Omit<
  MealPlanEntryUpdateRequest,
  "servings"
> {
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
  /** Daily targets per person; each day aims at all the ones given at once, ±10%. */
  dailyKcalTarget?: number;
  dailyProteinG?: number;
  dailyCarbsG?: number;
  dailyFibreG?: number;
  dailyFatG?: number;
}

export interface MealPlanFillResult {
  added: number;
  /** Slots that stayed empty because no matching recipe was left, in slot order. */
  unfilled: { plannedDate: string; mealType: MealType }[];
  /** Recipes left out for missing nutrition data; 0 without a calorie target. */
  excludedIncomplete: number;
  /** Days whose closest pick still missed the target, with their kcal per person. */
  offTarget: { plannedDate: string; missed: NutrientMiss[] }[];
}

export interface GroceryListSummary {
  id: string;
  name: string;
  /** Null for a casual list, or once its meal plan is deleted. */
  mealPlanId: string | null;
  itemCount: number;
  checkedCount: number;
  /** The part of its plan it covers (usually a week); both null for the whole plan. */
  fromDate: string | null;
  toDate: string | null;
}

export interface GroceryItem {
  id: string;
  name: string;
  /** Null when no recipe gave an amount ("salt"). */
  quantity: number | null;
  /** "each" means a count; null when there's no quantity. */
  unit: string | null;
  /** The ingredient's aisle; "other" for invented ingredients and manual items. */
  category: string;
  checked: boolean;
  /** Added by hand: kept when the list is rebuilt from its plan. */
  manual: boolean;
  /** Titles of the planned recipes this item is for. */
  recipes: string[];
}

export interface GroceryListDetail {
  id: string;
  name: string;
  mealPlanId: string | null;
  mealPlanName: string | null;
  items: GroceryItem[];
  fromDate: string | null;
  toDate: string | null;
}

export interface GroceryItemCreateRequest {
  name: string;
  quantity?: number | null;
  unit?: string | null;
}

export interface NutrientMiss {
  nutrient: (typeof TARGETS)[number]["key"];
  /** The day's total per person, and the target; kcal or grams. */
  actual: number;
  target: number;
}

/** The nutrients auto-fill can aim at, with their request field and display unit. */
export const TARGETS = [
  { key: "kcal", field: "dailyKcalTarget", label: "Calories", unit: "kcal" },
  { key: "proteinG", field: "dailyProteinG", label: "Protein", unit: "g" },
  { key: "carbsG", field: "dailyCarbsG", label: "Carbs", unit: "g" },
  { key: "fibreG", field: "dailyFibreG", label: "Fibre", unit: "g" },
  { key: "fatG", field: "dailyFatG", label: "Fat", unit: "g" },
] as const;

// --- Guided meal-plan flow (PLAN_WIZARD_PLAN.md) ---

export type Sex = "male" | "female";
export const ACTIVITIES = [
  ["sedentary", "Sedentary", "Little or no exercise"],
  ["light", "Lightly active", "Exercise 1–3 days a week"],
  ["moderate", "Moderately active", "Exercise 3–5 days a week"],
  ["active", "Very active", "Hard exercise 6–7 days a week"],
  ["very_active", "Extra active", "Physical job or training twice a day"],
] as const;
export type Activity = (typeof ACTIVITIES)[number][0];
export const GOALS = [
  ["lose", "Lose weight", "About 0.5 kg a week"],
  ["maintain", "Stay where I am", "Keep your current weight"],
  ["gain", "Gain weight", "About 0.25 kg a week"],
] as const;
export type Goal = (typeof GOALS)[number][0];
/** Diets a plan can be limited to; each is also a recipe tag. */
export const DIETS = [
  "vegetarian",
  "vegan",
  "pescatarian",
  "gluten-free",
  "dairy-free",
  "nut-free",
  "egg-free",
  "halal",
] as const;

export interface DailyTargets {
  kcal: number;
  proteinG: number;
  carbsG: number;
  fibreG: number;
  fatG: number;
}

/** The person's stats. Goals belong to plans (PlanSettings.goal), not here. */
export interface ProfileRequest {
  sex: Sex;
  age: number;
  heightCm: number;
  weightKg: number;
  activity: Activity;
  diets: string[];
}

export interface Profile extends ProfileRequest {
  /** The formula's daily targets, per person, for each goal a plan can have. */
  targetsByGoal: Record<Goal, DailyTargets>;
}

export interface DraftEntry {
  plannedDate: string;
  mealType: MealType;
  recipeId: string;
  /** 1 and none when left out; an edited plan keeps its own. */
  servings?: number;
  notes?: string | null;
}

export interface MealPlanGenerateRequest {
  startDate: string;
  days: number;
  mealTypes: MealType[];
  diets: string[];
  dailyKcalTarget?: number;
  dailyProteinG?: number;
  dailyCarbsG?: number;
  dailyFibreG?: number;
  dailyFatG?: number;
  includePublished: boolean;
  maxTotalMinutes?: number;
  /** Meals to leave as they are; they count towards their day's totals. */
  keep?: DraftEntry[];
  /** Recipes never to pick. */
  avoid?: string[];
  /** false leaves open slots empty, for a draft of just the kept meals. */
  fillEmpty?: boolean;
}

export interface MealPlanDraft {
  startDate: string;
  endDate: string;
  /** Unsaved: ids are null. One serving each. */
  entries: MealPlanEntry[];
  days: { date: string; totals: Nutrients; missed: NutrientMiss[] }[];
  groceries: GroceryItem[];
  excludedIncomplete: number;
  unfilled: { plannedDate: string; mealType: MealType }[];
}

export interface SavedPlan {
  plan: MealPlanDetail;
  groceryListId: string;
}
