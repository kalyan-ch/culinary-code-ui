"use client";

import { useRouter } from "next/navigation";
import { useId, useRef, useState } from "react";
import { FaMagic } from "react-icons/fa";
import {
  FieldError,
  FormAlert,
  toFormError,
  type FormErrorState,
} from "./FormErrors";
import { fillMealPlan } from "@/lib/api/mealPlans";
import {
  MEAL_TYPES,
  TARGETS,
  type MealPlanFillResult,
  type MealType,
} from "@/lib/api/types";
import { CUISINES } from "@/lib/cuisines";
import { formatDay, today } from "@/lib/dates";
import { plural } from "@/lib/recipe";

interface FillPlanDialogProps {
  planId: string;
  startDate: string;
  endDate: string;
  /** Tag names for the tag filter. */
  tags: string[];
  /** False disables the button: no empty slot is left from today on. */
  canFill: boolean;
}

const NO_ERRORS: FormErrorState = { fields: {} };

const EMPTY_TARGETS = Object.fromEntries(
  TARGETS.map((t) => [t.field, ""]),
) as Record<(typeof TARGETS)[number]["field"], string>;

const describe = (
  miss: MealPlanFillResult["offTarget"][number]["missed"][number],
) => {
  const t = TARGETS.find((target) => target.key === miss.nutrient)!;
  return `${t.label.toLowerCase()} ≈ ${miss.actual} of ${miss.target} ${t.unit}`;
};

export default function FillPlanDialog({
  planId,
  startDate,
  endDate,
  tags,
  canFill,
}: FillPlanDialogProps) {
  const router = useRouter();
  const id = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [mealTypes, setMealTypes] = useState<MealType[]>(["dinner"]);
  const [form, setForm] = useState({
    from: "",
    to: "",
    tag: "",
    cuisine: "",
    maxTotalMinutes: "",
    ...EMPTY_TARGETS,
  });
  const [includePublished, setIncludePublished] = useState(false);
  const [error, setError] = useState(NO_ERRORS);
  const [result, setResult] = useState<MealPlanFillResult>();
  const [saving, setSaving] = useState(false);

  const show = () => {
    // today() runs here, in the browser, so "from" is the viewer's day rather than the server's.
    const now = today();
    setMealTypes(["dinner"]);
    setForm({
      from: now > startDate ? now : startDate,
      to: endDate,
      tag: "",
      cuisine: "",
      maxTotalMinutes: "",
      ...EMPTY_TARGETS,
    });
    setIncludePublished(false);
    setError(NO_ERRORS);
    setResult(undefined);
    setOpen(true);
    dialogRef.current?.showModal();
  };

  const set =
    (field: keyof typeof form) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm({ ...form, [field]: event.target.value });

  const toggleMeal = (meal: MealType) =>
    setMealTypes(
      mealTypes.includes(meal)
        ? mealTypes.filter((m) => m !== meal)
        : [...mealTypes, meal],
    );

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setResult(undefined);
    if (mealTypes.length === 0) {
      setError({ fields: { mealTypes: "Pick at least one meal." } });
      return;
    }
    setSaving(true);
    setError(NO_ERRORS);
    try {
      // Blank filters become undefined, which JSON.stringify drops, so the API applies its defaults.
      setResult(
        await fillMealPlan(planId, {
          mealTypes: MEAL_TYPES.filter((meal) => mealTypes.includes(meal)),
          from: form.from,
          to: form.to,
          includePublished,
          tag: form.tag || undefined,
          cuisine: form.cuisine || undefined,
          maxTotalMinutes: form.maxTotalMinutes
            ? Number(form.maxTotalMinutes)
            : undefined,
          ...Object.fromEntries(
            TARGETS.map((t) => [
              t.field,
              form[t.field] ? Number(form[t.field]) : undefined,
            ]),
          ),
        }),
      );
      router.refresh();
    } catch (err) {
      setError(toFormError(err));
    }
    setSaving(false);
  };

  const gaps = result?.unfilled.length ?? 0;

  return (
    <>
      {/* aria-disabled, not hidden or disabled: the dialog hands focus back to this button on
          close, even when the fill just took the last empty slot. */}
      <button
        type="button"
        className="primaryButton min-h-11 px-[18px] text-[15px] aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
        aria-disabled={!canFill}
        title={canFill ? undefined : "No empty slots from today on"}
        onClick={canFill ? show : undefined}
      >
        <FaMagic aria-hidden="true" /> Auto-fill
      </button>
      {/* Always mounted: the result must stay readable after the refresh that follows a fill. */}
      <dialog
        ref={dialogRef}
        aria-labelledby={`${id}-title`}
        onClose={() => setOpen(false)}
        className="card m-auto w-[calc(100%-2rem)] max-w-md p-5 backdrop:bg-black/50 sm:p-6"
      >
        {open && (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <h2 id={`${id}-title`} className="font-heading text-xl">
              Fill empty slots
            </h2>
            <FormAlert message={error.message} />
            <fieldset>
              <legend className="field-label">Meals</legend>
              <div className="flex flex-wrap gap-x-4 gap-y-2">
                {MEAL_TYPES.map((meal) => (
                  <label
                    key={meal}
                    className="flex items-center gap-2 capitalize"
                  >
                    <input
                      type="checkbox"
                      className="size-4 accent-[var(--accent)]"
                      checked={mealTypes.includes(meal)}
                      onChange={() => toggleMeal(meal)}
                    />
                    {meal}
                  </label>
                ))}
              </div>
              <FieldError message={error.fields.mealTypes} />
            </fieldset>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                className="size-4 accent-[var(--accent)]"
                checked={includePublished}
                onChange={(event) => setIncludePublished(event.target.checked)}
              />
              Include published recipes
            </label>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor={`${id}-tag`} className="field-label">
                  Tag
                </label>
                <select
                  id={`${id}-tag`}
                  className="tableField"
                  value={form.tag}
                  onChange={set("tag")}
                >
                  <option value="">Any</option>
                  {tags.map((tag) => (
                    <option key={tag} value={tag}>
                      {tag}
                    </option>
                  ))}
                </select>
                <FieldError message={error.fields.tag} />
              </div>
              <div>
                <label htmlFor={`${id}-cuisine`} className="field-label">
                  Cuisine
                </label>
                <select
                  id={`${id}-cuisine`}
                  className="tableField"
                  value={form.cuisine}
                  onChange={set("cuisine")}
                >
                  <option value="">Any</option>
                  {CUISINES.map((cuisine) => (
                    <option key={cuisine} value={cuisine}>
                      {cuisine}
                    </option>
                  ))}
                </select>
                <FieldError message={error.fields.cuisine} />
              </div>
              <div>
                <label htmlFor={`${id}-from`} className="field-label">
                  From
                </label>
                <input
                  id={`${id}-from`}
                  type="date"
                  className="tableField"
                  value={form.from}
                  min={startDate}
                  max={endDate}
                  onChange={set("from")}
                  required
                />
                <FieldError message={error.fields.from} />
              </div>
              <div>
                <label htmlFor={`${id}-to`} className="field-label">
                  To
                </label>
                <input
                  id={`${id}-to`}
                  type="date"
                  className="tableField"
                  value={form.to}
                  min={form.from}
                  max={endDate}
                  onChange={set("to")}
                  required
                />
                <FieldError message={error.fields.to} />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor={`${id}-minutes`} className="field-label">
                  Max total time (minutes)
                </label>
                <input
                  id={`${id}-minutes`}
                  type="number"
                  min={1}
                  step={1}
                  className="tableField"
                  placeholder="Any"
                  value={form.maxTotalMinutes}
                  onChange={set("maxTotalMinutes")}
                />
                <FieldError message={error.fields.maxTotalMinutes} />
              </div>
            </div>
            <fieldset>
              <legend className="field-label">
                Daily targets per person (optional)
              </legend>
              <p className="mb-2 text-sm text-muted-foreground">
                Each day aims at all the targets you set at once. Recipes
                without full nutrition data are left out.
              </p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {TARGETS.map((t) => (
                  <div key={t.field}>
                    <label htmlFor={`${id}-${t.field}`} className="field-label">
                      {t.label} ({t.unit})
                    </label>
                    <input
                      id={`${id}-${t.field}`}
                      type="number"
                      min={1}
                      step={1}
                      className="tableField"
                      placeholder="Any"
                      value={form[t.field]}
                      onChange={set(t.field)}
                    />
                    <FieldError message={error.fields[t.field]} />
                  </div>
                ))}
              </div>
            </fieldset>
            {/* Mounted with the form so screen readers announce the result when it fills in. */}
            <div role="status" className="text-sm">
              {result && (
                <p className="rounded-lg border border-border bg-muted p-3">
                  Added {plural(result.added, "meal")}.
                  {gaps > 0 &&
                    ` ${plural(gaps, "slot")} left empty: no more matching recipes. Loosen the filters or add recipes.`}
                  {result.excludedIncomplete > 0 &&
                    ` ${plural(result.excludedIncomplete, "recipe")} skipped (missing nutrition data).`}
                  {result.offTarget.length > 0 &&
                    ` Couldn't get within 10% on: ${result.offTarget
                      .map(
                        (day) =>
                          `${formatDay(day.plannedDate)} (${day.missed.map(describe).join(", ")})`,
                      )
                      .join("; ")}.`}
                </p>
              )}
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                className="ghostButton"
                onClick={() => dialogRef.current?.close()}
              >
                {result ? "Done" : "Cancel"}
              </button>
              <button
                type="submit"
                className="primaryButton px-4 py-2.5"
                disabled={saving}
              >
                {saving ? "Filling..." : "Fill"}
              </button>
            </div>
          </form>
        )}
      </dialog>
    </>
  );
}
