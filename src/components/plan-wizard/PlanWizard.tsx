"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LuCheck } from "react-icons/lu";
import AboutYouStep, { type AboutYou } from "./AboutYouStep";
import DraftStep from "./DraftStep";
import TargetsStep, { AIM_ALL, AIM_NONE, type Preferences } from "./TargetsStep";
import { FormAlert, toFormError } from "../FormErrors";
import { generateMealPlan, replaceDraft, saveDraft } from "@/lib/api/mealPlans";
import { deleteProfile, saveProfile } from "@/lib/api/profile";
import {
  MEAL_TYPES,
  TARGETS,
  type DailyTargets,
  type DraftEntry,
  type MealPlanDetail,
  type MealPlanDraft,
  type MealPlanEntry,
  type MealType,
  type PlanSettings,
  type Profile,
  type RecipeDTO,
} from "@/lib/api/types";
import { addDays, daysBetween, formatDate, today } from "@/lib/dates";
import { byAisle, formatAmount } from "@/lib/grocery";

const STEPS = [
  [
    "About you",
    "We use these to estimate how much you need to eat each day. Your target updates as you type.",
  ],
  [
    "Targets & diet",
    "We've worked out daily targets from your details. Change any of them, then tell us what you eat.",
  ],
  [
    "Your plan",
    "Built from your recipes to land close to your targets. Swap any meal you don't fancy.",
  ],
  ["Grocery list", "Everything the plan needs, merged and grouped by aisle."],
  ["Save", "Name your plan. It's saved with its grocery list."],
] as const;

const EMPTY_ABOUT: AboutYou = {
  sex: "",
  age: "",
  heightCm: "",
  weightKg: "",
  activity: "",
  goal: "",
};

const toAbout = (p: Profile): AboutYou => ({
  sex: p.sex,
  age: String(p.age),
  heightCm: String(p.heightCm),
  weightKg: String(p.weightKg),
  activity: p.activity,
  goal: p.goal,
});

const toTargetFields = (t: DailyTargets) =>
  Object.fromEntries(
    TARGETS.map(({ key }) => [key, String(t[key])]),
  ) as Preferences["targets"];

/** Every "About you" field is filled in, so a profile (and targets) can be saved. */
const complete = (a: AboutYou) =>
  Boolean(a.sex && a.age && a.heightCm && a.weightKg && a.activity && a.goal);

const NO_TARGETS = { kcal: "", proteinG: "", carbsG: "", fibreG: "", fatG: "" };

const toDraftEntry = (e: MealPlanEntry): DraftEntry => ({
  plannedDate: e.plannedDate,
  mealType: e.mealType,
  recipeId: e.recipeId!,
  servings: e.servings,
  notes: e.notes,
});

/** The wizard's choices for a saved plan: its stored settings, else what its meals show. */
function prefsFrom(plan: MealPlanDetail, profile?: Profile): Preferences {
  const s = plan.settings;
  const fromProfile = profile ? toTargetFields(profile.targets) : NO_TARGETS;
  const planned = MEAL_TYPES.filter((meal) => plan.entries.some((e) => e.mealType === meal));
  return {
    targets: Object.fromEntries(
      TARGETS.map((t) => [t.key, s?.[t.field] ? String(s[t.field]) : fromProfile[t.key]]),
    ) as Preferences["targets"],
    aim: s
      ? (Object.fromEntries(TARGETS.map((t) => [t.key, Boolean(s[t.field])])) as Preferences["aim"])
      : AIM_NONE,
    diets: s?.diets ?? profile?.diets ?? [],
    mealTypes: s?.mealTypes ?? (planned.length ? planned : ["breakfast", "lunch", "dinner"]),
    days: daysBetween(plan.startDate, plan.endDate).length,
    startDate: plan.startDate,
    includePublished: s?.includePublished ?? false,
    maxTotalMinutes: s?.maxTotalMinutes ? String(s.maxTotalMinutes) : "",
  };
}

/**
 * The guided flow. With a saved plan it edits that plan: it opens on "Targets & diet" with the
 * plan's settings, "Your plan" starts from its meals, and saving updates it in place.
 */
export default function PlanWizard({ profile, plan }: { profile?: Profile; plan?: MealPlanDetail }) {
  const router = useRouter();
  const [step, setStep] = useState(plan ? 1 : 0);
  const [saved, setSaved] = useState(Boolean(profile));
  const [about, setAbout] = useState(profile ? toAbout(profile) : EMPTY_ABOUT);
  const [calculated, setCalculated] = useState(profile?.targets);
  const [prefs, setPrefs] = useState<Preferences>(() => plan ? prefsFrom(plan, profile) : {
    targets: profile
      ? toTargetFields(profile.targets)
      : toTargetFields({ kcal: 0, proteinG: 0, carbsG: 0, fibreG: 0, fatG: 0 }),
    aim: AIM_ALL,
    diets: profile?.diets ?? [],
    mealTypes: ["breakfast", "lunch", "dinner"],
    days: 7,
    startDate: today(),
    includePublished: false,
    maxTotalMinutes: "",
  });
  const [draft, setDraft] = useState<MealPlanDraft>();
  const [avoided, setAvoided] = useState<string[]>([]);
  const [name, setName] = useState(plan?.name ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError(undefined);
    try {
      await action();
    } catch (err) {
      setError(toFormError(err).message);
    } finally {
      setBusy(false);
    }
  };

  const go = (next: number) => {
    setError(undefined);
    setStep(next);
  };

  const profileRequest = () => ({
    sex: about.sex as Profile["sex"],
    age: Number(about.age),
    heightCm: Number(about.heightCm),
    weightKg: Number(about.weightKg),
    activity: about.activity as Profile["activity"],
    goal: about.goal as Profile["goal"],
    diets: prefs.diets,
  });

  // Step 1 → 2: save the stats and take the formula's targets, replacing any earlier ones.
  // Left incomplete, "About you" is skipped: no profile is saved and the plan has no targets.
  const submitAbout = () =>
    run(async () => {
      if (!complete(about)) {
        setCalculated(undefined);
        setPrefs((p) => ({ ...p, targets: NO_TARGETS, aim: AIM_NONE }));
        go(1);
        return;
      }
      const result = await saveProfile(profileRequest());
      setSaved(true);
      setCalculated(result.targets);
      setPrefs((p) => ({
        ...p,
        targets: toTargetFields(result.targets),
        aim: AIM_ALL,
      }));
      go(1);
    });

  const forget = () => {
    if (
      !window.confirm(
        "Delete your saved height, weight, age and goal from your account?",
      )
    )
      return;
    run(async () => {
      await deleteProfile();
      setSaved(false);
      setAbout(EMPTY_ABOUT);
      setCalculated(undefined);
    });
  };

  const generate = (keep: DraftEntry[] = [], avoid: string[] = avoided, fillEmpty = true) =>
    generateMealPlan({
      startDate: prefs.startDate,
      days: prefs.days,
      mealTypes: prefs.mealTypes,
      diets: prefs.diets,
      ...Object.fromEntries(
        TARGETS.map((t) => [
          t.field,
          prefs.aim[t.key] && prefs.targets[t.key]
            ? Number(prefs.targets[t.key])
            : undefined,
        ]),
      ),
      includePublished: prefs.includePublished,
      maxTotalMinutes: prefs.maxTotalMinutes
        ? Number(prefs.maxTotalMinutes)
        : undefined,
      keep,
      avoid,
      fillEmpty,
    });

  // Step 2 → 3: keep the diets on the profile for next time, then build a fresh draft.
  const submitPrefs = () =>
    run(async () => {
      if (complete(about)) await saveProfile(profileRequest());
      setAvoided([]);
      if (plan) {
        // Editing: start from the meals the plan has (or the draft so far) that still fit the
        // dates and meals chosen, and leave the rest empty; "Start over" rebuilds it all.
        const end = addDays(prefs.startDate, prefs.days - 1);
        const keep = (draft?.entries ?? plan.entries)
          .filter((e) => e.recipeId && (draft || e.available))
          .filter((e) => e.plannedDate >= prefs.startDate && e.plannedDate <= end)
          .filter((e) => prefs.mealTypes.includes(e.mealType))
          .map(toDraftEntry);
        setDraft(await generate(keep, [], false));
      } else {
        setDraft(await generate([], []));
        setName(
          `${prefs.days === 7 ? "Week" : "Month"} of ${formatDate(prefs.startDate)}`,
        );
      }
      go(2);
    });

  const swap = (entry: MealPlanEntry) =>
    run(async () => {
      const avoid = [...avoided, entry.recipeId!];
      setAvoided(avoid);
      setDraft(
        await generate(
          draft!.entries.filter((e) => e !== entry).map(toDraftEntry),
          avoid,
        ),
      );
    });

  // Puts a picked recipe in an empty slot, keeping every other meal, and rebuilds the totals.
  const add = (plannedDate: string, mealType: MealType, recipe: RecipeDTO) =>
    run(async () => {
      setDraft(
        await generate([...draft!.entries.map(toDraftEntry), { plannedDate, mealType, recipeId: recipe.id }]),
      );
    });

  const regenerate = () =>
    run(async () => {
      setDraft(await generate([], avoided));
    });

  // The choices are saved with the plan, so "Edit" can bring them back.
  const settings = (): PlanSettings => ({
    mealTypes: prefs.mealTypes,
    diets: prefs.diets,
    ...Object.fromEntries(
      TARGETS.map((t) => [
        t.field,
        prefs.aim[t.key] && Number(prefs.targets[t.key]) > 0 ? Number(prefs.targets[t.key]) : null,
      ]),
    ),
    includePublished: prefs.includePublished,
    maxTotalMinutes: prefs.maxTotalMinutes ? Number(prefs.maxTotalMinutes) : null,
  });

  const save = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    run(async () => {
      const body = {
        name,
        startDate: draft!.startDate,
        endDate: draft!.endDate,
        entries: draft!.entries.map(toDraftEntry),
        settings: settings(),
      };
      const result = plan ? await replaceDraft(plan.id, body) : await saveDraft(body);
      router.push(`/meal-plan/${result.plan.id}`);
      router.refresh();
    });
  };

  return (
    <div>
      <nav aria-label="Progress" className="mb-10 max-sm:mb-7">
        <ol className="flex gap-2">
          {STEPS.map(([label], i) => {
            const state = i < step ? "done" : i === step ? "current" : "todo";
            const marker = (
              <>
                <span
                  className={`grid size-6 flex-none place-items-center rounded-full border-[1.5px] text-xs font-semibold ${
                    state === "todo"
                      ? "border-border"
                      : "border-primary bg-primary text-primary-foreground"
                  }`}
                >
                  {state === "done" ? (
                    <LuCheck aria-hidden="true" className="text-[10px]" />
                  ) : (
                    i + 1
                  )}
                </span>
                <span className={state === "current" ? "" : "max-sm:sr-only"}>
                  {label}
                </span>
              </>
            );
            return (
              <li
                key={label}
                aria-current={state === "current" ? "step" : undefined}
                className={`flex min-w-0 flex-1 items-center gap-2.5 border-t-[3px] pt-3.5 text-sm max-sm:gap-0 ${
                  state === "todo"
                    ? "border-border text-muted-foreground"
                    : "border-primary"
                } ${state === "current" ? "font-semibold max-sm:flex-[3] max-sm:gap-2" : "font-medium"}`}
              >
                {state === "done" ? (
                  <button
                    type="button"
                    className="flex min-h-7 items-center gap-2.5 hover:underline hover:underline-offset-3 max-sm:gap-0"
                    onClick={() => go(i)}
                    disabled={busy}
                  >
                    {marker}
                  </button>
                ) : (
                  marker
                )}
              </li>
            );
          })}
        </ol>
      </nav>
      <div className="mb-9 flex flex-col gap-2">
        <h2 className="font-heading text-3xl font-medium max-sm:text-[28px]">
          {STEPS[step][0]}
        </h2>
        <p className="max-w-xl text-muted-foreground">{STEPS[step][1]}</p>
      </div>
      <FormAlert message={error} />

      {step === 0 && (
        <AboutYouStep
          value={about}
          onChange={setAbout}
          onNext={submitAbout}
          onForget={saved ? forget : undefined}
          busy={busy}
        />
      )}
      {step === 1 && (
        <TargetsStep
          value={prefs}
          onChange={setPrefs}
          calculated={calculated}
          onBack={() => go(0)}
          onNext={submitPrefs}
          busy={busy}
        />
      )}
      <div className={step >= 2 ? "max-w-3xl" : ""}>
        {step === 2 && draft && (
          <DraftStep
            draft={draft}
            aims={Object.fromEntries(
              TARGETS.filter((t) => prefs.aim[t.key] && Number(prefs.targets[t.key]) > 0).map((t) => [
                t.key,
                Number(prefs.targets[t.key]),
              ]),
            )}
            onSwap={swap}
            onAdd={add}
            onRegenerate={regenerate}
            onBack={() => go(1)}
            onNext={() => go(3)}
            busy={busy}
          />
        )}
        {step === 3 && draft && (
          <div className="flex flex-col gap-5">
            <p className="text-muted-foreground">
              It&apos;s saved with the plan; you can tick items off and add your
              own there.
            </p>
            {byAisle(draft.groceries).map(([category, label, items]) => (
              <section key={category} aria-labelledby={`preview-${category}`}>
                <h3
                  id={`preview-${category}`}
                  className="mb-2 font-heading text-lg"
                >
                  {label}
                </h3>
                <ul className="card divide-y divide-border">
                  {items.map((item) => (
                    <li
                      key={`${item.name}-${item.unit}`}
                      className="px-4 py-2.5"
                    >
                      {formatAmount(item) && (
                        <span className="font-medium">
                          {formatAmount(item)}{" "}
                        </span>
                      )}
                      {item.name}
                      {item.recipes.length > 0 && (
                        <span className="block text-sm text-muted-foreground">
                          for {item.recipes.join(", ")}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
            <div className="flex justify-between gap-2">
              <button
                type="button"
                className="ghostButton"
                onClick={() => go(2)}
              >
                Back
              </button>
              <button
                type="button"
                className="primaryButton px-4 py-2.5"
                onClick={() => go(4)}
              >
                Next: save
              </button>
            </div>
          </div>
        )}
        {step === 4 && draft && (
          <form onSubmit={save} className="flex flex-col gap-4">
            <div>
              <label htmlFor="plan-name" className="field-label">
                Name your plan
              </label>
              <input
                id="plan-name"
                className="tableField"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <p className="text-sm text-muted-foreground">
              {plan
                ? `Updates the plan (${draft.entries.length} meals) and rebuilds its grocery list (${draft.groceries.length} items), keeping anything you added by hand.`
                : `Saves the plan (${draft.entries.length} meals) and its grocery list (${draft.groceries.length} items).`}
            </p>
            <div className="flex justify-between gap-2">
              <button
                type="button"
                className="ghostButton"
                onClick={() => go(3)}
              >
                Back
              </button>
              <button
                type="submit"
                className="primaryButton px-4 py-2.5"
                disabled={busy}
              >
                {busy ? "Saving..." : plan ? "Save changes" : "Save plan and grocery list"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
