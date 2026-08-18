import Link from "next/link";
import { CUISINES } from "@/lib/cuisines";

interface SidebarProps {
  activeCuisine?: string;
}

export default function Sidebar({ activeCuisine }: SidebarProps) {
  return (
    <aside className="card p-5 sm:p-6" aria-label="Recipe filters">
      <fieldset>
        <legend className="font-heading text-lg mb-3">Cuisines</legend>
        <div className="flex flex-col gap-2">
          <Link
            href="/search"
            className={`text-sm ${
              !activeCuisine ? "font-medium text-primary" : "text-surface-foreground"
            }`}
          >
            All cuisines
          </Link>
          {CUISINES.map((cuisine) => (
            <Link
              key={cuisine}
              href={
                activeCuisine === cuisine
                  ? "/search"
                  : `/search?cuisine=${encodeURIComponent(cuisine)}`
              }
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
    </aside>
  );
}
