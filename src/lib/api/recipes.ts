import { apiClient } from "./client";
import type {
  Page,
  RecipeCreateRequest,
  RecipeDTO,
  RecipeDetailDTO,
  RecipeImportDraft,
  RecipeUpdateRequest,
} from "./types";

export interface ListRecipesParams {
  /** Matches anywhere in the title, ignoring case. */
  q?: string;
  cuisine?: string;
  tag?: string;
  /** Restrict to the signed-in user's own recipes; otherwise theirs plus published ones. */
  mine?: boolean;
  page?: number;
  size?: number;
  /** Spring's sort, e.g. "createdAt,desc". */
  sort?: string;
}

export function listRecipes(params: ListRecipesParams = {}) {
  const query = new URLSearchParams();
  if (params.q) query.set("q", params.q);
  if (params.cuisine) query.set("cuisine", params.cuisine);
  if (params.tag) query.set("tag", params.tag);
  if (params.mine) query.set("mine", "true");
  query.set("page", String(params.page ?? 0));
  query.set("size", String(params.size ?? 12));
  if (params.sort) query.set("sort", params.sort);

  return apiClient.get<Page<RecipeDTO>>(`/api/v1/recipe?${query.toString()}`);
}

export function getRecipe(id: string) {
  return apiClient.get<RecipeDetailDTO>(`/api/v1/recipe/${id}`);
}

export function createRecipe(body: RecipeCreateRequest) {
  return apiClient.post<RecipeDetailDTO>("/api/v1/recipe/create", body);
}

/** Reads a recipe page into a draft. Saves nothing; save the reviewed draft with createRecipe. */
export function importRecipe(url: string) {
  return apiClient.post<RecipeImportDraft>("/api/v1/recipe/import", { url });
}

export function updateRecipe(id: string, body: RecipeUpdateRequest) {
  return apiClient.put<RecipeDetailDTO>(`/api/v1/recipe/${id}`, body);
}

export function deleteRecipe(id: string) {
  return apiClient.delete<void>(`/api/v1/recipe/${id}`);
}

/** A web page checked to hold a single importable recipe; not yet imported. */
export interface WebRecipe {
  /** The recipe's own name, not the page title. */
  title: string;
  url: string;
  site: string;
  description: string;
  totalMinutes: number | null;
  ingredientCount: number;
}

/** One picked page's import: the saved recipe, or why it failed. */
export interface ImportedRecipe {
  url: string;
  recipeId: string | null;
  title: string | null;
  /** Imported before, so the existing recipe was reused. */
  existing: boolean;
  error: string | null;
}

/** Searches the web for recipe pages; nothing is saved. 503 until the server has a search key. */
export function searchWebRecipes(q: string) {
  return apiClient.get<WebRecipe[]>(`/api/v1/recipe/web/search?q=${encodeURIComponent(q)}`);
}

/** Imports the picked pages as the user's private recipes. */
export function importWebRecipes(urls: string[]) {
  return apiClient.post<ImportedRecipe[]>("/api/v1/recipe/web/import", { urls });
}
