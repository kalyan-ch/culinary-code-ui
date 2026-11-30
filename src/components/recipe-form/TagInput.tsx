"use client";

import { useState } from "react";
import { LuPlus, LuX } from "react-icons/lu";

interface TagInputProps {
  id: string;
  value: string[];
  onChange: (tags: string[]) => void;
  /** Existing tags, offered below the field as "+ Tag" buttons. */
  suggestions: string[];
}

/** Tags and free text in one field: Enter or comma adds, Backspace on empty removes the last. */
export default function TagInput({
  id,
  value,
  onChange,
  suggestions,
}: TagInputProps) {
  const [draft, setDraft] = useState("");
  const has = (tag: string) =>
    value.some((t) => t.toLowerCase() === tag.toLowerCase());

  const add = (tag: string) => {
    const clean = tag.trim();
    if (clean && !has(clean)) onChange([...value, clean]);
    setDraft("");
  };

  const offered = suggestions
    .filter(
      (t) => !has(t) && t.toLowerCase().includes(draft.trim().toLowerCase()),
    )
    .slice(0, 4);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex min-h-12 flex-wrap items-center gap-2 rounded-xl border border-border bg-field px-2 py-1.5 focus-within:border-primary">
        {value.map((tag) => (
          <span
            key={tag}
            className="inline-flex min-h-[34px] items-center gap-1 rounded-full bg-sel py-0 pr-1 pl-3 text-sm font-medium"
          >
            {tag}
            <button
              type="button"
              aria-label={`Remove tag ${tag}`}
              onClick={() => onChange(value.filter((t) => t !== tag))}
              className="inline-flex size-7 items-center justify-center rounded-full text-soft hover:bg-line hover:text-foreground"
            >
              <LuX aria-hidden="true" className="size-3.5" />
            </button>
          </span>
        ))}
        <input
          id={id}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") {
              e.preventDefault();
              add(draft);
            } else if (e.key === "Backspace" && !draft && value.length) {
              onChange(value.slice(0, -1));
            }
          }}
          onBlur={() => draft.trim() && add(draft)}
          placeholder="Type and press Enter"
          className="min-h-[34px] min-w-0 flex-[1_1_120px] bg-transparent px-1.5 outline-none focus-visible:outline-none"
        />
      </div>
      {offered.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[13px] text-muted-foreground">Suggested:</span>
          {offered.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => add(tag)}
              className="inline-flex min-h-9 items-center gap-1 rounded-full border border-dashed border-border px-3 text-sm font-medium text-soft hover:border-primary hover:text-foreground"
            >
              <LuPlus aria-hidden="true" className="size-3" strokeWidth={2.5} />{" "}
              {tag}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
