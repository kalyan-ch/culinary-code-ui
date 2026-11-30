"use client";

import { useEffect, useId, useState } from "react";
import { listRecipes } from "@/lib/api/recipes";
import type { RecipeDTO } from "@/lib/api/types";

interface RecipePickerProps {
  id: string;
  value: RecipeDTO | null;
  onChange: (recipe: RecipeDTO | null) => void;
  invalid?: boolean;
}

// Unlike Combobox, which filters a list it already holds, this asks the server as the user
// types — and needs a recipe id back, since titles aren't unique.
const DEBOUNCE_MS = 250;

export default function RecipePicker({
  id,
  value,
  onChange,
  invalid,
}: RecipePickerProps) {
  const listboxId = `${useId()}-listbox`;
  const [query, setQuery] = useState("");
  // Tagged with the query it answers, so a stale response can't pass for the current one.
  // `recipes` is undefined when the search failed.
  const [results, setResults] = useState<{ q: string; recipes?: RecipeDTO[] }>({
    q: "",
  });
  const [activeIndex, setActiveIndex] = useState(-1);

  const q = query.trim();
  const recipes = results.q === q ? (results.recipes ?? []) : [];

  useEffect(() => {
    if (!q) return;
    // A slow reply for an older query must not overwrite the newer one's.
    let stale = false;
    const timer = setTimeout(() => {
      listRecipes({ q, size: 10 })
        .then((page) => !stale && setResults({ q, recipes: page.content }))
        .catch(() => !stale && setResults({ q }));
    }, DEBOUNCE_MS);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [q]);

  const status = !q
    ? "Type to search your recipes and published ones."
    : results.q !== q
      ? "Searching…"
      : !results.recipes
        ? "Couldn't search recipes. Try again."
        : recipes.length === 0
          ? "No matching recipes."
          : null;

  const choose = (recipe: RecipeDTO) => {
    onChange(recipe);
    setQuery("");
    setActiveIndex(-1);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (
      (event.key === "ArrowDown" || event.key === "ArrowUp") &&
      recipes.length > 0
    ) {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActiveIndex(
        (current) => (current + step + recipes.length) % recipes.length,
      );
    } else if (event.key === "Enter") {
      // Enter in the search box picks a result; it must never submit the entry form.
      event.preventDefault();
      if (recipes[activeIndex]) choose(recipes[activeIndex]);
    } else if (event.key === "Escape" && query) {
      // Clears the search instead of letting the enclosing <dialog> close.
      event.preventDefault();
      setQuery("");
    }
  };

  if (value) {
    return (
      <div className="flex items-center justify-between gap-2 rounded-lg border border-border p-2.5">
        <span className="min-w-0 break-words">
          {value.title}
          {value.cuisine && (
            <span className="text-muted-foreground"> · {value.cuisine}</span>
          )}
        </span>
        <button
          type="button"
          className="ghostButton px-3 py-1.5 text-sm"
          onClick={() => onChange(null)}
        >
          Change
        </button>
      </div>
    );
  }

  return (
    <div>
      <input
        id={id}
        type="text"
        role="combobox"
        autoComplete="off"
        autoFocus
        aria-expanded={recipes.length > 0}
        aria-controls={listboxId}
        aria-autocomplete="list"
        aria-invalid={invalid || undefined}
        aria-activedescendant={
          recipes[activeIndex] ? `${listboxId}-${activeIndex}` : undefined
        }
        className="tableField"
        placeholder="Search by title…"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setActiveIndex(-1);
        }}
        onKeyDown={handleKeyDown}
      />
      <div
        id={listboxId}
        role="listbox"
        aria-label="Recipes"
        className="mt-1 max-h-56 overflow-auto"
      >
        {recipes.map((recipe, index) => (
          <button
            key={recipe.id}
            id={`${listboxId}-${index}`}
            type="button"
            role="option"
            tabIndex={-1}
            aria-selected={index === activeIndex}
            className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-muted ${
              index === activeIndex ? "bg-muted" : ""
            }`}
            onClick={() => choose(recipe)}
            onMouseEnter={() => setActiveIndex(index)}
          >
            <span className="min-w-0 break-words">
              {recipe.title}
              {recipe.cuisine && (
                <span className="text-muted-foreground">
                  {" "}
                  · {recipe.cuisine}
                </span>
              )}
            </span>
            {recipe.owned && (
              <span className="chip shrink-0 text-xs">Yours</span>
            )}
          </button>
        ))}
      </div>
      {status && (
        <p role="status" className="px-1 py-2 text-sm text-muted-foreground">
          {status}
        </p>
      )}
    </div>
  );
}
