import ImportRecipe from "@/components/ImportRecipe";
import { requireUser } from "@/lib/requireUser";

export default async function ImportRecipePage({
  searchParams,
}: {
  searchParams: Promise<{ url?: string }>;
}) {
  await requireUser();
  const { url } = await searchParams;

  return (
    <div className="pageWrap flex flex-col gap-8 pt-11 max-sm:gap-6 max-sm:pt-6">
      <div className="flex flex-col gap-1.5">
        <h1 className="font-heading text-5xl font-medium tracking-[-0.015em] max-sm:text-[34px]">
          Import a recipe
        </h1>
        <p className="text-muted-foreground">
          Paste a link from a recipe site. You can check everything before
          it&apos;s saved.
        </p>
      </div>
      <ImportRecipe initialUrl={url} />
    </div>
  );
}
