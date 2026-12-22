"use client";

import Link from "next/link";
import { LuArrowLeftRight, LuPlus, LuRefreshCw } from "react-icons/lu";
import AddEntryDialog from "../AddEntryDialog";
import WeekGrid from "../WeekGrid";
import WebRecipeDialog from "../WebRecipeDialog";
import {
  MEAL_TYPES,
  TARGETS,
  type MealPlanDraft,
  type MealPlanEntry,
  type MealType,
  type RecipeDTO,
} from "@/lib/api/types";
import { formatDate, formatDay } from "@/lib/dates";
import { plural } from "@/lib/recipe";

type TargetKey = (typeof TARGETS)[number]["key"];

interface DraftStepProps {
  draft: MealPlanDraft;
  /** The daily aims the draft was built for; empty when planning without targets. */
  aims: Partial<Record<TargetKey, number>>;
  onSwap: (entry: MealPlanEntry) => void;
  /** Puts a picked recipe in an empty slot and rebuilds the draft around it. */
  onAdd: (plannedDate: string, mealType: MealType, recipe: RecipeDTO) => Promise<void>;
  onRegenerate: () => void;
  /** Rebuilds the draft keeping its meals, filling empty slots (after adding recipes). */
  onFillEmpty: () => Promise<void>;
  /** The plan's diets, to start a web search with. */
  diets: string[];
  onBack: () => void;
  onNext: () => void;
  busy: boolean;
}

const fmt = (n: number) => Math.round(n).toLocaleString("en-US");
const nice = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
// Which miss to name when a day has several: protein first, as the hardest to make up.
const PRIORITY: TargetKey[] = ["proteinG", "kcal", "fibreG", "carbsG", "fatG"];

export default function DraftStep({
  draft,
  aims,
  onSwap,
  onAdd,
  onRegenerate,
  onFillEmpty,
  diets,
  onBack,
  onNext,
  busy,
}: DraftStepProps) {
  const meals = MEAL_TYPES.filter(
    (meal) =>
      draft.entries.some((e) => e.mealType === meal) || draft.unfilled.some((u) => u.mealType === meal),
  );
  const days = draft.days.map((d) => d.date);
  const hasAims = Object.keys(aims).length > 0;

  /** Why a day needs a look: an empty meal first, then the biggest target it misses. */
  const reason = (date: string) => {
    const empty = draft.unfilled.find((u) => u.plannedDate === date);
    if (empty) return `${nice(empty.mealType)} is empty`;
    const miss = draft.days
      .find((d) => d.date === date)
      ?.missed.slice()
      .sort((a, b) => PRIORITY.indexOf(a.nutrient) - PRIORITY.indexOf(b.nutrient))[0];
    if (!miss) return "";
    const gap = Math.abs(miss.target - miss.actual);
    const under = miss.actual < miss.target;
    if (miss.nutrient === "kcal") return `${fmt(gap)} kcal ${under ? "under" : "over"}`;
    const t = TARGETS.find((x) => x.key === miss.nutrient)!;
    return `${t.label} ${fmt(gap)} ${t.unit} ${under ? "short" : "over"}`;
  };
  const okDays = days.filter((d) => !reason(d)).length;
  // The web search starts from what's missing: the diet and the first empty meal.
  const webQuery = [...diets, draft.unfilled[0]?.mealType ?? meals[0] ?? "dinner"].join(" ");
  const findOnline = <WebRecipeDialog query={webQuery} onFill={onFillEmpty} busy={busy} />;
  const nav = (
    <div className="flex justify-between gap-2">
      <button type="button" className="ghostButton" onClick={onBack}>
        Back
      </button>
      <button type="button" className="primaryButton px-4 py-2.5" onClick={onNext} disabled={busy}>
        Next: grocery list
      </button>
    </div>
  );
  const aimLine = hasAims && (
    <p className="text-muted-foreground">
      Your daily aim:{" "}
      {TARGETS.filter((t) => aims[t.key])
        .map((t) => `${fmt(aims[t.key]!)} ${t.unit}${t.key === "kcal" ? "" : ` ${t.label.toLowerCase()}`}`)
        .join(", ")}
      .
    </p>
  );

  // Nothing matched: say why, and offer the two ways out.
  if (draft.entries.length === 0) {
    return (
      <div className="flex max-w-[760px] flex-col gap-6">
        <div>
          <h3 className="mb-2.5 font-heading text-[32px] leading-tight">No recipes fit this plan yet</h3>
          <p className="text-xl text-muted-foreground">
            All {draft.unfilled.length} meals from {formatDate(draft.startDate)} to {formatDate(draft.endDate)} are
            empty because no recipe matched your diet and time limits.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="button" className="primaryButton px-5" onClick={onBack}>
            Change diet or time limits
          </button>
          {findOnline}
          <Link href="/recipe/create" className="secondaryButton">
            Add recipes
          </Link>
        </div>
        {draft.excludedIncomplete > 0 && (
          <div className="rounded-[14px] bg-surface px-6 py-5">
            <strong className="block text-[19px]">
              {plural(draft.excludedIncomplete, "recipe")} {draft.excludedIncomplete === 1 ? "was" : "were"} skipped
            </strong>
            <span className="text-muted-foreground">
              Their nutrition is incomplete, so they can&apos;t be matched to your targets.
            </span>
          </div>
        )}
        {aimLine}
        <p className="text-sm text-muted-foreground">You can still save the plan empty and add meals later.</p>
        {nav}
      </div>
    );
  }

  const slot = (day: string, meal: MealType) => {
    const entry = draft.entries.find((e) => e.plannedDate === day && e.mealType === meal);
    const label = `${meal} on ${formatDay(day)}`;
    const kcal = entry?.nutrition?.perServing ? `${fmt(entry.nutrition.perServing.kcal)} kcal` : "";
    return (
      <div className="flex min-h-[158px] flex-col rounded-[10px] bg-surface pt-3 pr-1.5 pb-1 pl-3.5 max-sm:min-h-0">
        <span className="text-[15px] text-muted-foreground">{nice(meal)}</span>
        {entry ? (
          <Link
            href={`/recipe/${entry.recipeId}`}
            target="_blank"
            className="pr-1.5 text-[17px] leading-snug font-semibold hover:underline"
          >
            {entry.recipeTitle}
          </Link>
        ) : (
          <span className="text-[17px] font-semibold text-link">Empty</span>
        )}
        <div className="mt-auto flex min-h-11 items-center justify-between text-[15px] text-muted-foreground">
          <span>{kcal}</span>
          {entry ? (
            <button
              type="button"
              onClick={() => onSwap(entry)}
              disabled={busy}
              aria-label={`Swap ${label}, ${entry.recipeTitle}`}
              className="flex size-11 items-center justify-center rounded-[10px] text-link hover:bg-band"
            >
              <LuArrowLeftRight aria-hidden="true" className="size-[18px]" />
            </button>
          ) : (
            <AddEntryDialog
              plannedDate={day}
              mealType={meal}
              slotLabel={formatDay(day) + " " + meal}
              onPick={(recipe) => onAdd(day, meal, recipe)}
              trigger={(show) => (
                <button
                  type="button"
                  onClick={show}
                  disabled={busy}
                  aria-label={`Add a ${label}`}
                  className="flex size-11 items-center justify-center rounded-[10px] text-link hover:bg-band"
                >
                  <LuPlus aria-hidden="true" className="size-5" />
                </button>
              )}
            />
          )}
        </div>
      </div>
    );
  };

  const footer = (date: string) => {
    const totals = draft.days.find((d) => d.date === date)?.totals;
    const why = reason(date);
    return (
      totals && (
        <>
          <strong className="text-[19px]">{fmt(totals.kcal)} kcal</strong>
          <div className="text-base text-muted-foreground">{fmt(totals.proteinG)} g protein</div>
          {why && <div className="mt-1 text-base font-semibold text-link">{why}</div>}
        </>
      )
    );
  };

  const summary = (week: string[]) => {
    const shown = draft.days.filter((d) => week.includes(d.date));
    const avg = (key: TargetKey) => shown.reduce((sum, d) => sum + d.totals[key], 0) / (shown.length || 1);
    return (
      <div className="border-t border-line pt-[22px]">
        <h3 className="mb-3.5 text-lg font-bold">Daily average this week</h3>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(200px,100%),1fr))] gap-x-7 gap-y-4">
          {TARGETS.map((t) => {
            const aim = aims[t.key];
            return (
              <div key={t.key} className="min-w-0">
                <div className="flex justify-between gap-2 text-base leading-snug">
                  <span>{t.label}</span>
                  <span className="text-muted-foreground">
                    <strong className="text-foreground">{fmt(avg(t.key))}</strong>
                    {aim ? ` of ${fmt(aim)} ${t.unit}` : ` ${t.unit}`}
                  </span>
                </div>
                {aim && (
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line">
                    <div
                      className="h-1.5 bg-link"
                      style={{ width: `${Math.min(100, Math.round((avg(t.key) / aim) * 100))}%` }}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <p className="min-w-0 flex-[1_1_320px] text-muted-foreground">
          {hasAims && `${okDays} of ${days.length} days are close to your targets. `}
          {plural(draft.entries.length, "meal")}, one serving each.
          {draft.excludedIncomplete > 0 &&
            ` ${plural(draft.excludedIncomplete, "recipe")} skipped because their nutrition is incomplete.`}
        </p>
        <div className="flex flex-wrap gap-2">
          {draft.unfilled.length > 0 && findOnline}
          <button type="button" className="secondaryButton" onClick={onRegenerate} disabled={busy}>
            <LuRefreshCw aria-hidden="true" /> {busy ? "Working..." : "Start over"}
          </button>
        </div>
      </div>
      <WeekGrid
        days={days}
        meals={meals}
        slot={slot}
        footer={footer}
        flag={(d) => (reason(d) ? "Check" : "")}
        weekNote={(week) => {
          const n = week.filter((d) => reason(d)).length;
          return n === 0 ? (hasAims ? "All days on target" : "Every meal planned") : plural(n, "day") + " to check";
        }}
        summary={summary}
      />
      {nav}
    </div>
  );
}
