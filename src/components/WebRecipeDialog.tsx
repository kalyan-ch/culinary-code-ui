"use client";

import { useRef, useState } from "react";
import { LuGlobe } from "react-icons/lu";
import { FormAlert, toFormError } from "./FormErrors";
import { importWebRecipes, searchWebRecipes, type ImportedRecipe, type WebRecipe } from "@/lib/api/recipes";

const MAX = 10;

interface WebRecipeDialogProps {
  /** What to search for first, e.g. "vegetarian dinner"; editable. */
  query: string;
  /** After recipes were added: rebuild the draft to use them. */
  onFill: () => Promise<void>;
  busy: boolean;
}

/**
 * Finds recipe pages on the web for empty slots. Nothing is imported until the person ticks
 * pages and confirms; then they're saved as their own private recipes and the plan refilled.
 */
export default function WebRecipeDialog({ query, onFill, busy }: WebRecipeDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [q, setQ] = useState(query);
  const [results, setResults] = useState<WebRecipe[]>();
  const [picked, setPicked] = useState<string[]>([]);
  const [imported, setImported] = useState<ImportedRecipe[]>();
  const [working, setWorking] = useState(false);
  const [error, setError] = useState<string>();

  const open = () => {
    setQ(query);
    setResults(undefined);
    setPicked([]);
    setImported(undefined);
    setError(undefined);
    dialog.current?.showModal();
  };

  const attempt = async (action: () => Promise<void>) => {
    setWorking(true);
    setError(undefined);
    try {
      await action();
    } catch (err) {
      setError(toFormError(err).message);
    } finally {
      setWorking(false);
    }
  };

  const search = (event: React.FormEvent) => {
    event.preventDefault();
    attempt(async () => {
      setPicked([]);
      setResults(await searchWebRecipes(q));
    });
  };

  const toggle = (url: string) =>
    setPicked((list) => (list.includes(url) ? list.filter((u) => u !== url) : list.length < MAX ? [...list, url] : list));

  const added = imported?.filter((r) => r.recipeId) ?? [];

  return (
    <>
      <button type="button" className="secondaryButton" onClick={open} disabled={busy}>
        <LuGlobe aria-hidden="true" /> Find recipes online
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="web-recipes-title"
        className="card m-auto max-h-[85vh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto p-5 backdrop:bg-black/50 sm:p-6"
      >
        <div className="flex flex-col gap-4">
          <h2 id="web-recipes-title" className="font-heading text-2xl">
            Find recipes online
          </h2>
          <FormAlert message={error} />

          {imported ? (
            // Done: say what was added, then fill the plan with it.
            <>
              <p>
                {added.length === 0
                  ? "None of those pages could be imported."
                  : `Added ${added.length} recipe${added.length === 1 ? "" : "s"} to your cookbook (private).`}
              </p>
              <ul className="flex flex-col gap-1.5 text-[15px]">
                {imported.map((r) => (
                  <li key={r.url} className={r.recipeId ? "" : "text-muted-foreground"}>
                    {r.recipeId ? (r.existing ? `${r.title} (already in your cookbook)` : r.title) : `${r.url}: ${r.error}`}
                  </li>
                ))}
              </ul>
              <div className="flex justify-end gap-2">
                <button type="button" className="ghostButton" onClick={() => dialog.current?.close()}>
                  Close
                </button>
                {added.length > 0 && (
                  <button
                    type="button"
                    className="primaryButton px-5"
                    disabled={working || busy}
                    onClick={() =>
                      attempt(async () => {
                        await onFill();
                        dialog.current?.close();
                      })
                    }
                  >
                    {working ? "Filling..." : "Fill my plan with them"}
                  </button>
                )}
              </div>
            </>
          ) : (
            <>
              <form onSubmit={search} className="flex gap-2">
                <label htmlFor="web-recipes-q" className="sr-only">
                  Search for
                </label>
                <input
                  id="web-recipes-q"
                  className="tableField flex-1"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="e.g. high protein vegetarian dinner"
                />
                <button type="submit" className="secondaryButton" disabled={working || q.trim().length < 2}>
                  {working && !results ? "Finding recipes..." : "Search"}
                </button>
              </form>

              {results && results.length === 0 && (
                <p className="text-muted-foreground">
                  No importable recipes found on those pages. Try naming a dish, like &ldquo;chicken tikka
                  masala&rdquo;.
                </p>
              )}
              {results && results.length > 0 && (
                <>
                  <p className="text-sm text-muted-foreground">
                    Single recipes only: round-up articles are opened and their recipes listed instead. Tick up to{" "}
                    {MAX}; they&apos;re only saved, as your own private recipes, when you confirm below.
                  </p>
                  <ul className="flex flex-col gap-2">
                    {results.map((r) => (
                      <li key={r.url}>
                        <label className="optionCard items-start gap-3">
                          <input
                            type="checkbox"
                            className="mt-1 size-4 accent-primary"
                            checked={picked.includes(r.url)}
                            onChange={() => toggle(r.url)}
                          />
                          <span className="flex min-w-0 flex-col gap-0.5">
                            <span className="font-semibold">{r.title}</span>
                            <span className="text-sm text-muted-foreground">
                              {[r.site, r.totalMinutes ? `${r.totalMinutes} min` : null, `${r.ingredientCount} ingredients`]
                                .filter(Boolean)
                                .join(" · ")}
                            </span>
                            {r.description && <span className="line-clamp-2 text-sm">{r.description}</span>}
                            <a
                              href={r.url}
                              target="_blank"
                              rel="noopener noreferrer nofollow"
                              className="text-sm text-link underline underline-offset-4"
                            >
                              Open page
                            </a>
                          </span>
                        </label>
                      </li>
                    ))}
                  </ul>
                </>
              )}

              <div className="flex justify-end gap-2">
                <button type="button" className="ghostButton" onClick={() => dialog.current?.close()}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="primaryButton px-5"
                  disabled={working || picked.length === 0}
                  onClick={() => attempt(async () => setImported(await importWebRecipes(picked)))}
                >
                  {working && results
                    ? "Adding..."
                    : `Add ${picked.length || ""} recipe${picked.length === 1 ? "" : "s"} to my cookbook`}
                </button>
              </div>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
