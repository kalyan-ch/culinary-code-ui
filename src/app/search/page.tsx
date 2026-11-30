import Link from "next/link";
import Sidebar from "@/components/Sidebar";
import { listRecipes } from "@/lib/api/recipes";

interface SearchPageProps {
  searchParams: Promise<{
    q?: string;
    cuisine?: string;
    tag?: string;
    page?: string;
  }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q, cuisine, tag, page } = await searchParams;
  const pageNumber = page ? Number(page) : 0;
  const filtered = Boolean(q || cuisine || tag);

  // Open to anonymous visitors: with no session the API returns published recipes only.
  const result = await listRecipes({
    q,
    cuisine,
    tag,
    page: pageNumber,
    size: 12,
  });

  const pageLink = (targetPage: number) => {
    const query = new URLSearchParams();
    if (q) query.set("q", q);
    if (cuisine) query.set("cuisine", cuisine);
    if (tag) query.set("tag", tag);
    query.set("page", String(targetPage));
    return `/search?${query.toString()}`;
  };

  return (
    <div className="container mx-auto px-4 py-10 sm:py-14">
      <h1 className="font-heading text-4xl mb-6">Find a Recipe</h1>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-[220px_1fr]">
        <Sidebar q={q} activeCuisine={cuisine} activeTag={tag} />

        <div>
          {/* A plain GET form: submitting rewrites the URL, so the server render does the
              search with no client JS. Hidden fields keep the sidebar filters; page resets. */}
          <form action="/search" role="search" className="mb-6 flex gap-2">
            <label htmlFor="recipe-search" className="sr-only">
              Search recipes by title
            </label>
            <input
              id="recipe-search"
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Search by title…"
              className="tableField flex-1"
            />
            {cuisine && <input type="hidden" name="cuisine" value={cuisine} />}
            {tag && <input type="hidden" name="tag" value={tag} />}
            <button type="submit" className="primaryButton px-4 py-2.5">
              Search
            </button>
          </form>

          {result.content.length === 0 ? (
            <div
              className="card flex flex-col items-center justify-center gap-2 p-10 text-center"
              role="status"
            >
              <p className="font-heading text-xl">
                {filtered ? "No matching recipes" : "No recipes yet"}
              </p>
              <p className="max-w-sm text-sm text-muted-foreground">
                {filtered
                  ? "Try a different search or clear the filters."
                  : "Recipes you create will show up here. Try creating your first one."}
              </p>
              {!filtered && (
                <div className="mt-2 flex flex-wrap justify-center gap-3">
                  <Link href="/recipe/create" className="secondaryButton">
                    Create a recipe
                  </Link>
                  <Link href="/recipe/import" className="ghostButton">
                    Import from a website
                  </Link>
                </div>
              )}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {result.content.map((recipe) => (
                  <Link
                    key={recipe.id}
                    href={`/recipe/${recipe.id}`}
                    className="card flex flex-col gap-2 p-5 transition-transform hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <h2 className="font-heading text-lg">{recipe.title}</h2>
                    <div className="flex flex-wrap gap-1.5">
                      {recipe.cuisine && (
                        <span className="chip w-fit">{recipe.cuisine}</span>
                      )}
                      {recipe.tags.map((t) => (
                        <span key={t} className="chip w-fit">
                          {t}
                        </span>
                      ))}
                    </div>
                    {recipe.description && (
                      <p className="line-clamp-2 text-sm text-muted-foreground">
                        {recipe.description}
                      </p>
                    )}
                  </Link>
                ))}
              </div>

              {result.totalPages > 1 && (
                <div className="mt-6 flex items-center justify-center gap-3">
                  <Link
                    href={pageLink(Math.max(0, pageNumber - 1))}
                    className={`secondaryButton ${
                      pageNumber === 0 ? "pointer-events-none opacity-50" : ""
                    }`}
                    aria-disabled={pageNumber === 0}
                  >
                    Previous
                  </Link>
                  <span className="text-sm text-muted-foreground">
                    Page {result.number + 1} of {result.totalPages}
                  </span>
                  <Link
                    href={pageLink(pageNumber + 1)}
                    className={`secondaryButton ${
                      pageNumber + 1 >= result.totalPages
                        ? "pointer-events-none opacity-50"
                        : ""
                    }`}
                    aria-disabled={pageNumber + 1 >= result.totalPages}
                  >
                    Next
                  </Link>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
