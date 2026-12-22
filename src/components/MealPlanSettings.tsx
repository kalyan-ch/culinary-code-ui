"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toFormError } from "./FormErrors";
import MealPlanForm from "./MealPlanForm";
import { deleteMealPlan } from "@/lib/api/mealPlans";
import type { MealPlanRequest } from "@/lib/api/types";

interface MealPlanSettingsProps {
  id: string;
  plan: MealPlanRequest;
  /** Extra actions shown before Edit, hidden while editing. */
  children?: React.ReactNode;
}

export default function MealPlanSettings({
  id,
  plan,
  children,
}: MealPlanSettingsProps) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string>();

  const handleDelete = async () => {
    if (!window.confirm("Delete this meal plan? This can't be undone.")) {
      return;
    }
    setDeleting(true);
    setError(undefined);
    try {
      await deleteMealPlan(id);
      router.push("/meal-plan");
    } catch (err) {
      setError(toFormError(err).message);
      setDeleting(false);
    }
  };

  if (editing) {
    return (
      <div className="card w-full p-5">
        <MealPlanForm
          planId={id}
          initial={plan}
          onDone={() => setEditing(false)}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col items-end gap-2">
      <div className="flex flex-wrap justify-end gap-2">
        {children}
        <button
          type="button"
          className="secondaryButton"
          onClick={() => setEditing(true)}
        >
          Edit
        </button>
        <button
          type="button"
          className="secondaryButton text-destructive hover:border-destructive"
          onClick={handleDelete}
          disabled={deleting}
        >
          {deleting ? "Deleting..." : "Delete plan"}
        </button>
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
