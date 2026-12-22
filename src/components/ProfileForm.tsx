"use client";

import { useState } from "react";
import { LuCheck } from "react-icons/lu";
import {
  ACTIVITIES,
  GOALS,
  type Activity,
  type Goal,
  type Profile,
  type Sex,
} from "@/lib/api/types";

/** The person's stats; their goal belongs to each plan. Numbers stay strings while typing. */
export interface AboutYou {
  sex: Sex | "";
  age: string;
  heightCm: string;
  weightKg: string;
  activity: Activity | "";
}

export const EMPTY_ABOUT: AboutYou = { sex: "", age: "", heightCm: "", weightKg: "", activity: "" };

export const toAbout = (p: Profile): AboutYou => ({
  sex: p.sex,
  age: String(p.age),
  heightCm: String(p.heightCm),
  weightKg: String(p.weightKg),
  activity: p.activity,
});

/** Every field is filled in, so the profile can be saved. */
export const complete = (a: AboutYou) => Boolean(a.sex && a.age && a.heightCm && a.weightKg && a.activity);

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

interface ProfileFormProps {
  value: AboutYou;
  onChange: (value: AboutYou) => void;
  onSave: () => void;
  /** Shown when details are saved on the account. */
  onForget?: () => void;
  busy: boolean;
  /** "Saved" after a save, until the next edit. */
  saved: boolean;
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

/** The profile page's form: the person's stats, with the calories they give for each goal. */
export default function ProfileForm({
  value,
  onChange,
  onSave,
  onForget,
  busy,
  saved,
}: ProfileFormProps) {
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
        onSave();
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


        <p className="text-sm text-muted-foreground">
          Used for every plan&apos;s calorie targets. Each plan sets its own goal
          and goal weight.
        </p>

        <div className="stepActions">
          {saved && (
            <span className="flex items-center gap-2 text-sm text-ok">
              <LuCheck aria-hidden="true" /> Saved
            </span>
          )}
          <button
            type="submit"
            className="primaryButton ml-auto rounded-full px-6 max-sm:flex-1"
            disabled={busy || !complete(value)}
          >
            {busy ? "Saving..." : "Save profile"}
          </button>
        </div>
      </div>

      <aside
        className="flex min-w-0 flex-[1_1_300px] flex-col gap-4 max-sm:pb-10"
        aria-label="Your daily target"
      >
        <div className="card flex flex-col gap-5 p-6">
          <p className="eyebrow">Your daily calories</p>
          {calc ? (
            <dl className="flex flex-col gap-2.5 text-[15px] text-muted-foreground">
              {[
                ["Resting burn", calc.bmr],
                ["With your activity", calc.maintenance],
                ...GOALS.map(([key, label]) => [label, calc.byGoal[key]] as const),
              ].map(([term, amount]) => (
                <div key={term} className="flex justify-between gap-3">
                  <dt>{term}</dt>
                  <dd className="tabular-nums text-foreground">{fmt(Number(amount))} kcal</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="text-sm text-muted-foreground">Fill in your details to see them.</p>
          )}
          <p className="text-[13px] text-muted-foreground">
            Mifflin–St Jeor estimate, not medical advice. A plan&apos;s goal picks one, and
            you can fine-tune it there.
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
