import type { MealPlanEntry, MealType } from "@/lib/api/types";

/** Matches the entries in one (day, meal) slot. Shared by server pages and client grids. */
export const inSlot = (day: string, meal: MealType) => (entry: MealPlanEntry) =>
  entry.plannedDate === day && entry.mealType === meal;
