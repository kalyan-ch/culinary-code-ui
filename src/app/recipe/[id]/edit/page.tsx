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
    <div className="container mx-auto max-w-5xl px-4 py-10 sm:py-14">
      <h1 className="font-heading text-4xl">Edit Recipe</h1>
      <p className="mt-2 mb-10 text-muted-foreground">
        Update {recipe.title} and save your changes.
      </p>
      <CreateRecipeForm mode="edit" recipeId={recipe.id} initial={recipe} />
    </div>
  );
}
