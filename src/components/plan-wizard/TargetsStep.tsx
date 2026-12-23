"use client";

import { useRef, useState } from "react";
import {
  LuArrowLeft,
  LuArrowRight,
  LuCheck,
  LuTriangleAlert,
} from "react-icons/lu";
import {
  DIETS,
  MEAL_TYPES,
  type DailyTargets,
  type MealType,
} from "@/lib/api/types";
import { addDays, formatDay } from "@/lib/dates";

export type TargetKey = keyof DailyTargets;

export interface Preferences {
  /** Strings while typing. */
  targets: Record<TargetKey, string>;
  /** Unticked targets aren't aimed at. */
  aim: Record<TargetKey, boolean>;
  diets: string[];
  mealTypes: MealType[];
  /** 7 or 28 from the wizard; an edited plan can have its own length. */
  days: number;
  startDate: string;
  includePublished: boolean;
  maxTotalMinutes: string;
}

interface TargetsStepProps {
  value: Preferences;
  onChange: (value: Preferences) => void;
  /** What the formula gave, to put edited targets back; absent when "About you" was skipped. */
  calculated?: DailyTargets;
  onBack: () => void;
  onNext: () => void;
  busy: boolean;
}

export const AIM_NONE: Preferences["aim"] = {
  kcal: false,
  proteinG: false,
  carbsG: false,
  fibreG: false,
  fatG: false,
};

export const AIM_ALL: Preferences["aim"] = {
  kcal: true,
  proteinG: true,
  carbsG: true,
  fibreG: true,
  fatG: true,
};

const MACROS = [
  { key: "proteinG", label: "Protein", kcalPerG: 4, color: "var(--m3)" }, // teal, as in the app
  { key: "carbsG", label: "Carbs", kcalPerG: 4, color: "var(--accent)" },
  { key: "fatG", label: "Fat", kcalPerG: 9, color: "var(--m2)" },
] as const;

const COOK_TIMES = [
  ["", "Any"],
  ["15", "15 min"],
  ["30", "30 min"],
  ["45", "45 min"],
  ["60", "1 hour"],
] as const;

/** Scaled with calories, keeping their ratio. */
const SCALED: TargetKey[] = ["proteinG", "carbsG", "fatG", "fibreG"];

const toggle = <T,>(list: T[], item: T) =>
  list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
const fmt = (n: number) => Math.round(n).toLocaleString("en-US");
const nice = (s: string) =>
  s.charAt(0).toUpperCase() + s.slice(1).replace("-", " ");

export default function TargetsStep({
  value,
  onChange,
  calculated,
  onBack,
  onNext,
  busy,
}: TargetsStepProps) {
  const { targets, aim } = value;
  // An edited plan's length, offered beside the standard ones even after picking one of those.
  const [ownLength] = useState([7, 28, 56, 84, 182].includes(value.days) ? null : value.days);
  const amount = (key: TargetKey) => Math.max(0, Number(targets[key]) || 0);
  const macroKcal = MACROS.map((m) =>
    aim[m.key] ? amount(m.key) * m.kcalPerG : 0,
  );
  const macroTotal = macroKcal.reduce((a, b) => a + b, 0);
  const pct = (i: number) =>
    macroTotal ? Math.round((macroKcal[i] / macroTotal) * 100) : 0;
  const diff = macroTotal - amount("kcal");
  const allAimed = aim.kcal && MACROS.every((m) => aim[m.key]);
  const range = value.startDate
    ? `${formatDay(value.startDate)} – ${formatDay(addDays(value.startDate, value.days - 1))}`
    : "Pick a start date";

  // Changing calories rescales the macros and fibre, keeping their ratio. The ratio (grams per
  // kcal) is taken once, when calories start changing, so typing "1800" through "1" and "18"
  // doesn't round it away; editing a macro, or resetting, starts a new one.
  const ratio = useRef<Partial<Record<TargetKey, number>> | null>(null);
  const setTarget = (key: TargetKey, text: string) => {
    if (key !== "kcal") {
      ratio.current = null;
      onChange({ ...value, targets: { ...targets, [key]: text } });
      return;
    }
    const kcal = amount("kcal");
    if (!ratio.current && kcal > 0) {
      ratio.current = Object.fromEntries(
        SCALED.map((k) => [k, amount(k) / kcal]),
      );
    }
    const next = Number(text);
    const scaled =
      ratio.current && next > 0
        ? Object.fromEntries(
            SCALED.map((k) => [k, String(Math.round((ratio.current![k] ?? 0) * next))]),
          )
        : {};
    onChange({ ...value, targets: { ...targets, ...scaled, kcal: text } });
  };
  const setAim = (key: TargetKey) =>
    onChange({ ...value, aim: { ...aim, [key]: !aim[key] } });

  const targetRow = (
    key: TargetKey,
    label: string,
    unit: string,
    meta: string,
    big = false,
  ) => {
    const color = MACROS.find((m) => m.key === key)?.color;
    return (
      <div
        className={`grid grid-cols-[minmax(0,1fr)_128px] items-center gap-x-3 sm:grid-cols-[minmax(140px,1.2fr)_minmax(110px,1fr)_minmax(130px,1fr)] sm:gap-4 ${aim[key] ? "" : "text-muted-foreground"}`}
      >
        <label className="flex min-h-11 cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            className="size-5 accent-primary"
            checked={aim[key]}
            onChange={() => setAim(key)}
          />
          {color && (
            <span
              className="size-2.5 flex-none rounded-[3px]"
              style={{ background: color }}
              aria-hidden="true"
            />
          )}
          <span
            className={`font-semibold ${big ? "text-lg" : ""} ${aim[key] ? "text-foreground" : ""}`}
          >
            {label}
          </span>
        </label>
        <span className="unitField bg-background">
          <input
            type="number"
            min={1}
            step={1}
            aria-label={`${label} per day, in ${unit}`}
            value={targets[key]}
            onChange={(e) => setTarget(key, e.target.value)}
            disabled={!aim[key]}
            required={aim[key]}
          />
          <span className="text-muted-foreground">{unit}</span>
        </span>
        <span className="col-span-full -mt-1 pl-8 text-[13px] tabular-nums text-muted-foreground sm:col-span-1 sm:mt-0 sm:pl-0 sm:text-right sm:text-sm">
          {meta}
        </span>
      </div>
    );
  };

  const summary: [string, string][] = [
    ["Dates", range],
    ["Each day", value.mealTypes.map(nice).join(", ")],
    [
      "Calories",
      aim.kcal && targets.kcal ? `${fmt(amount("kcal"))} kcal` : "No target",
    ],
    [
      "Per meal",
      aim.kcal && targets.kcal && value.mealTypes.length
        ? `≈ ${fmt(amount("kcal") / value.mealTypes.length)} kcal`
        : "—",
    ],
    [
      "Diet",
      value.diets.length ? value.diets.map(nice).join(", ") : "No restrictions",
    ],
    [
      "Cooking time",
      value.maxTotalMinutes
        ? `${COOK_TIMES.find(([m]) => m === value.maxTotalMinutes)?.[1] ?? `${value.maxTotalMinutes} min`} max`
        : "Any",
    ],
    ["Recipes", value.includePublished ? "Mine + community" : "Only mine"],
  ];

  return (
    <form
      className="flex flex-wrap items-start gap-8"
      onSubmit={(event) => {
        event.preventDefault();
        onNext();
      }}
    >
      <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-9">
        <section
          className="card flex flex-col gap-5 p-6 max-sm:p-4.5"
          aria-labelledby="targets-h"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 id="targets-h" className="eyebrow">
              Daily targets
            </h3>
            {calculated && (
              <button
                type="button"
                className="linkButton"
                onClick={() => {
                  ratio.current = null;
                  onChange({
                    ...value,
                    aim: AIM_ALL,
                    targets: Object.fromEntries(
                      Object.entries(calculated).map(([k, v]) => [k, String(v)]),
                    ) as Preferences["targets"],
                  });
                }}
              >
                Reset to calculated
              </button>
            )}
          </div>

          {targetRow("kcal", "Calories", "kcal", "per day", true)}

          <div className="flex flex-col gap-2.5 border-t border-border pt-5">
            <div
              className="flex h-2.5 gap-[3px] overflow-hidden rounded-full bg-border"
              aria-hidden="true"
            >
              {MACROS.map((m, i) => (
                <div
                  key={m.key}
                  style={{ width: `${pct(i)}%`, background: m.color }}
                />
              ))}
            </div>
            {allAimed &&
              (Math.abs(diff) <= 50 ? (
                <p className="flex items-center gap-2 text-sm text-ok">
                  <LuCheck aria-hidden="true" /> Macros add up to{" "}
                  {fmt(macroTotal)} kcal, in line with your calorie target
                </p>
              ) : (
                <p className="flex items-center gap-2 text-sm text-warn">
                  <LuTriangleAlert aria-hidden="true" /> Macros add up to{" "}
                  {fmt(macroTotal)} kcal, {fmt(Math.abs(diff))}{" "}
                  {diff > 0 ? "over" : "under"} your calorie target
                </p>
              ))}
          </div>

          {MACROS.map((m, i) => (
            <div key={m.key}>
              {targetRow(
                m.key,
                m.label,
                "g",
                `${fmt(macroKcal[i])} kcal · ${pct(i)}%`,
              )}
            </div>
          ))}

          <div className="border-t border-border pt-5">
            {targetRow("fibreG", "Fibre", "g", "at least")}
          </div>

          <p className="text-[13px] text-muted-foreground">
            Untick a target to stop aiming for it. Estimates from the Mifflin–St
            Jeor formula, not medical advice.
          </p>
        </section>

        <fieldset className="flex flex-col gap-3">
          <legend className="eyebrow mb-3.5">Diet</legend>
          <div className="flex flex-wrap gap-2.5">
            {DIETS.map((diet) => (
              <label key={diet} className="toggleChip">
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={value.diets.includes(diet)}
                  onChange={() =>
                    onChange({ ...value, diets: toggle(value.diets, diet) })
                  }
                />
                {value.diets.includes(diet) && (
                  <LuCheck aria-hidden="true" className="text-sm" />
                )}
                {nice(diet)}
              </label>
            ))}
          </div>
          <p className="text-sm text-muted-foreground">
            We only pick recipes tagged with your diets. Vegetarian and
            pescatarian also include untagged recipes with no meat or fish.
          </p>
        </fieldset>

        <fieldset>
          <legend className="eyebrow mb-3.5">Meals to plan each day</legend>
          <div className="flex flex-wrap gap-2.5">
            {MEAL_TYPES.map((meal) => {
              const on = value.mealTypes.includes(meal);
              return (
                <label key={meal} className="toggleChip">
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={on}
                    onChange={() => {
                      if (!(on && value.mealTypes.length === 1))
                        onChange({
                          ...value,
                          mealTypes: toggle(value.mealTypes, meal),
                        });
                    }}
                  />
                  {on && <LuCheck aria-hidden="true" className="text-sm" />}
                  {nice(meal)}
                </label>
              );
            })}
          </div>
        </fieldset>

        <section className="flex flex-col gap-5" aria-labelledby="details-h">
          <h3 id="details-h" className="eyebrow">
            Plan details
          </h3>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-6">
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-2 text-sm font-semibold">Length</legend>
              <div className="segmented">
                {(
                  [
                    [7, "1 week"],
                    [28, "4 weeks"],
                    [56, "8 weeks"],
                    [84, "12 weeks"],
                    [182, "26 weeks"],
                    ...(ownLength ? [[ownLength, `${ownLength} days (current)`] as const] : []),
                  ] as const
                ).map(([days, label]) => (
                  <label key={days}>
                    <input
                      type="radio"
                      className="sr-only"
                      name="days"
                      checked={value.days === days}
                      onChange={() => onChange({ ...value, days })}
                    />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>
            <label className="flex flex-col gap-2">
              <span className="text-sm font-semibold">Starting</span>
              <input
                type="date"
                className="h-12 rounded-xl border border-border bg-surface px-3.5 font-medium outline-none focus:border-primary"
                value={value.startDate}
                onChange={(e) =>
                  onChange({ ...value, startDate: e.target.value })
                }
                required
              />
              <span className="text-[13px] text-muted-foreground">{range}</span>
            </label>
          </div>
          <fieldset>
            <legend className="mb-2 text-sm font-semibold">
              Longest cooking time
            </legend>
            <div className="flex flex-wrap gap-2.5">
              {COOK_TIMES.map(([minutes, label]) => (
                <label key={label} className="toggleChip">
                  <input
                    type="radio"
                    className="sr-only"
                    name="cook"
                    checked={value.maxTotalMinutes === minutes}
                    onChange={() =>
                      onChange({ ...value, maxTotalMinutes: minutes })
                    }
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset className="flex flex-col">
            <legend className="mb-2 text-sm font-semibold">Recipes from</legend>
            <div className="segmented">
              {(
                [
                  [false, "Only mine"],
                  [true, "Mine + community"],
                ] as const
              ).map(([include, label]) => (
                <label key={label}>
                  <input
                    type="radio"
                    className="sr-only"
                    name="source"
                    checked={value.includePublished === include}
                    onChange={() =>
                      onChange({ ...value, includePublished: include })
                    }
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
        </section>

        <div className="stepActions">
          <button
            type="button"
            className="ghostButton min-h-13 rounded-full px-5"
            onClick={onBack}
          >
            <LuArrowLeft aria-hidden="true" /> Back
          </button>
          <button
            type="submit"
            className="primaryButton min-h-13 rounded-full px-6 max-sm:flex-1"
            disabled={busy}
          >
            {busy ? "Building your plan..." : "Build my plan"}{" "}
            <LuArrowRight aria-hidden="true" />
          </button>
        </div>
      </div>

      <aside
        className="min-w-0 flex-[1_1_300px] max-sm:pb-10"
        aria-label="Plan summary"
      >
        <div className="card flex flex-col gap-5 p-6">
          <p className="eyebrow">You&apos;re planning</p>
          <p className="flex items-baseline gap-2">
            <span className="font-heading text-6xl leading-none tabular-nums">
              {fmt(value.mealTypes.length * value.days)}
            </span>
            <span className="text-muted-foreground">meals</span>
          </p>
          <dl className="flex flex-col gap-2.5 border-t border-border pt-4 text-[15px] text-muted-foreground">
            {summary.map(([term, detail]) => (
              <div key={term} className="flex justify-between gap-3">
                <dt>{term}</dt>
                <dd className="text-right tabular-nums text-foreground">
                  {detail}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </aside>
    </form>
  );
}
