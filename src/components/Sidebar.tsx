import Link from "next/link";
import { CUISINES } from "@/lib/cuisines";
import { getTags } from "@/lib/api/tags";

interface SidebarProps {
  q?: string;
  activeCuisine?: string;
  activeTag?: string;
}

export default async function Sidebar({
  q,
  activeCuisine,
  activeTag,
}: SidebarProps) {
  const tags = await getTags().catch(() => []);

  // Defined here so every filter link keeps the current title search.
  const buildHref = (cuisine?: string, tag?: string) => {
    const query = new URLSearchParams();
    if (q) query.set("q", q);
    if (cuisine) query.set("cuisine", cuisine);
    if (tag) query.set("tag", tag);
    const qs = query.toString();
    return qs ? `/search?${qs}` : "/search";
  };

  return (
    <aside className="card p-5 sm:p-6" aria-label="Recipe filters">
      <fieldset className="mb-6">
        <legend className="font-heading text-lg mb-3">Cuisines</legend>
        <div className="flex max-h-64 flex-col gap-2 overflow-y-auto pr-1">
          <Link
            href={buildHref(undefined, activeTag)}
            className={`text-sm ${
              !activeCuisine
                ? "font-medium text-primary"
                : "text-surface-foreground"
            }`}
          >
            All cuisines
          </Link>
          {CUISINES.map((cuisine) => (
            <Link
              key={cuisine}
              href={buildHref(
                activeCuisine === cuisine ? undefined : cuisine,
                activeTag,
              )}
              className={`text-sm ${
                activeCuisine === cuisine
                  ? "font-medium text-primary"
                  : "text-surface-foreground"
              }`}
            >
              {cuisine}
            </Link>
          ))}
        </div>
      </fieldset>

      {tags.length > 0 && (
        <fieldset>
          <legend className="font-heading text-lg mb-3">Tags</legend>
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <Link
                key={tag.id}
                href={buildHref(
                  activeCuisine,
                  activeTag === tag.name ? undefined : tag.name,
                )}
                className={`chip ${
                  activeTag === tag.name ? "border-primary bg-primary/20" : ""
                }`}
              >
                {tag.name}
              </Link>
            ))}
          </div>
        </fieldset>
      )}
    </aside>
  );
}
