import Link from "next/link";
import { redirect } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { ApiError } from "@/lib/api/client";
import { listRecipes } from "@/lib/api/recipes";

interface SearchPageProps {
  searchParams: Promise<{ cuisine?: string; tag?: string; page?: string }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { cuisine, tag, page } = await searchParams;
  const pageNumber = page ? Number(page) : 0;

  let result;
  try {
    result = await listRecipes({ cuisine, tag, page: pageNumber, size: 12 });
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      redirect("/login");
    }
    throw err;
  }

  const pageLink = (targetPage: number) => {
    const query = new URLSearchParams();
    if (cuisine) query.set("cuisine", cuisine);
    if (tag) query.set("tag", tag);
    query.set("page", String(targetPage));
    return `/search?${query.toString()}`;
  };

  return (
    <div className="container mx-auto px-4 py-10 sm:py-14">
      <h1 className="font-heading text-4xl mb-6">Find a Recipe</h1>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-[220px_1fr]">
        <Sidebar activeCuisine={cuisine} activeTag={tag} />

        <div>
          {result.content.length === 0 ? (
            <div
              className="card flex flex-col items-center justify-center gap-2 p-10 text-center"
              role="status"
            >
              <p className="font-heading text-xl">No recipes yet</p>
              <p className="max-w-sm text-sm text-muted-foreground">
                Recipes you create will show up here. Try creating your first one.
              </p>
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
                      {recipe.cuisine && <span className="chip w-fit">{recipe.cuisine}</span>}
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
                      pageNumber + 1 >= result.totalPages ? "pointer-events-none opacity-50" : ""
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
