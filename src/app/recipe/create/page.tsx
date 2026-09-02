import CreateRecipeForm from "@/components/CreateRecipeForm";
import { requireUser } from "@/lib/requireUser";

export default async function CreateRecipePage() {
  await requireUser();

  return (
    <div className="container mx-auto max-w-5xl px-4 py-10 sm:py-14">
      <h1 className="font-heading text-4xl">Create a Recipe</h1>
      <p className="mt-2 mb-10 text-muted-foreground">
        Write it down once, cook it forever.
      </p>
      <CreateRecipeForm />
    </div>
  );
}
