"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LuPencil, LuTrash2 } from "react-icons/lu";
import { toFormError } from "./FormErrors";
import { deleteMealPlan } from "@/lib/api/mealPlans";

interface MealPlanSettingsProps {
  id: string;
  /** Actions shown before Edit and Delete: Auto-fill, Grocery list. */
  children?: React.ReactNode;
}

const ICON =
  "flex size-11 items-center justify-center rounded-full border border-border transition-colors hover:bg-band";

/** The plan's header actions. Edit reopens the plan in the wizard; Delete asks first. */
export default function MealPlanSettings({ id, children }: MealPlanSettingsProps) {
  const router = useRouter();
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

  return (
    <div className="flex flex-col items-end gap-2">
      <div className="flex flex-wrap justify-end gap-2">
        {children}
        <Link href={`/meal-plan/${id}/edit`} className={ICON} aria-label="Edit plan" title="Edit plan">
          <LuPencil aria-hidden="true" className="size-[18px]" />
        </Link>
        <button
          type="button"
          className={`${ICON} text-muted-foreground hover:text-destructive disabled:opacity-50`}
          onClick={handleDelete}
          disabled={deleting}
          aria-label="Delete plan"
          title="Delete plan"
        >
          <LuTrash2 aria-hidden="true" className="size-[18px]" />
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
