import Link from "next/link";
import { LuImage } from "react-icons/lu";
import type { RecipeDTO } from "@/lib/api/types";
import { formatMinutes } from "@/lib/recipe";

/** Home's "Recently added" card: 4:3 image, category label, title, "time · Serves N". */
export default function RecipeCard({ recipe }: { recipe: RecipeDTO }) {
  const time = formatMinutes(
    (recipe.prepTimeMinutes ?? 0) + (recipe.cookTimeMinutes ?? 0),
  );
  const meta = [time, recipe.servings && `Serves ${recipe.servings}`]
    .filter(Boolean)
    .join(" · ");
  const label = recipe.cuisine ?? recipe.tags[0];

  return (
    <Link
      href={`/recipe/${recipe.id}`}
      className="group flex flex-col gap-2.5 text-foreground"
    >
      <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-[14px] bg-ph text-ph-icon">
        {recipe.imageUrl ? (
          // Imported photos come from any recipe site, so next/image's fixed domain list doesn't fit.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={recipe.imageUrl}
            alt=""
            loading="lazy"
            className="size-full object-cover"
          />
        ) : (
          <LuImage
            aria-hidden="true"
            className="size-[30px]"
            strokeWidth={1.5}
          />
        )}
      </div>
      {label && <span className="eyebrow text-tag">{label}</span>}
      <span className="font-heading text-[22px] leading-tight font-medium group-hover:underline max-sm:text-lg">
        {recipe.title}
      </span>
      {meta && (
        <span className="text-sm text-muted-foreground max-sm:text-[13px]">
          {meta}
        </span>
      )}
    </Link>
  );
}
