import Link from "next/link";
import { LuLink } from "react-icons/lu";
import CreateRecipeForm from "@/components/CreateRecipeForm";
import { requireUser } from "@/lib/requireUser";

export default async function CreateRecipePage() {
  await requireUser();

  return (
    <div className="pageWrap flex flex-col gap-8 pt-11 max-sm:gap-6 max-sm:pt-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <h1 className="font-heading text-5xl font-medium tracking-[-0.015em] max-sm:text-[34px]">
            New recipe
          </h1>
          <p className="text-muted-foreground">
            Write it down once, cook it forever.
          </p>
        </div>
        <Link href="/recipe/import" className="ghostButton">
          <LuLink aria-hidden="true" className="size-[18px]" /> Import from a
          link instead
        </Link>
      </div>
      <CreateRecipeForm />
    </div>
  );
}
