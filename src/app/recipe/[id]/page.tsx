import Link from "next/link";
import { notFound } from "next/navigation";
import { FaClock, FaPen, FaUsers } from "react-icons/fa";
import DeleteRecipeButton from "@/components/DeleteRecipeButton";
import NutritionPanel from "@/components/NutritionPanel";
import { ApiError } from "@/lib/api/client";
import { getRecipe } from "@/lib/api/recipes";

export default async function ViewRecipe({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let recipe;
  try {
    recipe = await getRecipe(id);
  } catch (err) {
    // Anything the viewer may not see comes back as 404, signed in or not; a malformed id
    // (not a UUID) is a 400 and can't name a recipe either.
    if (err instanceof ApiError && (err.status === 404 || err.status === 400)) {
      notFound();
    }
    throw err;
  }

  return (
    <div className="container mx-auto max-w-3xl px-4 py-10 sm:py-14">
      <div className="mb-6 flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <h1 className="font-heading text-3xl break-words sm:text-4xl">
            {recipe.title}
          </h1>
          {recipe.description && (
            <p className="mt-2 text-muted-foreground">{recipe.description}</p>
          )}
        </div>
        {recipe.owned && (
          <div className="flex shrink-0 gap-1">
            <Link
              href={`/recipe/${recipe.id}/edit`}
              className="ghostButton border-0 p-2"
              aria-label="Edit recipe"
              title="Edit recipe"
            >
              <FaPen aria-hidden="true" />
            </Link>
            <DeleteRecipeButton recipeId={recipe.id} />
          </div>
        )}
      </div>

      <div className="mb-6 flex flex-wrap gap-4 text-sm text-muted-foreground">
        {recipe.cuisine && <span className="chip">{recipe.cuisine}</span>}
        {recipe.servings != null && (
          <span className="flex items-center gap-1.5">
            <FaUsers aria-hidden="true" />
            {recipe.servings} servings
          </span>
        )}
        {(recipe.prepTimeMinutes != null || recipe.cookTimeMinutes != null) && (
          <span className="flex items-center gap-1.5">
            <FaClock aria-hidden="true" />
            {[
              recipe.prepTimeMinutes != null &&
                `${recipe.prepTimeMinutes} min prep`,
              recipe.cookTimeMinutes != null &&
                `${recipe.cookTimeMinutes} min cook`,
            ]
              .filter(Boolean)
              .join(" · ")}
          </span>
        )}
        {recipe.sourceUrl && (
          <a
            href={recipe.sourceUrl}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="underline"
          >
            Source: {recipe.sourceName ?? recipe.sourceUrl}
          </a>
        )}
      </div>

      {recipe.tags.length > 0 && (
        <div className="mb-6 flex flex-wrap gap-2">
          {recipe.tags.map((tag) => (
            <Link
              key={tag}
              href={`/search?tag=${encodeURIComponent(tag)}`}
              className="chip"
            >
              {tag}
            </Link>
          ))}
        </div>
      )}

      {recipe.ingredients.length > 0 && (
        <div className="card mb-6 p-5 sm:p-6">
          <h2 className="font-heading text-xl mb-4">Ingredients</h2>
          <ul className="flex flex-col gap-2">
            {recipe.ingredients.map((ingredient) => (
              <li key={ingredient.id} className="text-sm">
                <span className="font-medium">
                  {ingredient.quantity ?? ""} {ingredient.unit ?? ""}
                </span>{" "}
                {ingredient.name}
                {ingredient.notes && (
                  <span className="text-muted-foreground">
                    {" "}
                    — {ingredient.notes}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {recipe.nutrition && <NutritionPanel nutrition={recipe.nutrition} />}

      {recipe.steps.length > 0 && (
        <div className="card mb-6 p-5 sm:p-6">
          <h2 className="font-heading text-xl mb-4">Steps</h2>
          <ol className="flex flex-col gap-3">
            {recipe.steps.map((step) => (
              <li key={step.stepNumber} className="flex gap-3 text-sm">
                <span className="font-heading text-primary">
                  {step.stepNumber}.
                </span>
                <span>
                  {step.instruction}
                  {step.timerMinutes != null && (
                    <span className="text-muted-foreground">
                      {" "}
                      ({step.timerMinutes} min)
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
