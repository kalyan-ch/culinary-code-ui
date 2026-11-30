"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LuCheck, LuMinus, LuPlus } from "react-icons/lu";
import IngredientsCard, {
  newIngredientRow,
  type IngredientRow,
} from "./recipe-form/IngredientsCard";
import MethodCard, { newStepRow, type StepRow } from "./recipe-form/MethodCard";
import TagInput from "./recipe-form/TagInput";
import { ApiError } from "@/lib/api/client";
import { getIngredients } from "@/lib/api/ingredients";
import { createRecipe, updateRecipe } from "@/lib/api/recipes";
import { getTags } from "@/lib/api/tags";
import type { IngredientOption, RecipeDetailDTO } from "@/lib/api/types";
import { CUISINES } from "@/lib/cuisines";
import { parseQuantity } from "@/lib/ingredientText";
import { formatMinutes, plural } from "@/lib/recipe";

/** What the form can open with: a saved recipe to edit, or an unsaved import draft. */
export type RecipeFormInitial = Pick<
  RecipeDetailDTO,
  "title" | "ingredients" | "steps" | "tags"
> &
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

interface CreateRecipeFormProps {
  mode?: "create" | "edit";
  recipeId?: string;
  initial?: RecipeFormInitial;
}

const card =
  "card flex flex-col gap-5 p-7 max-sm:gap-4 max-sm:rounded-2xl max-sm:p-5";
const DESCRIPTION_MAX = 280;

const minutes = (value: string) =>
  value === "" ? undefined : Math.max(0, Math.round(Number(value)));

/** The recipe form from the design handoff (§3.4): cards on the left, a save checklist on the right. */
export default function CreateRecipeForm({
  mode = "create",
  recipeId,
  initial,
}: CreateRecipeFormProps) {
  const router = useRouter();
  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [cuisine, setCuisine] = useState(initial?.cuisine ?? "");
  const [tags, setTags] = useState(initial?.tags ?? []);
  const [prep, setPrep] = useState(initial?.prepTimeMinutes?.toString() ?? "");
  const [cook, setCook] = useState(initial?.cookTimeMinutes?.toString() ?? "");
  const [serves, setServes] = useState(initial?.servings ?? 4);
  const [ingredients, setIngredients] = useState<IngredientRow[]>(() =>
    initial?.ingredients.length
      ? initial.ingredients.map((i) =>
          newIngredientRow({ ...i, qty: i.quantity?.toString() ?? "" }),
        )
      : [newIngredientRow()],
  );
  const [steps, setSteps] = useState<StepRow[]>(() =>
    initial?.steps.length
      ? initial.steps.map((s) => ({ ...s, key: crypto.randomUUID() }))
      : [newStepRow()],
  );
  const [published, setPublished] = useState(initial?.published ?? false);

  const [tagOptions, setTagOptions] = useState<string[]>([]);
  const [ingredientOptions, setIngredientOptions] = useState<
    IngredientOption[]
  >([]);
  const [dirty, setDirty] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string>();
  const [problems, setProblems] = useState<Record<string, string>>({});

  // Suggestions only: free text still saves if either fetch fails, since the API turns an unknown
  // name into a new ingredient or tag.
  useEffect(() => {
    getTags()
      .then((list) => setTagOptions(list.map((t) => t.name)))
      .catch(() => setTagOptions([]));
    getIngredients()
      .then(setIngredientOptions)
      .catch(() => setIngredientOptions([]));
  }, []);

  // Warn before leaving with unsaved changes.
  useEffect(() => {
    if (!dirty || submitting) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, submitting]);

  /** Wraps a setter so any edit marks the form as changed. */
  const edit =
    <T,>(set: (value: T) => void) =>
    (value: T) => {
      setDirty(true);
      set(value);
    };

  const named = ingredients.filter((r) => r.name.trim());
  const counted = named.filter(
    (r) => parseQuantity(r.qty) !== undefined,
  ).length;
  const written = steps.filter((s) => s.instruction.trim()).length;
  const total = (minutes(prep) ?? 0) + (minutes(cook) ?? 0);

  const missing = [
    !title.trim() && "a name",
    !named.length && "an ingredient",
    !written && "a step",
  ].filter(Boolean);
  const checks = [
    {
      done: Boolean(title.trim()),
      text: title.trim() ? "Has a name" : "Give it a name",
    },
    {
      done: named.length > 0,
      text: named.length
        ? plural(named.length, "ingredient")
        : "Add at least one ingredient",
    },
    {
      done: written > 0,
      text: written ? plural(written, "step") : "Add at least one step",
    },
  ];
  const nutrition = !named.length
    ? "Add ingredients with amounts and we'll estimate calories and macros per serving."
    : `${counted} of ${named.length} ingredients counted. ${
        counted < named.length
          ? "Add amounts to the rest and we'll estimate calories and macros per serving."
          : "We'll work out calories and macros per serving when you save."
      }`;
  const cancelHref = mode === "edit" && recipeId ? `/recipe/${recipeId}` : "/";

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(undefined);

    const found: Record<string, string> = {};
    if (!title.trim()) found.title = "Give the recipe a name.";
    if (!named.length) found.ingredients = "Add at least one ingredient.";
    if (!written) found.steps = "Add at least one step with some text.";
    setProblems(found);
    const first = (["title", "ingredients", "steps"] as const).find(
      (k) => found[k],
    );
    if (first) {
      const target = { title: "title", ingredients: "s-ing", steps: "s-steps" }[
        first
      ];
      const el = document.getElementById(target);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      if (first === "title") el?.focus();
      return;
    }

    setSubmitting(true);
    const payload = {
      title: title.trim(),
      description: description.trim() || undefined,
      prepTimeMinutes: minutes(prep),
      cookTimeMinutes: minutes(cook),
      servings: serves,
      cuisine: cuisine || undefined,
      ingredients: named.map((r) => ({
        name: r.name.trim(),
        unit: r.unit,
        notes: r.notes,
        quantity: parseQuantity(r.qty),
        rawText: r.rawText,
      })),
      steps: steps
        .filter((s) => s.instruction.trim())
        .map((s, i) => ({
          instruction: s.instruction,
          timerMinutes: s.timerMinutes || undefined,
          stepNumber: i + 1,
        })),
      tags,
      published,
      // Carried through untouched so an edit or import keeps it; the form has no photo field yet.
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
      setError(
        err instanceof ApiError
          ? err.message
          : "Something went wrong. Please try again.",
      );
      if (err instanceof ApiError && err.errors) setProblems(err.errors);
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={submit}
      noValidate
      className="flex flex-wrap items-start gap-7"
    >
      <div className="flex min-w-0 flex-[999_1_620px] flex-col gap-5">
        {error && (
          <p
            className="card border-destructive/40 p-4 text-sm text-destructive"
            role="alert"
          >
            {error}
          </p>
        )}

        <section className={card} aria-labelledby="s-basics">
          <h2 id="s-basics" className="text-[26px]">
            The basics
          </h2>
          <label className="flex flex-col gap-2">
            <span className="text-sm font-semibold">Recipe name</span>
            <input
              id="title"
              className="tableField min-h-[58px] font-heading text-[26px]"
              value={title}
              onChange={(e) => edit(setTitle)(e.target.value)}
              placeholder="e.g. Grandma's Sunday sauce"
              aria-invalid={Boolean(problems.title)}
              aria-describedby={problems.title ? "title-error" : undefined}
            />
            {problems.title && (
              <span id="title-error" className="text-sm text-destructive">
                {problems.title}
              </span>
            )}
          </label>
          <label className="flex flex-col gap-2">
            <span className="flex justify-between">
              <span className="text-sm font-semibold">Description</span>
              <span className="text-[13px] text-muted-foreground tabular-nums">
                {description.length} / {DESCRIPTION_MAX}
              </span>
            </span>
            <textarea
              className="tableField resize-y"
              rows={3}
              maxLength={Math.max(
                DESCRIPTION_MAX,
                initial?.description?.length ?? 0,
              )}
              value={description}
              onChange={(e) => edit(setDescription)(e.target.value)}
              placeholder="What makes this dish worth cooking?"
            />
          </label>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-4">
            <label className="flex flex-col gap-2">
              <span className="text-sm font-semibold">Cuisine</span>
              <select
                className="tableField pr-2"
                value={cuisine}
                onChange={(e) => edit(setCuisine)(e.target.value)}
              >
                <option value="">Choose a cuisine</option>
                {/* An import may bring a cuisine the list doesn't have; keep it selectable. */}
                {[
                  ...CUISINES,
                  ...(cuisine && !CUISINES.includes(cuisine) ? [cuisine] : []),
                ].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <div className="flex min-w-0 flex-col gap-2">
              <label htmlFor="tag-input" className="text-sm font-semibold">
                Tags
              </label>
              <TagInput
                id="tag-input"
                value={tags}
                onChange={edit(setTags)}
                suggestions={tagOptions}
              />
            </div>
          </div>
        </section>

        <section className={card} aria-labelledby="s-time">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 id="s-time" className="text-[26px]">
              Time &amp; servings
            </h2>
            {total > 0 && (
              <span className="text-[15px] text-soft">
                Total{" "}
                <b className="font-semibold text-foreground">
                  {formatMinutes(total)}
                </b>
              </span>
            )}
          </div>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-4">
            {(
              [
                ["Prep", prep, setPrep],
                ["Cooking", cook, setCook],
              ] as const
            ).map(([label, value, set]) => (
              <label key={label} className="flex flex-col gap-2">
                <span className="text-sm font-semibold">{label}</span>
                <span className="unitField">
                  <input
                    type="number"
                    inputMode="numeric"
                    min={0}
                    value={value}
                    onChange={(e) => edit(set)(e.target.value)}
                  />
                  <span className="text-[15px] text-muted-foreground">min</span>
                </span>
              </label>
            ))}
            <div className="flex flex-col gap-2">
              <span id="serves-label" className="text-sm font-semibold">
                Serves
              </span>
              <div
                role="group"
                aria-labelledby="serves-label"
                className="flex h-12 items-center overflow-hidden rounded-full border border-border bg-field"
              >
                <button
                  type="button"
                  aria-label="Fewer servings"
                  className="flex h-full w-12 items-center justify-center hover:bg-line"
                  onClick={() => edit(setServes)(Math.max(1, serves - 1))}
                >
                  <LuMinus aria-hidden="true" className="size-[18px]" />
                </button>
                <output
                  aria-live="polite"
                  className="flex-1 text-center text-[17px] font-semibold tabular-nums"
                >
                  {serves}
                </output>
                <button
                  type="button"
                  aria-label="More servings"
                  className="flex h-full w-12 items-center justify-center hover:bg-line"
                  onClick={() => edit(setServes)(Math.min(50, serves + 1))}
                >
                  <LuPlus aria-hidden="true" className="size-[18px]" />
                </button>
              </div>
            </div>
          </div>
        </section>

        <IngredientsCard
          rows={ingredients}
          onChange={edit(setIngredients)}
          options={ingredientOptions}
          error={problems.ingredients}
        />
        <MethodCard
          steps={steps}
          onChange={edit(setSteps)}
          error={problems.steps}
        />

        <section className={card} aria-labelledby="s-vis">
          <h2 id="s-vis" className="text-[26px]">
            Who can see it
          </h2>
          <div className="segmented bg-background">
            {(
              [
                [false, "Only me"],
                [true, "Shared cookbook"],
              ] as const
            ).map(([shared, label]) => (
              <label key={label}>
                <input
                  type="radio"
                  className="sr-only"
                  name="visibility"
                  checked={published === shared}
                  onChange={() => edit(setPublished)(shared)}
                />
                {label}
              </label>
            ))}
          </div>
          <p className="help">
            {published
              ? "Anyone signed in to Culinary Code can find and cook this recipe."
              : "Only you can see this recipe. You can share it later."}
          </p>
        </section>

        <div className="sticky bottom-0 z-10 flex flex-wrap items-center justify-between gap-4 border-t border-line bg-background py-4 max-sm:-mx-5 max-sm:px-5 max-sm:pt-3 max-sm:pb-[calc(12px+env(safe-area-inset-bottom))]">
          <span className="help max-sm:hidden">
            {missing.length
              ? `Add ${missing.join(", ")} to save`
              : "Ready to save"}
          </span>
          <div className="flex flex-auto justify-end gap-2.5">
            <Link
              href={cancelHref}
              className="ghostButton min-h-12"
              onClick={(e) => {
                if (
                  dirty &&
                  !window.confirm(
                    "Leave without saving? Your changes will be lost.",
                  )
                )
                  e.preventDefault();
              }}
            >
              Cancel
            </Link>
            <button
              type="submit"
              className="primaryButton max-sm:flex-1"
              disabled={submitting}
            >
              {submitting
                ? "Saving..."
                : mode === "edit"
                  ? "Save changes"
                  : "Save recipe"}
            </button>
          </div>
        </div>
      </div>

      <aside
        className="flex min-w-0 flex-[1_1_280px] flex-col gap-4 max-sm:pb-10"
        aria-labelledby="ready-h"
      >
        <div className="card flex flex-col gap-3.5 p-6">
          <h2 id="ready-h" className="text-[22px]">
            Before you save
          </h2>
          <ul className="flex flex-col gap-3.5">
            {checks.map((c) => (
              <li
                key={c.text}
                className={`flex items-start gap-2.5 text-[15px] ${c.done ? "" : "text-soft"}`}
              >
                {c.done ? (
                  <span className="mt-[-1px] flex size-[22px] flex-none items-center justify-center rounded-full bg-ok text-surface">
                    <LuCheck
                      aria-hidden="true"
                      className="size-[13px]"
                      strokeWidth={3}
                    />
                  </span>
                ) : (
                  <span
                    aria-hidden="true"
                    className="mt-[-1px] size-[22px] flex-none rounded-full border-[1.5px] border-border"
                  />
                )}
                <span>
                  {c.text}
                  <span className="sr-only">
                    {c.done ? " (done)" : " (to do)"}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="card flex flex-col gap-2.5 p-6">
          <h2 className="text-[22px]">Nutrition estimate</h2>
          <p className="help">{nutrition}</p>
        </div>
      </aside>
    </form>
  );
}
