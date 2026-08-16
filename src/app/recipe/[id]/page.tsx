import Link from "next/link";
import { TbToolsKitchen2 } from "react-icons/tb";

export default async function ViewRecipe({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <div className="container mx-auto max-w-2xl px-4 py-10 sm:py-14">
      <div className="card flex flex-col items-center gap-3 p-10 text-center">
        <TbToolsKitchen2 aria-hidden="true" className="text-4xl text-primary" />
        <h1 className="font-heading text-2xl">Recipe coming soon</h1>
        <p className="max-w-sm text-sm text-muted-foreground">
          We don&apos;t have the details for recipe{" "}
          <span className="font-medium text-foreground">{id}</span> wired up
          yet.
        </p>
        <Link href="/search" className="secondaryButton mt-2">
          Back to recipes
        </Link>
      </div>
    </div>
  );
}
