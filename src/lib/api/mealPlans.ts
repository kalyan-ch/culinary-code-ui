import { apiClient } from "./client";
import type {
  DraftEntry,
  MealPlanDraft,
  MealPlanGenerateRequest,
  SavedPlan,
  MealPlanDetail,
  MealPlanEntry,
  MealPlanEntryCreateRequest,
  MealPlanEntryUpdateRequest,
  MealPlanFillRequest,
  MealPlanFillResult,
  MealPlanRequest,
  MealPlanSummary,
} from "./types";

const BASE = "/api/v1/meal-plans";

export function listMealPlans() {
  return apiClient.get<MealPlanSummary[]>(BASE);
}

export function getMealPlan(id: string) {
  return apiClient.get<MealPlanDetail>(`${BASE}/${id}`);
}

export function updateMealPlan(id: string, body: MealPlanRequest) {
  return apiClient.put<MealPlanDetail>(`${BASE}/${id}`, body);
}

export function deleteMealPlan(id: string) {
  return apiClient.delete<void>(`${BASE}/${id}`);
}

export function addEntry(planId: string, body: MealPlanEntryCreateRequest) {
  return apiClient.post<MealPlanEntry>(`${BASE}/${planId}/entries`, body);
}

export function updateEntry(
  planId: string,
  entryId: string,
  body: MealPlanEntryUpdateRequest,
) {
  return apiClient.put<MealPlanEntry>(
    `${BASE}/${planId}/entries/${entryId}`,
    body,
  );
}

export function removeEntry(planId: string, entryId: string) {
  return apiClient.delete<void>(`${BASE}/${planId}/entries/${entryId}`);
}

export function fillMealPlan(planId: string, body: MealPlanFillRequest) {
  return apiClient.post<MealPlanFillResult>(`${BASE}/${planId}/fill`, body);
}

/** Stores nothing; send the draft back to swap a meal or to save it. */
export function generateMealPlan(body: MealPlanGenerateRequest) {
  return apiClient.post<MealPlanDraft>(`${BASE}/generate`, body);
}

/** Creates the plan and its grocery list together. */
export function saveDraft(body: {
  name: string;
  startDate: string;
  endDate: string;
  entries: DraftEntry[];
}) {
  return apiClient.post<SavedPlan>(`${BASE}/from-draft`, body);
}
