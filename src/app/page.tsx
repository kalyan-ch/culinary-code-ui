import Link from "next/link";
import { LuArrowRight, LuLink, LuPlus, LuSearch } from "react-icons/lu";
import LinkedAccountNotice from "@/components/LinkedAccountNotice";
import RecipeCard from "@/components/RecipeCard";
import TabBar from "@/components/TabBar";
import { getCurrentUser } from "@/lib/api/auth";
import { listRecipes } from "@/lib/api/recipes";

const sectionTitle = "font-heading text-[30px] font-medium";

/** Home B, the search-first cookbook (design handoff §3.1). Collections are left out until they exist. */
export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ linked?: string }>;
}) {
  const { linked } = await searchParams;
  const user = await getCurrentUser().catch(() => null);
  // Signed in: their own recipes, newest first. Signed out: the newest published ones.
  const recent = await listRecipes({
    mine: Boolean(user),
    size: 50,
    sort: "createdAt,desc",
  })
    .then((page) => page.content)
    .catch(() => []);

  // Quick filters are the tags used most across those recipes.
  const tagCounts = new Map<string, number>();
  recent
    .flatMap((r) => r.tags)
    .forEach((tag) => tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1));
  const quickTags = [...tagCounts]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([tag]) => tag);

  return (
    <>
      {linked === "google" && <LinkedAccountNotice />}
      <div className="pageWrap flex flex-col gap-14 pt-14 pb-[72px] max-sm:gap-11 max-sm:pt-8 max-sm:pb-24">
        <section
          aria-labelledby="hero"
          className="flex max-w-[820px] flex-col gap-6 max-sm:gap-4"
        >
          <h1
            id="hero"
            className="font-heading text-6xl leading-[1.05] font-medium tracking-[-0.015em] max-sm:text-[38px]"
          >
            What are we cooking tonight?
          </h1>
          <form
            action="/search"
            role="search"
            className="flex h-16 items-center gap-2 rounded-full border border-border bg-surface py-0 pr-2 pl-[22px] shadow-[0_1px_2px_var(--shadow)] focus-within:border-primary"
          >
            <LuSearch
              aria-hidden="true"
              className="size-[22px] flex-none text-muted-foreground"
              strokeWidth={2}
            />
            <input
              type="search"
              name="q"
              aria-label={user ? "Search your recipes" : "Search recipes"}
              placeholder="Search by dish, ingredient or tag"
              className="h-full min-w-0 flex-1 bg-transparent text-[17px] outline-none focus-visible:outline-none"
            />
            <button
              type="submit"
              className="primaryButton min-h-11 px-[18px] text-[15px] max-sm:px-3.5"
              aria-label="Search"
            >
              <span className="max-sm:hidden">Search</span>
              <LuArrowRight
                aria-hidden="true"
                className="size-[18px] sm:hidden"
              />
            </button>
          </form>
          {quickTags.length > 0 && (
            <div className="flex flex-wrap gap-2.5 max-sm:-mx-5 max-sm:flex-nowrap max-sm:overflow-x-auto max-sm:px-5 max-sm:pb-1">
              {quickTags.map((tag) => (
                <Link
                  key={tag}
                  href={`/search?tag=${encodeURIComponent(tag)}`}
                  className="inline-flex min-h-11 items-center rounded-full border border-border bg-surface px-[18px] text-[15px] font-medium whitespace-nowrap text-ink2 hover:border-primary hover:text-foreground"
                >
                  {tag}
                </Link>
              ))}
            </div>
          )}
        </section>

        <section aria-labelledby="recent" className="flex flex-col gap-5">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="recent" className={sectionTitle}>
              {user ? "Recently added" : "Recently shared"}
            </h2>
            {recent.length > 0 && (
              <Link
                href="/search"
                className="link text-[15px] no-underline hover:underline"
              >
                See all
              </Link>
            )}
          </div>
          {recent.length > 0 ? (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-x-5 gap-y-7 max-sm:grid-cols-2 max-sm:gap-x-3 max-sm:gap-y-6">
              {recent.slice(0, 6).map((recipe) => (
                <RecipeCard key={recipe.id} recipe={recipe} />
              ))}
            </div>
          ) : (
            <div className="card flex flex-col items-start gap-4 p-7">
              <p className="font-heading text-[26px]">Your cookbook is empty</p>
              <p className="help">
                Add a recipe you love, or bring one in from a website.
              </p>
              <div className="flex flex-wrap gap-2.5">
                <Link
                  href="/recipe/create"
                  className="primaryButton min-h-11 px-[18px] text-[15px]"
                >
                  <LuPlus aria-hidden="true" className="size-[18px]" /> Add
                  recipe
                </Link>
                <Link href="/recipe/import" className="ghostButton">
                  <LuLink aria-hidden="true" className="size-[18px]" /> Import
                  from a link
                </Link>
              </div>
            </div>
          )}
        </section>

        <section
          aria-labelledby="import"
          className="flex flex-wrap items-center gap-6 rounded-[20px] bg-band p-8 max-sm:p-6"
        >
          <div className="flex flex-[1_1_280px] flex-col gap-1.5">
            <h2 id="import" className={`${sectionTitle} text-[28px]`}>
              Found a recipe online?
            </h2>
            <p className="text-[15px] leading-normal text-soft">
              Paste the link and we&apos;ll bring the ingredients and steps into
              your cookbook.
            </p>
          </div>
          <form
            action="/recipe/import"
            className="flex flex-[1_1_340px] flex-wrap gap-2.5"
          >
            <input
              type="url"
              name="url"
              required
              aria-label="Recipe web address"
              placeholder="https://"
              className="h-12 min-w-0 flex-[1_1_200px] rounded-full border border-band-line bg-surface px-[18px] outline-none focus:border-primary"
            />
            <button
              type="submit"
              className="primaryButton min-h-12 px-[18px] text-[15px]"
            >
              Import
            </button>
          </form>
        </section>
      </div>
      <TabBar />
    </>
  );
}
