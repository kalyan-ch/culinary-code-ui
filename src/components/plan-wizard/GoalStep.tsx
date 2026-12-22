"use client";

import Link from "next/link";
import { LuArrowRight } from "react-icons/lu";
import { ACTIVITIES, GOALS, type Goal, type Profile } from "@/lib/api/types";

interface GoalStepProps {
  goal: Goal;
  /** kg, a string while typing; "" for none. */
  goalWeight: string;
  onChange: (goal: Goal, goalWeight: string) => void;
  /** The person's saved stats; the targets come from them. */
  profile?: Profile;
  onNext: () => void;
  busy: boolean;
}

const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

/** Step 1: what this plan is for. The person's stats live on their profile, shown here to check. */
export default function GoalStep({ goal, goalWeight, onChange, profile, onNext, busy }: GoalStepProps) {
  const activity = profile && ACTIVITIES.find(([key]) => key === profile.activity)?.[1];
  const weight = Number(goalWeight);
  const outOfRange = goalWeight !== "" && (weight < 30 || weight > 300);

  return (
    <form
      className="flex flex-wrap items-start gap-8"
      onSubmit={(event) => {
        event.preventDefault();
        onNext();
      }}
    >
      <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-9">
        <fieldset>
          <legend className="eyebrow mb-3.5">What is this plan for?</legend>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(190px,1fr))] gap-3">
            {GOALS.map(([key, label, hint]) => (
              <label key={key} className="optionCard flex-col items-start gap-2.5 p-4.5">
                <input
                  type="radio"
                  className="sr-only"
                  name="goal"
                  value={key}
                  checked={goal === key}
                  onChange={() => onChange(key, goalWeight)}
                />
                <span className="flex items-center gap-3 font-semibold">
                  <span className="radioDot" aria-hidden="true" />
                  {label}
                </span>
                <span className="text-sm text-muted-foreground">{hint}</span>
                {profile && (
                  <span className="text-sm tabular-nums">{fmt(profile.targetsByGoal[key].kcal)} kcal a day</span>
                )}
              </label>
            ))}
          </div>
        </fieldset>

        <label className="flex max-w-xs flex-col gap-2">
          <span className="text-sm font-semibold">Goal weight (optional)</span>
          <span className="unitField">
            <input
              type="number"
              inputMode="decimal"
              min={30}
              max={300}
              step={0.1}
              value={goalWeight}
              onChange={(e) => onChange(goal, e.target.value)}
            />
            <span className="text-muted-foreground">kg</span>
          </span>
          <span className={`text-[13px] ${outOfRange ? "text-warn" : "text-muted-foreground"}`}>
            {outOfRange
              ? "30–300 kg"
              : goalWeight
                ? `≈ ${fmt(weight * 2.20462)} lb. The Culinary Fit app shows when you'll get there.`
                : "Set one to see in the Culinary Fit app when you'll get there."}
          </span>
        </label>

        <div className="stepActions">
          <span className="text-sm text-muted-foreground max-sm:hidden">Step 1 of 5</span>
          <button type="submit" className="primaryButton rounded-full px-6 max-sm:flex-1" disabled={busy || outOfRange}>
            Next: targets &amp; diet <LuArrowRight aria-hidden="true" />
          </button>
        </div>
      </div>

      <aside className="flex min-w-0 flex-[1_1_300px] flex-col gap-4 max-sm:pb-10" aria-label="Your profile">
        <div className="card flex flex-col gap-3 p-6">
          <p className="eyebrow">Your profile</p>
          {profile ? (
            <>
              <p className="text-[15px]">
                {profile.sex === "male" ? "Male" : "Female"}, {profile.age} · {profile.heightCm} cm ·{" "}
                {profile.weightKg} kg
                <span className="block text-muted-foreground">{activity}</span>
              </p>
              <p className="text-[13px] text-muted-foreground">
                The calorie targets come from these. Changes apply to all your plans.
              </p>
            </>
          ) : (
            <p className="text-[15px] text-muted-foreground">
              No details yet, so this plan won&apos;t have calorie targets unless you set them on the next step.
              Add them on your profile page, then reload this page.
            </p>
          )}
          {/* A new tab, so the plan being made here isn't lost. */}
          <Link href="/profile" target="_blank" className="text-sm text-link underline underline-offset-4">
            {profile ? "Edit profile" : "Add your details"}
          </Link>
        </div>
      </aside>
    </form>
  );
}
