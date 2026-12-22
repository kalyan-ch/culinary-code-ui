import { apiClient } from "./client";
import type {
  GroceryItem,
  GroceryItemCreateRequest,
  GroceryListDetail,
  GroceryListSummary,
} from "./types";

const BASE = "/api/v1/grocery-lists";

export function listGroceryLists() {
  return apiClient.get<GroceryListSummary[]>(BASE);
}

export function getGroceryList(id: string) {
  return apiClient.get<GroceryListDetail>(`${BASE}/${id}`);
}

/**
 * With a meal plan the list is generated from it (only fromDate–toDate when given, e.g. one
 * week); without one it's a casual list.
 */
export function createGroceryList(name: string, mealPlanId?: string, fromDate?: string, toDate?: string) {
  return apiClient.post<GroceryListDetail>(BASE, { name, mealPlanId, fromDate, toDate });
}

export function deleteGroceryList(id: string) {
  return apiClient.delete<void>(`${BASE}/${id}`);
}

export function rebuildGroceryList(id: string) {
  return apiClient.post<GroceryListDetail>(`${BASE}/${id}/rebuild`);
}

export function addGroceryItem(listId: string, body: GroceryItemCreateRequest) {
  return apiClient.post<GroceryItem>(`${BASE}/${listId}/items`, body);
}

export function checkGroceryItem(
  listId: string,
  itemId: string,
  checked: boolean,
) {
  return apiClient.put<GroceryItem>(`${BASE}/${listId}/items/${itemId}`, {
    checked,
  });
}

export function removeGroceryItem(listId: string, itemId: string) {
  return apiClient.delete<void>(`${BASE}/${listId}/items/${itemId}`);
}
