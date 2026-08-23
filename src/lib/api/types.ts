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
