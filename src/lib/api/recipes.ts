import { apiClient } from "./client";
import type {
  Page,
  RecipeCreateRequest,
  RecipeDTO,
  RecipeDetailDTO,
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
}

export function listRecipes(params: ListRecipesParams = {}) {
  const query = new URLSearchParams();
  if (params.q) query.set("q", params.q);
  if (params.cuisine) query.set("cuisine", params.cuisine);
  if (params.tag) query.set("tag", params.tag);
  if (params.mine) query.set("mine", "true");
  query.set("page", String(params.page ?? 0));
  query.set("size", String(params.size ?? 12));

  return apiClient.get<Page<RecipeDTO>>(`/api/v1/recipe?${query.toString()}`);
}

export function getRecipe(id: string) {
  return apiClient.get<RecipeDetailDTO>(`/api/v1/recipe/${id}`);
}

export function createRecipe(body: RecipeCreateRequest) {
  return apiClient.post<RecipeDetailDTO>("/api/v1/recipe/create", body);
}

export function updateRecipe(id: string, body: RecipeUpdateRequest) {
  return apiClient.put<RecipeDetailDTO>(`/api/v1/recipe/${id}`, body);
}

export function deleteRecipe(id: string) {
  return apiClient.delete<void>(`/api/v1/recipe/${id}`);
}
