"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { LuPencil, LuTrash2 } from "react-icons/lu";
import {
  FieldError,
  FormAlert,
  toFormError,
  type FormErrorState,
} from "./FormErrors";
import { removeEntry, updateEntry } from "@/lib/api/mealPlans";
import { MEAL_TYPES, type MealPlanEntry } from "@/lib/api/types";
import { formatDay } from "@/lib/dates";

interface MealPlanEntryItemProps {
  planId: string;
  entry: MealPlanEntry;
  /** The plan's days, offered by the "move to" select. */
  days: string[];
  slotLabel: string;
  /** More actions for the card's bottom row, e.g. adding another recipe to the slot. */
  extra?: React.ReactNode;
}

const NO_ERRORS: FormErrorState = { fields: {} };

const formFor = (entry: MealPlanEntry) => ({
  plannedDate: entry.plannedDate,
  mealType: entry.mealType,
  servings: String(entry.servings),
  notes: entry.notes ?? "",
});

export default function MealPlanEntryItem({
  planId,
  entry,
  days,
  slotLabel,
  extra,
}: MealPlanEntryItemProps) {
  const router = useRouter();
  const id = useId();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(() => formFor(entry));
  const [error, setError] = useState(NO_ERRORS);
  const [busy, setBusy] = useState(false);

  const title = entry.recipeTitle ?? "this recipe";

  // Both mutations re-render the grid from the server; the error stays here if either fails.
  const run = async (mutation: () => Promise<unknown>) => {
    setBusy(true);
    setError(NO_ERRORS);
    try {
      await mutation();
      setEditing(false);
      router.refresh();
    } catch (err) {
      setError(toFormError(err));
    }
    setBusy(false);
  };

  const handleSave = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    run(() =>
      updateEntry(planId, entry.id, {
        plannedDate: form.plannedDate,
        mealType: form.mealType,
        servings: Number(form.servings),
        notes: form.notes.trim() || null,
      }),
    );
  };

  const set =
    (field: keyof typeof form) =>
    (
      event: React.ChangeEvent<
        HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
      >,
    ) =>
      setForm({ ...form, [field]: event.target.value });

  // Re-reads the entry, which may have changed since this form was last open.
  const startEditing = () => {
    setForm(formFor(entry));
    setError(NO_ERRORS);
    setEditing(true);
  };

  if (editing) {
    return (
      <form
        onSubmit={handleSave}
        className="flex flex-col gap-2 rounded-lg border border-border p-2 text-sm"
      >
        <p className="font-medium break-words">{title}</p>
        <FormAlert message={error.message} />
        <label className="sr-only" htmlFor={`${id}-day`}>
          Day
        </label>
        <select
          id={`${id}-day`}
          className="tableField"
          value={form.plannedDate}
          onChange={set("plannedDate")}
        >
          {days.map((day) => (
            <option key={day} value={day}>
              {formatDay(day)}
            </option>
          ))}
        </select>
        <FieldError message={error.fields.plannedDate} />
        <label className="sr-only" htmlFor={`${id}-meal`}>
          Meal
        </label>
        <select
          id={`${id}-meal`}
          className="tableField capitalize"
          value={form.mealType}
          onChange={set("mealType")}
        >
          {MEAL_TYPES.map((meal) => (
            <option key={meal} value={meal}>
              {meal}
            </option>
          ))}
        </select>
        <label className="field-label mb-0" htmlFor={`${id}-servings`}>
          Servings
        </label>
        <input
          id={`${id}-servings`}
          type="number"
          min={1}
          required
          className="tableField"
          value={form.servings}
          onChange={set("servings")}
        />
        <FieldError message={error.fields.servings} />
        <label className="field-label mb-0" htmlFor={`${id}-notes`}>
          Notes
        </label>
        <textarea
          id={`${id}-notes`}
          className="tableField"
          value={form.notes}
          onChange={set("notes")}
        />
        <div className="flex flex-wrap justify-end gap-2">
          <button
            type="button"
            className="ghostButton px-3 py-1.5"
            onClick={() => setEditing(false)}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="primaryButton px-3 py-1.5"
            disabled={busy}
          >
            Save
          </button>
        </div>
      </form>
    );
  }

  const kcal = entry.nutrition?.perServing?.kcal;
  const icon = "flex size-9 shrink-0 items-center justify-center rounded-[10px] hover:bg-band";

  return (
    <div className="flex min-h-[72px] flex-col rounded-[10px] bg-surface pt-2.5 pr-1 pb-0.5 pl-3.5">
      {/* The grid's header names the meal on wider screens; phones show it here. */}
      <span className="text-[15px] text-muted-foreground capitalize sm:hidden">{entry.mealType}</span>
      {entry.available && entry.recipeId ? (
        <Link
          href={`/recipe/${entry.recipeId}`}
          className="pr-1.5 text-[17px] leading-snug font-semibold break-words hover:underline"
        >
          {entry.recipeTitle}
        </Link>
      ) : (
        <span className="text-muted-foreground">Recipe no longer available</span>
      )}
      {entry.notes && (
        <span className="block truncate pr-1.5 text-sm text-muted-foreground" title={entry.notes}>
          {entry.notes}
        </span>
      )}
      <div className="mt-auto flex min-h-9 items-center justify-between gap-1 text-[15px] text-muted-foreground">
        <span className="min-w-0 truncate">
          {kcal != null && `${Math.round(kcal)} kcal`}
          {entry.available && entry.servings !== 1 && ` · ${entry.servings} servings`}
        </span>
        <span className="flex">
          {entry.available && (
            <button
              type="button"
              className={`${icon} text-link`}
              onClick={startEditing}
              aria-label={`Edit ${title} in ${slotLabel}`}
              title="Move, servings or notes"
            >
              <LuPencil aria-hidden="true" className="size-4" />
            </button>
          )}
          <button
            type="button"
            className={`${icon} text-muted-foreground hover:text-destructive`}
            onClick={() => run(() => removeEntry(planId, entry.id))}
            disabled={busy}
            aria-label={`Remove ${title} from ${slotLabel}`}
            title="Remove"
          >
            <LuTrash2 aria-hidden="true" className="size-4" />
          </button>
          {extra}
        </span>
      </div>
      {error.message && (
        <p role="alert" className="mb-1 text-sm text-destructive">
          {error.message}
        </p>
      )}
    </div>
  );
}
