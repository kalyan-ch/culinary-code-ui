"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import type { MealType } from "@/lib/api/types";
import { formatDate, formatWeekday, today } from "@/lib/dates";

interface WeekGridProps {
  days: string[];
  meals: readonly MealType[];
  /** One (day, meal) cell. */
  slot: (day: string, meal: MealType) => ReactNode;
  /** With each day: its totals, and why it needs a look. */
  footer: (day: string) => ReactNode;
  /** A word on the phone's day picker, e.g. "Check" or "2/4"; "" for none. */
  flag: (day: string) => string;
  /** One line under each week's tab, e.g. "2 days to check". */
  weekNote: (days: string[]) => string;
  /** Under the grid, for the shown week: averages and the like. */
  summary?: (days: string[]) => ReactNode;
  /**
   * "columns" (the wizard's "Week grid"): a column per day, meals stacked; four columns on
   * tablets. "rows" (the saved plan): a row per day under a header of meals, the day's totals
   * beside its name. On phones both show one day, picked from a strip (columns) or a rail (rows).
   */
  layout?: "columns" | "rows";
}

/** A plan laid out a week at a time: tabs pick the week, then the week as columns or rows of days. */
export default function WeekGrid({
  days,
  meals,
  slot,
  footer,
  flag,
  weekNote,
  summary,
  layout = "columns",
}: WeekGridProps) {
  const weeks = Array.from({ length: Math.ceil(days.length / 7) }, (_, i) => days.slice(i * 7, i * 7 + 7));
  const now = today();
  const [week, setWeek] = useState(() => Math.max(0, weeks.findIndex((w) => w.includes(now))));
  const shown = weeks[Math.min(week, weeks.length - 1)] ?? [];
  const [day, setDay] = useState(() => Math.max(0, shown.indexOf(now)));
  const picked = Math.min(day, shown.length - 1);
  const pickWeek = (i: number) => {
    setWeek(i);
    setDay(0);
  };

  const label = (d: string) => `${formatWeekday(d)} ${formatDate(d)}`;
  const dayButton = (d: string, i: number, size: string) => (
    <button
      key={d}
      type="button"
      aria-pressed={i === picked}
      aria-label={`${label(d)}${flag(d) ? `, ${flag(d)}` : ""}`}
      onClick={() => setDay(i)}
      className={`min-w-0 rounded-[10px] border-2 bg-surface leading-tight ${
        i === picked ? "border-link" : "border-transparent"
      } ${size}`}
    >
      <span className="block text-[15px] text-muted-foreground">{formatWeekday(d)}</span>
      <span className="block text-xl font-bold">{Number(d.slice(8))}</span>
      <span className="block min-h-5 text-[15px] font-semibold text-tag">{flag(d)}</span>
    </button>
  );
  const dayName = (d: string) => (
    <h3 className="text-lg font-bold">
      {formatWeekday(d)} <span className="font-normal text-muted-foreground">{formatDate(d)}</span>
      {d === now && <span className="ml-1.5 text-sm font-semibold text-link">Today</span>}
    </h3>
  );

  // Rows: the day's column, then one equal column per meal.
  const rowGrid =
    "sm:grid sm:grid-cols-[108px_repeat(var(--meals),minmax(0,1fr))] sm:gap-2 min-[1060px]:grid-cols-[140px_repeat(var(--meals),minmax(0,1fr))]";

  const rows = (
    <div className="flex gap-3 sm:block" style={{ "--meals": meals.length } as CSSProperties}>
      <div className="flex w-14 flex-none flex-col gap-1.5 sm:hidden">
        {shown.map((d, i) => dayButton(d, i, "min-h-[66px] py-1"))}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div aria-hidden="true" className={`hidden ${rowGrid}`}>
          <span />
          {meals.map((meal) => (
            <span key={meal} className="pl-3.5 text-[17px] font-semibold text-muted-foreground capitalize">
              {meal}
            </span>
          ))}
        </div>
        {shown.map((d, i) => (
          <section
            key={d}
            aria-label={label(d)}
            className={`${i === picked ? "flex" : "hidden"} flex-col gap-2 ${rowGrid}`}
          >
            <div className="self-start leading-snug sm:self-center">
              {dayName(d)}
              {footer(d)}
            </div>
            {meals.map((meal) => (
              <div key={meal} className="grid min-h-[72px] min-w-0">
                {slot(d, meal)}
              </div>
            ))}
          </section>
        ))}
      </div>
    </div>
  );

  const columns = (
    <>
      <div className="grid grid-cols-7 gap-1 sm:hidden">
        {shown.map((d, i) => dayButton(d, i, "min-h-[82px] py-1.5"))}
      </div>
      <div className="sm:grid sm:grid-cols-4 sm:gap-x-2 min-[1060px]:grid-cols-7">
        {shown.map((d, i) => (
          <section
            key={d}
            aria-label={label(d)}
            className={`${i === picked ? "flex" : "hidden"} flex-col gap-2 sm:grid sm:grid-rows-subgrid sm:pb-7 min-[1060px]:pb-0`}
            style={{ gridRow: `span ${meals.length + 2}` }}
          >
            <div className="px-1 pt-1 pb-1.5">{dayName(d)}</div>
            {meals.map((meal) => (
              <div key={meal} className="grid">
                {slot(d, meal)}
              </div>
            ))}
            <div className="px-1 pt-1.5 leading-snug">{footer(d)}</div>
          </section>
        ))}
      </div>
    </>
  );

  return (
    <section className="flex flex-col gap-5">
      {weeks.length > 1 && (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(150px,100%),1fr))] gap-2.5">
          {weeks.map((w, i) => (
            <button
              key={w[0]}
              type="button"
              aria-pressed={i === week}
              onClick={() => pickWeek(i)}
              className={`min-h-[72px] rounded-[10px] border px-4 py-2.5 text-left leading-snug ${
                i === week ? "border-primary bg-band" : "border-border hover:bg-band"
              }`}
            >
              <span className="block font-bold">
                {formatDate(w[0])} to {formatDate(w[w.length - 1])}
              </span>
              <span className="block text-base text-muted-foreground">{weekNote(w)}</span>
            </button>
          ))}
        </div>
      )}
      {layout === "rows" ? rows : columns}
      {summary?.(shown)}
    </section>
  );
}
