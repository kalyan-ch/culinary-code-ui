import { apiClient } from "./client";
import type { IngredientOption } from "./types";

export function getIngredients() {
  return apiClient.get<IngredientOption[]>("/api/v1/ingredients");
}
