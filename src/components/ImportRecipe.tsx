"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import CreateRecipeForm from "./CreateRecipeForm";
import { ApiError } from "@/lib/api/client";
import { importRecipe } from "@/lib/api/recipes";
import type { RecipeImportDraft } from "@/lib/api/types";
import { CUISINES } from "@/lib/cuisines";

/**
 * Step 1 reads the URL into a draft; step 2 opens the draft in the normal recipe form. Nothing
 * is stored until the user saves the form, because the parse is only a best guess.
 */
/** `initialUrl` comes from Home's "Found a recipe online?" box and starts the import straight away. */
export default function ImportRecipe({
  initialUrl = "",
}: {
  initialUrl?: string;
}) {
  const [url, setUrl] = useState(initialUrl);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [draft, setDraft] = useState<RecipeImportDraft | null>(null);
  // A duplicate import asks first; "Import anyway" clears this and shows the form.
  const [confirmedDuplicate, setConfirmedDuplicate] = useState(false);

  const run = async (link: string) => {
    setLoading(true);
    setError(null);
    try {
      setDraft(await importRecipe(link));
      setConfirmedDuplicate(false);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err
          : new ApiError(0, "Something went wrong. Please try again."),
      );
    } finally {
      setLoading(false);
    }
  };

  const handleImport = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    run(url);
  };

  useEffect(() => {
    if (initialUrl) run(initialUrl);
    // Once, for the link Home handed over.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startOver = () => {
    setDraft(null);
    setError(null);
  };

  if (!draft) {
    return (
      <form onSubmit={handleImport} className="card p-5 sm:p-6">
        <label htmlFor="import-url" className="field-label">
          Recipe link
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            id="import-url"
            type="url"
            required
            maxLength={2048}
            placeholder="https://www.example.com/best-lentil-soup"
            className="tableField flex-1"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            aria-describedby={error ? "import-error" : undefined}
          />
          <button type="submit" className="primaryButton" disabled={loading}>
            {loading ? "Reading recipe…" : "Import"}
          </button>
        </div>
        {error && (
          <p
            id="import-error"
            className="mt-3 text-sm text-destructive"
            role="alert"
          >
            {error.errors?.url ?? error.message}
            {error.status === 422 && (
              <>
                {" "}
                <Link href="/recipe/create" className="underline">
                  Enter it by hand
                </Link>
                .
              </>
            )}
            {error.status === 502 && error.message.includes("blocked") && (
              <>
                {" "}
                That site doesn&apos;t allow imports. Try copying the recipe in
                by hand.
              </>
            )}
          </p>
        )}
      </form>
    );
  }

  if (draft.existingRecipeId && !confirmedDuplicate) {
    return (
      <div className="card p-5 sm:p-6" role="status">
        <p className="font-heading text-xl">You already imported this</p>
        <p className="mt-1 mb-4 text-sm text-muted-foreground">
          A recipe from this link is already in your cookbook.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            href={`/recipe/${draft.existingRecipeId}`}
            className="primaryButton"
          >
            Open existing
          </Link>
          <button
            type="button"
            className="secondaryButton"
            onClick={() => setConfirmedDuplicate(true)}
          >
            Import anyway
          </button>
          <button type="button" className="ghostButton" onClick={startOver}>
            Start over
          </button>
        </div>
      </div>
    );
  }

  // The select can only show a cuisine from its own list, so anything else is dropped here
  // (with a warning) rather than silently lost on save. Whole-word match, so a site's
  // "North Indian" lands on Indian; ignores case and keeps the list's spelling.
  const siteCuisine = ` ${draft.cuisine?.toLowerCase() ?? ""} `;
  const cuisine = CUISINES.find((c) =>
    siteCuisine.includes(` ${c.toLowerCase()} `),
  );
  const warnings = [
    ...draft.warnings,
    ...(draft.cuisine && !cuisine
      ? [`Cuisine "${draft.cuisine}" isn't in the list`]
      : []),
  ];

  return (
    <>
      <div className="card mb-6 flex flex-col gap-3 p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6">
        <div>
          <p className="font-medium">
            Imported from{" "}
            <a
              href={draft.sourceUrl}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="underline"
            >
              {draft.sourceName}
            </a>
            . Check the ingredients before saving.
          </p>
          {warnings.length > 0 && (
            <ul className="mt-2 list-disc pl-5 text-sm text-muted-foreground">
              {warnings.map((warning) => (
                <li key={warning}>{warning}</li>
              ))}
            </ul>
          )}
        </div>
        <button
          type="button"
          className="ghostButton shrink-0"
          onClick={startOver}
        >
          Start over
        </button>
      </div>
      <CreateRecipeForm initial={{ ...draft, cuisine }} />
    </>
  );
}
