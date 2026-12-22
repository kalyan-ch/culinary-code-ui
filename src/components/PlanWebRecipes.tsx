"use client";

import { useRouter } from "next/navigation";
import WebRecipeDialog from "./WebRecipeDialog";
import { fillMealPlan } from "@/lib/api/mealPlans";
import { TARGETS, type PlanSettings } from "@/lib/api/types";
import { today } from "@/lib/dates";

/**
 * "Find recipes online" on a saved plan: pick recipe pages, save them as your recipes, then
 * auto-fill the plan's empty slots from today on, aiming at the plan's own settings.
 */
export default function PlanWebRecipes({
  planId,
  startDate,
  endDate,
  settings,
}: {
  planId: string;
  startDate: string;
  endDate: string;
  settings: PlanSettings | null;
}) {
  const router = useRouter();
  const mealTypes = settings?.mealTypes ?? ["breakfast", "lunch", "dinner"];
  const query = [...(settings?.diets ?? []), mealTypes[mealTypes.length - 1]].join(" ");
  const now = today();

  const fill = async () => {
    await fillMealPlan(planId, {
      mealTypes,
      from: now > startDate ? now : startDate,
      to: endDate,
      includePublished: settings?.includePublished ?? false,
      maxTotalMinutes: settings?.maxTotalMinutes ?? undefined,
      ...Object.fromEntries(TARGETS.map((t) => [t.field, settings?.[t.field] ?? undefined])),
    });
    router.refresh();
  };

  return <WebRecipeDialog query={query} onFill={fill} busy={false} />;
}
