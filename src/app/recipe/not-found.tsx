import Link from "next/link";
import { TbToolsKitchen2 } from "react-icons/tb";

export default function RecipeNotFound() {
  return (
    <div className="container mx-auto max-w-2xl px-4 py-10 sm:py-14">
      <div className="card flex flex-col items-center gap-3 p-10 text-center">
        <TbToolsKitchen2 aria-hidden="true" className="text-4xl text-primary" />
        <h1 className="font-heading text-2xl">Sorry chef, not found</h1>
        <p className="max-w-sm text-sm text-muted-foreground">
          We couldn&apos;t find the recipe you were looking for.
        </p>
        <Link href="/search" className="secondaryButton mt-2">
          Back to recipes
        </Link>
      </div>
    </div>
  );
}
