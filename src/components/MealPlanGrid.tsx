"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LuPlus, LuShoppingBasket } from "react-icons/lu";
import AddEntryDialog from "./AddEntryDialog";
import MealPlanEntryItem from "./MealPlanEntryItem";
import WeekGrid from "./WeekGrid";
import { createGroceryList } from "@/lib/api/groceryLists";
import {
  MEAL_TYPES,
  type GroceryListSummary,
  type MealPlanDetail,
  type MealPlanEntry,
  type MealType,
} from "@/lib/api/types";
import { daysBetween, formatDate, formatDay } from "@/lib/dates";
import { inSlot } from "@/lib/plan";

const NUTRIENTS = [
  ["Calories", "kcal", " kcal"],
  ["Protein", "proteinG", " g"],
  ["Carbs", "carbsG", " g"],
  ["Fibre", "fibreG", " g"],
  ["Fat", "fatG", " g"],
] as const;
type Key = (typeof NUTRIENTS)[number][1];

const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

/**
 * One serving per entry, as the API counts it. Incomplete when any entry lacks a per-serving
 * figure, including unavailable ones. Null for an empty day.
 */
function dayTotals(entries: MealPlanEntry[]) {
  if (entries.length === 0) return null;
  const sum = (key: Key) =>
    entries.reduce((total, entry) => total + (entry.nutrition?.perServing?.[key] ?? 0), 0);
  return {
    ...Object.fromEntries(NUTRIENTS.map(([, key]) => [key, sum(key)])),
    incomplete: entries.some((entry) => !entry.nutrition?.complete),
  } as Record<Key, number> & { incomplete: boolean };
}

/** The saved plan a week at a time, a row per day (the "Saved plan" design): add, change and remove meals in place. */
/** A long plan's week: opens that week's grocery list, or makes it from the week's meals. */
function WeekGroceryList({ plan, week, lists }: { plan: MealPlanDetail; week: string[]; lists: GroceryListSummary[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const range = `${formatDate(week[0])}–${formatDate(week[week.length - 1])}`;
  const list = lists.find((l) => l.fromDate === week[0]);
  if (list) {
    return (
      <Link href={`/meal-plan/grocery-list/${list.id}`} className="secondaryButton self-start">
        <LuShoppingBasket aria-hidden="true" /> Grocery list for {range}
      </Link>
    );
  }
  const make = async () => {
    setBusy(true);
    setError(undefined);
    try {
      const made = await createGroceryList(`Groceries for ${plan.name}, ${range}`, plan.id, week[0], week[week.length - 1]);
      router.push(`/meal-plan/grocery-list/${made.id}`);
    } catch {
      setError("Couldn't make the list. Please try again.");
      setBusy(false);
    }
  };
  return (
    <div className="flex flex-col items-start gap-1.5">
      <button type="button" className="secondaryButton" onClick={make} disabled={busy}>
        <LuShoppingBasket aria-hidden="true" /> {busy ? "Making list..." : `Make the grocery list for ${range}`}
      </button>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

export default function MealPlanGrid({
  plan,
  aims = {},
  lists = [],
}: {
  plan: MealPlanDetail;
  /** Daily targets to compare the averages with; see PlanInfo's planAims. */
  aims?: Partial<Record<Key, number>>;
  /** This plan's grocery lists; a plan longer than a week gets one per week. */
  lists?: GroceryListSummary[];
}) {
  const days = daysBetween(plan.startDate, plan.endDate);
  const onDay = (day: string) => plan.entries.filter((entry) => entry.plannedDate === day);
  const filled = (day: string) => MEAL_TYPES.filter((meal) => plan.entries.some(inSlot(day, meal))).length;

  // The API returns entries in grid order, so filtering keeps them sorted within a slot.
  const slot = (day: string, meal: MealType) => {
    const label = `${formatDay(day)} ${meal}`;
    const entries = plan.entries.filter(inSlot(day, meal));
    const add = (trigger: (show: () => void) => React.ReactNode) => (
      <AddEntryDialog planId={plan.id} plannedDate={day} mealType={meal} slotLabel={label} trigger={trigger} />
    );
    if (entries.length === 0) {
      return add((show) => (
        <button
          type="button"
          onClick={show}
          aria-label={`Add ${meal}, ${formatDay(day)}`}
          className="flex min-h-[72px] items-center justify-between gap-2 rounded-[10px] border border-line px-3.5 py-2.5 text-left text-base text-muted-foreground transition-colors hover:bg-band"
        >
          {/* The header names the meal on wider screens; phones show it in the cell. */}
          <span className="hidden sm:inline">Add</span>
          <span className="capitalize sm:hidden">{meal}</span>
          <LuPlus aria-hidden="true" className="size-5 text-link" />
        </button>
      ));
    }
    return (
      <div className="flex flex-col gap-1.5">
        {entries.map((entry, i) => (
          <MealPlanEntryItem
            key={entry.id}
            planId={plan.id}
            entry={entry}
            days={days}
            slotLabel={label}
            // The slot's last card also adds another recipe to the same meal.
            extra={
              i === entries.length - 1 &&
              add((show) => (
                <button
                  type="button"
                  onClick={show}
                  aria-label={`Add another recipe to ${label}`}
                  title="Add another"
                  className="flex size-9 items-center justify-center rounded-[10px] text-link hover:bg-band"
                >
                  <LuPlus aria-hidden="true" className="size-[18px]" />
                </button>
              ))
            }
          />
        ))}
      </div>
    );
  };

  const footer = (day: string) => {
    const totals = dayTotals(onDay(day));
    return (
      totals && (
        <>
          <div className="text-base font-semibold">
            {fmt(totals.kcal)} kcal
            {totals.incomplete && (
              <abbr title="Some meals are missing nutrition data, so this is an underestimate">*</abbr>
            )}
          </div>
          <div className="text-base text-muted-foreground">{fmt(totals.proteinG)} g protein</div>
        </>
      )
    );
  };

  const summary = (week: string[]) => {
    const planned = week.map((day) => dayTotals(onDay(day))).filter((t) => t !== null);
    const groceries = days.length > 7 && planned.length > 0 && <WeekGroceryList plan={plan} week={week} lists={lists} />;
    if (planned.length === 0) return null;
    return (
      <div className="flex flex-col gap-4 border-t border-line pt-[22px]">
        {groceries}
        <div>
        <h3 className="mb-3 text-lg font-bold">
          Average per planned day{" "}
          <span className="font-normal text-muted-foreground">per person, approximate</span>
        </h3>
        <dl className="flex flex-wrap gap-x-12 gap-y-3.5">
          {NUTRIENTS.map(([name, key, unit]) => (
            <div key={key}>
              <dt className="text-base text-muted-foreground">{name}</dt>
              <dd className="text-[21px] font-bold">
                {fmt(planned.reduce((sum, t) => sum + t[key], 0) / planned.length)}
                {unit}
                {aims[key] && (
                  <span className="text-base font-normal text-muted-foreground">
                    {" "}
                    of {fmt(aims[key]!)}
                  </span>
                )}
              </dd>
            </div>
          ))}
        </dl>
        </div>
      </div>
    );
  };

  return (
    <WeekGrid
      days={days}
      meals={MEAL_TYPES}
      slot={slot}
      footer={footer}
      flag={(day) => `${filled(day)}/${MEAL_TYPES.length}`}
      weekNote={(week) => {
        const n = week.reduce((sum, day) => sum + filled(day), 0);
        const total = week.length * MEAL_TYPES.length;
        return n === 0 ? "Nothing planned" : n === total ? `All ${total} meals` : `${n} of ${total} meals`;
      }}
      summary={summary}
      layout="rows"
    />
  );
}
