"use client";

import { useRouter } from "next/navigation";
import { useId, useRef, useState, type ReactNode } from "react";
import { FaPlus } from "react-icons/fa";
import {
  FieldError,
  FormAlert,
  toFormError,
  type FormErrorState,
} from "./FormErrors";
import RecipePicker from "./RecipePicker";
import { addEntry } from "@/lib/api/mealPlans";
import type { MealType, RecipeDTO } from "@/lib/api/types";

interface AddEntryDialogProps {
  /** The saved plan to add to; leave out with onPick. */
  planId?: string;
  plannedDate: string;
  mealType: MealType;
  /** "Tue, Oct 14 dinner" — names the slot for the heading and the button's label. */
  slotLabel: string;
  /** For an unsaved draft: hands back the recipe instead of saving it (one serving, no notes). */
  onPick?: (recipe: RecipeDTO) => Promise<void>;
  /** Replaces the default "Add" button; call show() to open the dialog. */
  trigger?: (show: () => void) => ReactNode;
}

const NO_ERRORS: FormErrorState = { fields: {} };

export default function AddEntryDialog({
  planId,
  plannedDate,
  mealType,
  slotLabel,
  onPick,
  trigger,
}: AddEntryDialogProps) {
  const router = useRouter();
  const id = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  // Only an open dialog renders its form, so the many closed ones in a grid cost nothing and
  // every opening starts blank.
  const [open, setOpen] = useState(false);
  const [recipe, setRecipe] = useState<RecipeDTO | null>(null);
  const [servings, setServings] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState(NO_ERRORS);
  const [saving, setSaving] = useState(false);

  const show = () => {
    setRecipe(null);
    setServings("");
    setNotes("");
    setError(NO_ERRORS);
    setOpen(true);
    dialogRef.current?.showModal();
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!recipe) {
      setError({ fields: { recipeId: "Pick a recipe." } });
      return;
    }
    setSaving(true);
    setError(NO_ERRORS);
    try {
      if (onPick) {
        await onPick(recipe);
        dialogRef.current?.close();
      } else {
        await addEntry(planId!, {
          recipeId: recipe.id,
          plannedDate,
          mealType,
          servings: servings ? Number(servings) : null,
          notes: notes.trim() || null,
        });
        dialogRef.current?.close();
        router.refresh();
      }
    } catch (err) {
      setError(toFormError(err));
    }
    setSaving(false);
  };

  return (
    <>
      {trigger ? (
        trigger(show)
      ) : (
        <button
          type="button"
          className="ghostButton mt-1 w-full px-2 py-1 text-sm"
          onClick={show}
          aria-label={`Add a recipe to ${slotLabel}`}
        >
          <FaPlus aria-hidden="true" /> Add
        </button>
      )}
      {/* showModal() traps focus, closes on Esc and hands focus back to the Add button.
          Preflight zeroes margins, so m-auto restores the centring. */}
      <dialog
        ref={dialogRef}
        aria-labelledby={`${id}-title`}
        onClose={() => setOpen(false)}
        className="card m-auto w-[calc(100%-2rem)] max-w-md p-5 backdrop:bg-black/50 sm:p-6"
      >
        {open && (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <h2 id={`${id}-title`} className="font-heading text-xl">
              Add to {slotLabel}
            </h2>
            <FormAlert message={error.message} />
            <div>
              <label htmlFor={`${id}-recipe`} className="field-label">
                Recipe
              </label>
              <RecipePicker
                id={`${id}-recipe`}
                value={recipe}
                onChange={setRecipe}
                invalid={Boolean(error.fields.recipeId)}
              />
              <FieldError message={error.fields.recipeId} />
            </div>
            {!onPick && (
              <>
                <div>
                  <label htmlFor={`${id}-servings`} className="field-label">
                    Servings
                  </label>
                  <input
                    id={`${id}-servings`}
                    type="number"
                    min={1}
                    className="tableField"
                    placeholder="Defaults to the recipe's servings"
                    value={servings}
                    onChange={(event) => setServings(event.target.value)}
                  />
                  <FieldError message={error.fields.servings} />
                </div>
                <div>
                  <label htmlFor={`${id}-notes`} className="field-label">
                    Notes
                  </label>
                  <textarea
                    id={`${id}-notes`}
                    className="tableField"
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                  />
                  <FieldError message={error.fields.notes} />
                </div>
              </>
            )}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                className="ghostButton"
                onClick={() => dialogRef.current?.close()}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="primaryButton px-4 py-2.5"
                disabled={saving}
              >
                {saving ? "Adding..." : "Add"}
              </button>
            </div>
          </form>
        )}
      </dialog>
    </>
  );
}
