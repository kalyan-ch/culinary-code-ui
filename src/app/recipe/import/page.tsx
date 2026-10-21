import ImportRecipe from "@/components/ImportRecipe";
import { requireUser } from "@/lib/requireUser";

export default async function ImportRecipePage() {
  await requireUser();

  return (
    <div className="container mx-auto max-w-5xl px-4 py-10 sm:py-14">
      <h1 className="font-heading text-4xl">Import a Recipe</h1>
      <p className="mt-2 mb-10 text-muted-foreground">
        Paste a link from a recipe site. You can check everything before it&apos;s saved.
      </p>
      <ImportRecipe />
    </div>
  );
}
