"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import IngredientTable, { IngredientRow, newIngredientRow } from "./IngredientTable";
import MultiSelect from "./MultiSelect";
import StepsList, { StepRow, newStepRow } from "./StepsList";
import { ApiError } from "@/lib/api/client";
import { getIngredients } from "@/lib/api/ingredients";
import { createRecipe, updateRecipe } from "@/lib/api/recipes";
import { getTags } from "@/lib/api/tags";
import type { IngredientOption, RecipeDetailDTO } from "@/lib/api/types";

/** What the form can open with: a saved recipe to edit, or an unsaved import draft. */
export type RecipeFormInitial = Pick<RecipeDetailDTO, "title" | "ingredients" | "steps" | "tags"> &
  Partial<
    Pick<
      RecipeDetailDTO,
      | "description"
      | "prepTimeMinutes"
      | "cookTimeMinutes"
      | "servings"
      | "cuisine"
      | "imageUrl"
      | "published"
      | "sourceUrl"
      | "sourceName"
    >
  >;
import { CUISINES } from "@/lib/cuisines";

interface CreateRecipeFormProps {
  mode?: "create" | "edit";
  recipeId?: string;
  initial?: RecipeFormInitial;
}

function toIngredientRows(recipe?: RecipeFormInitial): IngredientRow[] {
  if (!recipe?.ingredients.length) return [newIngredientRow()];
  return recipe.ingredients.map((ingredient) => ({
    key: crypto.randomUUID(),
    ...ingredient,
  }));
}

function toStepRows(recipe?: RecipeFormInitial): StepRow[] {
  if (!recipe?.steps.length) return [newStepRow()];
  return recipe.steps.map((step) => ({ key: crypto.randomUUID(), ...step }));
}

export default function CreateRecipeForm({
  mode = "create",
  recipeId,
  initial,
}: CreateRecipeFormProps) {
  const router = useRouter();

  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [prepTimeMinutes, setPrepTimeMinutes] = useState<number | "">(
    initial?.prepTimeMinutes ?? ""
  );
  const [cookTimeMinutes, setCookTimeMinutes] = useState<number | "">(
    initial?.cookTimeMinutes ?? ""
  );
  const [servings, setServings] = useState<number | "">(initial?.servings ?? "");
  const [cuisine, setCuisine] = useState(initial?.cuisine ?? "");
  const [ingredients, setIngredients] = useState<IngredientRow[]>(() =>
    toIngredientRows(initial)
  );
  const [steps, setSteps] = useState<StepRow[]>(() => toStepRows(initial));
  const [tags, setTags] = useState<string[]>(initial?.tags ?? []);
  const [availableTags, setAvailableTags] = useState<string[]>([]);
  const [availableIngredients, setAvailableIngredients] = useState<IngredientOption[]>([]);
  const [published, setPublished] = useState(initial?.published ?? false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Both lists are suggestions only — the form still submits free text if either fetch
  // fails, because the API resolves an unknown name into a new ingredient or tag anyway.
  useEffect(() => {
    getTags()
      .then((fetched) => setAvailableTags(fetched.map((tag) => tag.name)))
      .catch(() => setAvailableTags([]));

    getIngredients()
      .then(setAvailableIngredients)
      .catch(() => setAvailableIngredients([]));
  }, []);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setErrorMessage(null);
    setFieldErrors({});

    const payload = {
      title,
      description: description || undefined,
      prepTimeMinutes: prepTimeMinutes === "" ? undefined : prepTimeMinutes,
      cookTimeMinutes: cookTimeMinutes === "" ? undefined : cookTimeMinutes,
      servings: servings === "" ? undefined : servings,
      cuisine: cuisine || undefined,
      ingredients: ingredients
        .filter((row) => row.name.trim() !== "")
        .map((row) => ({
          name: row.name,
          unit: row.unit,
          notes: row.notes,
          quantity: row.quantity,
          rawText: row.rawText,
        })),
      steps: steps
        .filter((row) => row.instruction.trim() !== "")
        .map((row, index) => ({
          instruction: row.instruction,
          timerMinutes: row.timerMinutes,
          stepNumber: index + 1,
        })),
      tags,
      published,
      // Carried through untouched so an edit doesn't wipe it; the form has no image field yet.
      imageUrl: initial?.imageUrl,
      // Only an import's first save sets the source; the API ignores it on update.
      ...(mode === "create" && {
        sourceUrl: initial?.sourceUrl,
        sourceName: initial?.sourceName,
      }),
    };

    try {
      const saved =
        mode === "edit" && recipeId
          ? await updateRecipe(recipeId, payload)
          : await createRecipe(payload);
      router.push(`/recipe/${saved.id}`);
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
        setFieldErrors(err.errors ?? {});
      } else {
        setErrorMessage("Something went wrong. Please try again.");
      }
      setSubmitting(false);
    }
  };

  return (
    <form name="createForm" onSubmit={handleSubmit}>
      {errorMessage && (
        <div className="card mb-6 border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive" role="alert">
          {errorMessage}
        </div>
      )}

      <div className="card mb-6 p-5 sm:p-6">
        <h2 className="font-heading text-xl mb-4">Basic info</h2>

        <label htmlFor="title" className="field-label">
          Recipe name
        </label>
        <input
          id="title"
          placeholder="e.g. Grandma's Sunday Sauce"
          type="text"
          className="createFormFields"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        {fieldErrors.title && (
          <p className="mb-4 -mt-3 text-sm text-destructive">{fieldErrors.title}</p>
        )}

        <label htmlFor="description" className="field-label">
          Description
        </label>
        <textarea
          id="description"
          placeholder="A short description of the dish"
          className="createFormFields"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <label htmlFor="cuisine" className="field-label">
          Cuisine
        </label>
        <select
          id="cuisine"
          className="createFormFields"
          value={cuisine}
          onChange={(e) => setCuisine(e.target.value)}
        >
          <option value="">Select a cuisine</option>
          {CUISINES.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>

      <div className="card mb-6 p-5 sm:p-6">
        <h2 className="font-heading text-xl mb-4">Timing &amp; servings</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="prepTime" className="field-label">
              Prep time (min)
            </label>
            <input
              id="prepTime"
              placeholder="15"
              type="number"
              min={0}
              className="createFormNumberFields"
              value={prepTimeMinutes}
              onChange={(e) =>
                setPrepTimeMinutes(e.target.value === "" ? "" : Number(e.target.value))
              }
            />
          </div>
          <div>
            <label htmlFor="cookTime" className="field-label">
              Cooking time (min)
            </label>
            <input
              id="cookTime"
              placeholder="30"
              type="number"
              min={0}
              className="createFormNumberFields"
              value={cookTimeMinutes}
              onChange={(e) =>
                setCookTimeMinutes(e.target.value === "" ? "" : Number(e.target.value))
              }
            />
          </div>
          <div>
            <label htmlFor="servings" className="field-label">
              Servings
            </label>
            <input
              id="servings"
              placeholder="4"
              type="number"
              min={1}
              className="createFormNumberFields"
              value={servings}
              onChange={(e) =>
                setServings(e.target.value === "" ? "" : Number(e.target.value))
              }
            />
          </div>
        </div>
      </div>

      <div className="card mb-6 p-5 sm:p-6">
        <IngredientTable
          ingredients={ingredients}
          onChange={setIngredients}
          options={availableIngredients}
        />
        <p className="mt-3 text-sm text-muted-foreground">
          Pick ingredients from the list and give amounts to get nutrition estimates.
        </p>
      </div>

      <div className="card mb-6 p-5 sm:p-6">
        <StepsList steps={steps} onChange={setSteps} />
      </div>

      <div className="card mb-6 p-5 sm:p-6">
        <label htmlFor="tags-input" className="field-label">
          Tags
        </label>
        <MultiSelect
          id="tags-input"
          options={availableTags}
          placeHolder="Add tags like quick, vegetarian..."
          selectedValues={tags}
          onSelectionChange={setTags}
        />
      </div>

      <div className="card mb-6 p-5 sm:p-6">
        <label htmlFor="published" className="flex items-start gap-3">
          <input
            id="published"
            type="checkbox"
            className="mt-1 size-4 accent-[var(--primary)]"
            checked={published}
            onChange={(e) => setPublished(e.target.checked)}
          />
          <span>
            <span className="font-medium">Publish to the shared cookbook</span>
            <span className="block text-sm text-muted-foreground">
              Anyone signed in can find this recipe. Leave it off to keep it to yourself.
            </span>
          </span>
        </label>
      </div>

      <div className="flex justify-end">
        <button type="submit" className="primaryButton" disabled={submitting}>
          {submitting ? "Saving..." : "Save Recipe"}
        </button>
      </div>
    </form>
  );
}
