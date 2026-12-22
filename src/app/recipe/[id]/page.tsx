import Link from "next/link";
import { notFound } from "next/navigation";
import { FaPen } from "react-icons/fa";
import DeleteRecipeButton from "@/components/DeleteRecipeButton";
import NutritionPanel from "@/components/NutritionPanel";
import { ApiError } from "@/lib/api/client";
import { getRecipe } from "@/lib/api/recipes";
import { formatMinutes, formatQuantity, splitDurations } from "@/lib/recipe";

// Layout from the "Recipe page" design: large type for reading while cooking, ingredients and
// steps side by side on wide screens, stacked on phones.
const H2 = "mb-5 font-heading text-[30px] leading-tight";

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

  const facts = [
    ["Prep", recipe.prepTimeMinutes ? formatMinutes(recipe.prepTimeMinutes) : null],
    ["Cook", recipe.cookTimeMinutes ? formatMinutes(recipe.cookTimeMinutes) : null],
    ["Serves", recipe.servings != null ? String(recipe.servings) : null],
  ].filter((fact): fact is [string, string] => fact[1] != null);
  const chips = [
    ...(recipe.cuisine ? [{ label: recipe.cuisine, href: null }] : []),
    ...recipe.tags.map((tag) => ({
      label: tag,
      href: `/search?tag=${encodeURIComponent(tag)}`,
    })),
  ];
  const chipClass = "rounded-lg bg-band px-3.5 py-1 font-semibold text-tag";

  return (
    <div className="container mx-auto max-w-6xl px-5 py-6 text-[19px] leading-normal sm:px-8 sm:py-12 lg:py-16">
      <article className="flex flex-col gap-14">
        <header className="flex flex-col gap-7">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="flex max-w-[820px] min-w-0 flex-[1_1_320px] flex-col gap-3.5">
              <h1 className="font-heading text-[clamp(36px,4.6vw,58px)] leading-[1.12] text-balance break-words">
                {recipe.title}
              </h1>
              {recipe.description && (
                <p className="text-[21px] text-muted-foreground">{recipe.description}</p>
              )}
            </div>
            {recipe.owned && (
              <div className="flex gap-2.5">
                <Link
                  href={`/recipe/${recipe.id}/edit`}
                  className="flex min-h-12 items-center gap-2 rounded-[10px] border border-border px-[18px] text-[17px] font-semibold text-foreground transition-colors hover:bg-band"
                >
                  <FaPen aria-hidden="true" className="size-4" />
                  Edit
                </Link>
                <DeleteRecipeButton recipeId={recipe.id} />
              </div>
            )}
          </div>

          {facts.length > 0 && (
            <dl className="flex flex-wrap gap-x-14 gap-y-5 border-y border-line py-[22px]">
              {facts.map(([label, value]) => (
                <div key={label} className="flex flex-col">
                  <dt className="text-[17px] text-muted-foreground">{label}</dt>
                  <dd className="text-[26px] leading-[1.3] font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
          )}

          {(chips.length > 0 || recipe.sourceUrl) && (
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3 text-[17px]">
              {chips.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {chips.map(({ label, href }) =>
                    href ? (
                      <Link key={href} href={href} className={`${chipClass} hover:underline`}>
                        {label}
                      </Link>
                    ) : (
                      <span key={label} className={chipClass}>
                        {label}
                      </span>
                    ),
                  )}
                </div>
              )}
              {recipe.sourceUrl && (
                <span className="text-muted-foreground">
                  Source:{" "}
                  <a
                    href={recipe.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="text-link underline underline-offset-4 hover:text-link-hover"
                  >
                    {recipe.sourceName ?? recipe.sourceUrl}
                  </a>
                </span>
              )}
            </div>
          )}
        </header>

        {(recipe.ingredients.length > 0 || recipe.steps.length > 0) && (
          <div className="flex flex-wrap items-start gap-10">
            {recipe.ingredients.length > 0 && (
              <section className="min-w-[min(240px,100%)] flex-[1_1_260px] rounded-[14px] bg-surface px-6 pt-[26px] pb-4">
                <h2 className={H2}>Ingredients</h2>
                <ul className="columns-[220px] gap-6">
                  {recipe.ingredients.map((ingredient, i) => (
                    <li
                      key={ingredient.id ?? i}
                      className="flex break-inside-avoid gap-3 pb-3 leading-[1.35]"
                    >
                      <span className="flex-[0_0_72px] font-bold whitespace-nowrap text-link">
                        {formatQuantity(ingredient.quantity, ingredient.unit)}
                      </span>
                      <span className="min-w-0">
                        {ingredient.name}
                        {ingredient.notes && (
                          <span className="block text-[17px] text-muted-foreground">
                            {ingredient.notes}
                          </span>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {recipe.steps.length > 0 && (
              <section className="min-w-[min(300px,100%)] flex-[1.7_1_360px] pt-[26px]">
                <h2 className={H2}>Steps</h2>
                <ol className="flex flex-col gap-5 text-[21px]">
                  {recipe.steps.map((step, i) => {
                    const parts = splitDurations(step.instruction);
                    return (
                      <li key={step.stepNumber ?? i} className="flex gap-4">
                        <span className="flex-[0_0_32px] font-bold text-link">
                          {step.stepNumber ?? i + 1}
                        </span>
                        <span>
                          {parts.map((part, j) =>
                            part.duration ? (
                              <strong key={j} className="font-bold">
                                {part.text}
                              </strong>
                            ) : (
                              part.text
                            ),
                          )}
                          {/* A timer the text doesn't already mention. */}
                          {step.timerMinutes != null && !parts.some((p) => p.duration) && (
                            <strong className="font-bold"> ({formatMinutes(step.timerMinutes)})</strong>
                          )}
                        </span>
                      </li>
                    );
                  })}
                </ol>
              </section>
            )}
          </div>
        )}

        {recipe.nutrition && <NutritionPanel nutrition={recipe.nutrition} />}
      </article>
    </div>
  );
}
