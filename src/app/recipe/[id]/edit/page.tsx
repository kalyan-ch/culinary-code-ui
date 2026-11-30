import { notFound, redirect } from "next/navigation";
import CreateRecipeForm from "@/components/CreateRecipeForm";
import { ApiError } from "@/lib/api/client";
import { getRecipe } from "@/lib/api/recipes";
import { requireUser } from "@/lib/requireUser";

export default async function EditRecipePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireUser();
  const { id } = await params;

  let recipe;
  try {
    recipe = await getRecipe(id);
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      redirect("/login");
    }
    if (err instanceof ApiError && (err.status === 404 || err.status === 400)) {
      notFound();
    }
    throw err;
  }

  // Someone else's recipe is readable but not editable — the API would 403 on save.
  if (!recipe.owned) {
    notFound();
  }

  return (
    <div className="pageWrap flex flex-col gap-8 pt-11 max-sm:gap-6 max-sm:pt-6">
      <div className="flex flex-col gap-1.5">
        <h1 className="font-heading text-5xl font-medium tracking-[-0.015em] max-sm:text-[34px]">
          Edit recipe
        </h1>
        <p className="text-muted-foreground">
          Update {recipe.title} and save your changes.
        </p>
      </div>
      <CreateRecipeForm mode="edit" recipeId={recipe.id} initial={recipe} />
    </div>
  );
}
