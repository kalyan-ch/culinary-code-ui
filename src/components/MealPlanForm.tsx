"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { FieldError, FormAlert, toFormError, type FormErrorState } from "./FormErrors";
import { createMealPlan, updateMealPlan } from "@/lib/api/mealPlans";
import type { MealPlanRequest } from "@/lib/api/types";

interface MealPlanFormProps {
  /** Edits this plan; without it the form creates one and opens it. */
  planId?: string;
  initial: MealPlanRequest;
  /** Closes the edit form; called after a successful save or on cancel. */
  onDone?: () => void;
}

const NO_ERRORS: FormErrorState = { fields: {} };

export default function MealPlanForm({ planId, initial, onDone }: MealPlanFormProps) {
  const router = useRouter();
  const [form, setForm] = useState(initial);
  const [error, setError] = useState(NO_ERRORS);
  const [saving, setSaving] = useState(false);

  const set = (field: keyof MealPlanRequest) => (event: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [field]: event.target.value });

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError(NO_ERRORS);
    try {
      if (planId) {
        await updateMealPlan(planId, form);
        onDone?.();
        router.refresh();
      } else {
        const plan = await createMealPlan(form);
        router.push(`/meal-plan/${plan.id}`);
      }
    } catch (err) {
      // Includes the 409 for a range that would strand entries: the form stays open with it.
      setError(toFormError(err));
      setSaving(false);
    }
  };

  const fieldId = (field: string) => `${planId ?? "new"}-plan-${field}`;

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <FormAlert message={error.message} />
      <div>
        <label htmlFor={fieldId("name")} className="field-label">
          Name
        </label>
        <input
          id={fieldId("name")}
          className="tableField"
          value={form.name}
          onChange={set("name")}
          required
        />
        <FieldError message={error.fields.name} />
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor={fieldId("start")} className="field-label">
            Start
          </label>
          <input
            id={fieldId("start")}
            type="date"
            className="tableField"
            value={form.startDate}
            onChange={set("startDate")}
            required
          />
          <FieldError message={error.fields.startDate} />
        </div>
        <div>
          <label htmlFor={fieldId("end")} className="field-label">
            End
          </label>
          {/* `min` is the end ≥ start check: the browser blocks the submit, no round trip. */}
          <input
            id={fieldId("end")}
            type="date"
            className="tableField"
            value={form.endDate}
            min={form.startDate}
            onChange={set("endDate")}
            required
          />
          <FieldError message={error.fields.endDate} />
        </div>
      </div>
      <div className="flex justify-end gap-2">
        {onDone && (
          <button type="button" className="ghostButton" onClick={onDone}>
            Cancel
          </button>
        )}
        <button type="submit" className="primaryButton px-4 py-2.5" disabled={saving}>
          {saving ? "Saving..." : planId ? "Save" : "Create plan"}
        </button>
      </div>
    </form>
  );
}
