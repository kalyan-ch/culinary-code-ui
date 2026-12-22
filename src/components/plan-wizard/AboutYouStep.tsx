"use client";

import { useState } from "react";
import { LuArrowRight, LuCheck } from "react-icons/lu";
import {
  ACTIVITIES,
  GOALS,
  type Activity,
  type Goal,
  type Sex,
} from "@/lib/api/types";

/** Numbers stay strings while typing, so a cleared field isn't forced back to 0. */
export interface AboutYou {
  sex: Sex | "";
  age: string;
  heightCm: string;
  weightKg: string;
  activity: Activity | "";
  goal: Goal | "";
}

/** Feet and whole inches for a height in cm, rounding 11.6 in up to the next foot. */
function toFeet(cm: string) {
  if (!cm) return { ft: "", inch: "" };
  const inches = Math.round(Number(cm) / 2.54);
  return { ft: String(Math.floor(inches / 12)), inch: String(inches % 12) };
}

/** Centimetres to one decimal (the profile's precision), "" when nothing is entered. */
function toCm(ft: string, inch: string) {
  if (!ft && !inch) return "";
  return String(Math.round((Number(ft || 0) * 12 + Number(inch || 0)) * 25.4) / 10);
}

interface AboutYouStepProps {
  value: AboutYou;
  onChange: (value: AboutYou) => void;
  onNext: () => void;
  /** Shown when details are saved on the account. */
  onForget?: () => void;
  busy: boolean;
}

const FACTORS: Record<Activity, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

/** Live preview of the server's TargetCalculator calories; the saved profile's figure is what plans use. */
function estimate(a: AboutYou) {
  const [age, cm, kg] = [Number(a.age), Number(a.heightCm), Number(a.weightKg)];
  if (!a.sex || !a.activity || !age || !cm || !kg) return undefined;
  const bmr = 10 * kg + 6.25 * cm - 5 * age + (a.sex === "male" ? 5 : -161);
  const maintenance = bmr * FACTORS[a.activity];
  const floor = a.sex === "male" ? 1500 : 1200;
  const byGoal: Record<Goal, number> = {
    lose: Math.max(maintenance - 500, Math.min(floor, maintenance)),
    maintain: maintenance,
    gain: maintenance + 300,
  };
  return { bmr, maintenance, byGoal };
}

const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

export default function AboutYouStep({
  value,
  onChange,
  onNext,
  onForget,
  busy,
}: AboutYouStepProps) {
  const set =
    (field: keyof AboutYou) => (event: React.ChangeEvent<HTMLInputElement>) =>
      onChange({ ...value, [field]: event.target.value });

  // Height can be typed in feet and inches; the profile still stores centimetres.
  const [feet, setFeet] = useState<{ ft: string; inch: string } | null>(null);
  const setHeightFeet = (next: { ft: string; inch: string }) => {
    setFeet(next);
    onChange({ ...value, heightCm: toCm(next.ft, next.inch) });
  };
  const calc = estimate(value);
  const kcal = calc && value.goal ? calc.byGoal[value.goal] : undefined;
  const adjust =
    kcal === undefined
      ? undefined
      : Math.round(kcal) - Math.round(calc!.maintenance);

  const outOfRange = (
    field: "age" | "heightCm" | "weightKg",
    min: number,
    max: number,
  ) =>
    value[field] !== "" &&
    (Number(value[field]) < min || Number(value[field]) > max);

  const number = (
    field: "age" | "heightCm" | "weightKg",
    label: string,
    unit: string,
    min: number,
    max: number,
    step = 1,
  ) => (
    <label className="flex flex-col gap-2">
      <span className="text-sm font-semibold">{label}</span>
      <span className="unitField">
        <input
          type="number"
          inputMode={step === 1 ? "numeric" : "decimal"}
          min={min}
          max={max}
          step={step}
          value={value[field]}
          onChange={set(field)}
          aria-describedby={
            outOfRange(field, min, max) ? `${field}-range` : undefined
          }
        />
        <span className="text-muted-foreground max-sm:text-sm">{unit}</span>
      </span>
      {/* Shown, never enforced while typing; the browser checks the range on Next. */}
      {outOfRange(field, min, max) && (
        <span id={`${field}-range`} className="text-[13px] text-warn">
          {min}–{max} {unit}
        </span>
      )}
    </label>
  );

  return (
    <form
      className="flex flex-wrap items-start gap-8"
      onSubmit={(event) => {
        event.preventDefault();
        onNext();
      }}
    >
      <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-9">
        <section aria-labelledby="about-body" className="flex flex-col gap-5">
          <h3 id="about-body" className="eyebrow">
            Your body
          </h3>
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-sm font-semibold">Sex</legend>
            <div className="segmented">
              {(["female", "male"] as const).map((sex) => (
                <label key={sex} className="capitalize">
                  <input
                    type="radio"
                    className="sr-only"
                    name="sex"
                    value={sex}
                    checked={value.sex === sex}
                    onChange={set("sex")}
                  />
                  {sex}
                </label>
              ))}
            </div>
            <p className="text-sm text-muted-foreground">
              Only used by the calorie formula.
            </p>
          </fieldset>
          <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
            {number("age", "Age", "years", 16, 100)}
            {feet ? (
              <div className="flex flex-col gap-2">
                <span className="text-sm font-semibold">Height</span>
                <div className="flex flex-col gap-1.5 sm:flex-row">
                  {(["ft", "inch"] as const).map((part) => (
                    <span key={part} className="unitField">
                      <input
                        type="number"
                        inputMode="numeric"
                        min={0}
                        max={part === "ft" ? 8 : 11}
                        step={1}
                        aria-label={part === "ft" ? "Height, feet" : "Height, inches"}
                        value={feet[part]}
                        onChange={(e) => setHeightFeet({ ...feet, [part]: e.target.value })}
                      />
                      <span className="text-muted-foreground max-sm:text-sm">
                        {part === "ft" ? "ft" : "in"}
                      </span>
                    </span>
                  ))}
                </div>
                {value.heightCm && (
                  <span
                    className={`text-[13px] tabular-nums ${outOfRange("heightCm", 100, 250) ? "text-warn" : "text-muted-foreground"}`}
                  >
                    = {value.heightCm} cm
                    {outOfRange("heightCm", 100, 250) && " (100–250 cm)"}
                  </span>
                )}
                <button type="button" className="linkButton text-[13px]" onClick={() => setFeet(null)}>
                  Use cm
                </button>
              </div>
            ) : (
              <div className="flex flex-col">
                {number("heightCm", "Height", "cm", 100, 250, 0.1)}
                <button
                  type="button"
                  className="linkButton text-[13px]"
                  onClick={() => setFeet(toFeet(value.heightCm))}
                >
                  Use ft and in
                </button>
              </div>
            )}
            {number("weightKg", "Weight", "kg", 30, 300, 0.1)}
          </div>
        </section>

        <fieldset className="flex flex-col gap-2.5">
          <legend className="eyebrow mb-3.5">How active are you?</legend>
          {ACTIVITIES.map(([key, label, hint]) => (
            <label key={key} className="optionCard">
              <input
                type="radio"
                className="sr-only"
                name="activity"
                value={key}
                checked={value.activity === key}
                onChange={set("activity")}
              />
              <span className="radioDot" aria-hidden="true" />
              <span className="flex flex-col gap-0.5">
                <span className="font-semibold">{label}</span>
                <span className="text-sm text-muted-foreground">{hint}</span>
              </span>
            </label>
          ))}
        </fieldset>

        <fieldset>
          <legend className="eyebrow mb-3.5">Your goal</legend>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(190px,1fr))] gap-3">
            {GOALS.map(([key, label, hint]) => (
              <label
                key={key}
                className="optionCard flex-col items-start gap-2.5 p-4.5"
              >
                <input
                  type="radio"
                  className="sr-only"
                  name="goal"
                  value={key}
                  checked={value.goal === key}
                  onChange={set("goal")}
                />
                <span className="flex items-center gap-3 font-semibold">
                  <span className="radioDot" aria-hidden="true" />
                  {label}
                </span>
                <span className="text-sm text-muted-foreground">{hint}</span>
                {calc && (
                  <span className="text-sm tabular-nums">
                    {fmt(calc.byGoal[key])} kcal a day
                  </span>
                )}
              </label>
            ))}
          </div>
        </fieldset>

        <p className="text-sm text-muted-foreground">
          All optional: fill in every field to get daily targets, or leave them
          blank to plan without nutrition targets.
        </p>

        <div className="stepActions">
          <span className="text-sm text-muted-foreground max-sm:hidden">
            Step 1 of 5
          </span>
          <span className="flex flex-none flex-col sm:hidden">
            <span className="text-xs text-muted-foreground">Daily target</span>
            <span className="text-lg font-semibold tabular-nums">
              {kcal === undefined ? "—" : `${fmt(kcal)} kcal`}
            </span>
          </span>
          <button
            type="submit"
            className="primaryButton rounded-full px-6 max-sm:flex-1"
            disabled={busy}
          >
            {busy ? "Calculating..." : "Next: targets & diet"}{" "}
            <LuArrowRight aria-hidden="true" />
          </button>
        </div>
      </div>

      <aside
        className="flex min-w-0 flex-[1_1_300px] flex-col gap-4 max-sm:pb-10"
        aria-label="Your daily target"
      >
        <div className="card flex flex-col gap-5 p-6">
          <p className="eyebrow">Your daily target</p>
          <p className="flex items-baseline gap-2">
            <span className="font-heading text-6xl leading-none tabular-nums">
              {kcal === undefined ? "—" : fmt(kcal)}
            </span>
            <span className="text-muted-foreground">kcal</span>
          </p>
          {calc ? (
            <dl className="flex flex-col gap-2.5 border-t border-border pt-4 text-[15px] text-muted-foreground">
              {[
                ["Resting burn", fmt(calc.bmr)],
                ["With your activity", fmt(calc.maintenance)],
                [
                  "For your goal",
                  adjust === undefined
                    ? "—"
                    : adjust === 0
                      ? "±0"
                      : `${adjust > 0 ? "+" : "−"}${fmt(Math.abs(adjust))}`,
                ],
              ].map(([term, amount]) => (
                <div key={term} className="flex justify-between gap-3">
                  <dt>{term}</dt>
                  <dd className="tabular-nums text-foreground">{amount}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="border-t border-border pt-4 text-sm text-muted-foreground">
              Fill in your details to see it.
            </p>
          )}
          <p className="text-[13px] text-muted-foreground">
            Mifflin–St Jeor estimate, not medical advice. You can fine-tune it,
            and your macros, on the next step.
          </p>
        </div>
        <div className="card flex flex-col gap-1.5 px-6 py-5">
          {onForget ? (
            <>
              <p className="flex items-center gap-2.5 font-semibold">
                <LuCheck aria-hidden="true" className="text-ok" /> Saved to your
                account
              </p>
              <p className="text-sm text-muted-foreground">
                Your next plan starts with these details.
              </p>
              <button
                type="button"
                className="linkButton"
                onClick={onForget}
                disabled={busy}
              >
                Forget my details
              </button>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">
              We&apos;ll save these to your account so your next plan starts
              here. You can delete them any time.
            </p>
          )}
        </div>
      </aside>
    </form>
  );
}
