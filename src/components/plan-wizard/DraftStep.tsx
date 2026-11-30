"use client";

import Link from "next/link";
import { LuRefreshCw } from "react-icons/lu";
import {
  TARGETS,
  type MealPlanDraft,
  type MealPlanEntry,
} from "@/lib/api/types";
import { formatDay } from "@/lib/dates";
import { plural } from "@/lib/recipe";

interface DraftStepProps {
  draft: MealPlanDraft;
  onSwap: (entry: MealPlanEntry) => void;
  onRegenerate: () => void;
  onBack: () => void;
  onNext: () => void;
  busy: boolean;
}

export default function DraftStep({
  draft,
  onSwap,
  onRegenerate,
  onBack,
  onNext,
  busy,
}: DraftStepProps) {
  const offDays = draft.days.filter((day) => day.missed.length > 0).length;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted-foreground">
          {plural(draft.entries.length, "meal")}, one serving each.
          {offDays > 0
            ? ` ${plural(offDays, "day")} can't quite hit your targets with the recipes available.`
            : " Every day is within 10% of your targets."}
        </p>
        <button
          type="button"
          className="secondaryButton"
          onClick={onRegenerate}
          disabled={busy}
        >
          <LuRefreshCw aria-hidden="true" />{" "}
          {busy ? "Working..." : "Start over"}
        </button>
      </div>
      {(draft.unfilled.length > 0 || draft.excludedIncomplete > 0) && (
        <p className="rounded-lg border border-border bg-muted p-3 text-sm">
          {draft.unfilled.length > 0 &&
            `${plural(draft.unfilled.length, "meal")} left empty: no matching recipe was left. Loosen the diet or time limits, or add recipes. `}
          {draft.excludedIncomplete > 0 &&
            `${plural(draft.excludedIncomplete, "recipe")} skipped because their nutrition is incomplete.`}
        </p>
      )}

      <ol className="flex flex-col gap-3">
        {draft.days.map((day) => {
          const meals = draft.entries.filter(
            (entry) => entry.plannedDate === day.date,
          );
          const missed = new Map(
            day.missed.map((miss) => [miss.nutrient, miss]),
          );
          return (
            <li key={day.date} className="card p-4">
              <h3 className="font-heading text-lg">{formatDay(day.date)}</h3>
              <p className="mb-3 text-sm text-muted-foreground">
                {TARGETS.map((t, i) => {
                  const miss = missed.get(t.key);
                  return (
                    <span
                      key={t.key}
                      className={miss ? "font-medium text-destructive" : ""}
                    >
                      {i > 0 && " · "}
                      {Math.round(day.totals[t.key])} {t.unit}{" "}
                      {t.key === "kcal" ? "" : t.label.toLowerCase()}
                      {miss && ` (aim ${miss.target})`}
                    </span>
                  );
                })}
              </p>
              <ul className="divide-y divide-border">
                {meals.map((entry) => (
                  <li
                    key={`${entry.mealType}-${entry.recipeId}`}
                    className="flex items-center gap-3 py-2"
                  >
                    <span className="w-20 shrink-0 text-sm capitalize text-muted-foreground">
                      {entry.mealType}
                    </span>
                    <span className="min-w-0 flex-1">
                      <Link
                        href={`/recipe/${entry.recipeId}`}
                        target="_blank"
                        className="hover:underline"
                      >
                        {entry.recipeTitle}
                      </Link>
                      {entry.nutrition?.perServing && (
                        <span className="ml-2 text-sm text-muted-foreground">
                          {Math.round(entry.nutrition.perServing.kcal)} kcal
                        </span>
                      )}
                    </span>
                    <button
                      type="button"
                      className="ghostButton px-3 py-1.5 text-sm"
                      onClick={() => onSwap(entry)}
                      disabled={busy}
                      aria-label={`Swap ${entry.mealType} on ${formatDay(day.date)}`}
                    >
                      Swap
                    </button>
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ol>

      <div className="flex justify-between gap-2">
        <button type="button" className="ghostButton" onClick={onBack}>
          Back
        </button>
        <button
          type="button"
          className="primaryButton px-4 py-2.5"
          onClick={onNext}
          disabled={busy || draft.entries.length === 0}
        >
          Next: grocery list
        </button>
      </div>
    </div>
  );
}
