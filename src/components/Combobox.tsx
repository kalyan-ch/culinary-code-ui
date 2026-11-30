"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

interface ComboboxProps {
  value: string;
  onChange: (value: string) => void;
  /**
   * Applies a pick from the list, for callers that want to act on more than the text (the
   * ingredient rows also fill in the unit). Falls back to `onChange` when not given.
   */
  onSelect?: (value: string) => void;
  options: string[];
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
  id?: string;
  /** Focuses on mount, so a freshly added ingredient row is ready to type into. */
  autoFocus?: boolean;
}

// The catalogue is a few hundred rows and the list scrolls, so there is no point building
// DOM for every near-miss.
const MAX_SUGGESTIONS = 50;

/** Prefix matches first — typing "ga" should offer "garlic" before "orange". */
function suggestionsFor(options: string[], query: string) {
  const needle = query.trim().toLowerCase();
  if (!needle) return options.slice(0, MAX_SUGGESTIONS);

  const startsWith: string[] = [];
  const contains: string[] = [];
  for (const option of options) {
    const lower = option.toLowerCase();
    if (lower.startsWith(needle)) startsWith.push(option);
    else if (lower.includes(needle)) contains.push(option);
  }
  return [...startsWith, ...contains].slice(0, MAX_SUGGESTIONS);
}

export default function Combobox({
  value,
  onChange,
  onSelect,
  options,
  placeholder,
  ariaLabel,
  className = "tableField",
  id,
  autoFocus,
}: ComboboxProps) {
  const generatedId = useId();
  const listboxId = `${id ?? generatedId}-listbox`;

  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  // The list is anchored in viewport coordinates because the ingredient table scrolls
  // horizontally, and an absolutely positioned dropdown inside that wrapper gets clipped.
  const [anchor, setAnchor] = useState<{
    top: number;
    left: number;
    width: number;
  } | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const suggestions = useMemo(
    () => suggestionsFor(options, value),
    [options, value],
  );
  const isNewName =
    value.trim() !== "" &&
    !options.some((o) => o.toLowerCase() === value.trim().toLowerCase());

  const close = () => {
    setIsOpen(false);
    setActiveIndex(-1);
  };

  useEffect(() => {
    if (!isOpen) return;

    const place = () => {
      const rect = inputRef.current?.getBoundingClientRect();
      if (rect)
        setAnchor({ top: rect.bottom + 4, left: rect.left, width: rect.width });
    };
    place();

    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        !inputRef.current?.contains(target) &&
        !listRef.current?.contains(target)
      )
        close();
    };

    // Capture, so scrolling the table wrapper repositions the list rather than leaving it
    // floating over the page.
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [isOpen]);

  const choose = (option: string) => {
    if (onSelect) onSelect(option);
    else onChange(option);
    close();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        return;
      }
      if (suggestions.length === 0) return;
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActiveIndex((current) => {
        const next = current + step;
        if (next < 0) return suggestions.length - 1;
        if (next >= suggestions.length) return 0;
        return next;
      });
    } else if (event.key === "Enter") {
      // Only swallow Enter when it is actually picking something. Otherwise it belongs to
      // whoever is listening further up — the ingredient table turns it into a new row —
      // but the list still has to close, or it would hang around after focus moves on.
      if (isOpen && activeIndex >= 0 && suggestions[activeIndex]) {
        event.preventDefault();
        choose(suggestions[activeIndex]);
      } else {
        close();
      }
    } else if (event.key === "Escape") {
      close();
    } else if (event.key === "Tab") {
      close();
    }
  };

  const list = anchor && (
    <div
      ref={listRef}
      id={listboxId}
      role="listbox"
      // Keeps focus in the input, so picking an option never fires a blur mid-click.
      onMouseDown={(event) => event.preventDefault()}
      className="card fixed z-50 max-h-60 overflow-auto py-1 text-sm shadow-lg"
      style={{ top: anchor.top, left: anchor.left, width: anchor.width }}
    >
      {suggestions.map((option, index) => (
        <button
          key={option}
          id={`${listboxId}-option-${index}`}
          type="button"
          role="option"
          aria-selected={index === activeIndex}
          className={`block w-full px-3 py-2 text-left hover:bg-muted focus:outline-none ${
            index === activeIndex ? "bg-muted" : ""
          }`}
          onClick={() => choose(option)}
          onMouseEnter={() => setActiveIndex(index)}
        >
          {option}
        </button>
      ))}

      {isNewName && (
        <p className="border-t border-border px-3 py-2 text-muted-foreground">
          Not in the list — &ldquo;{value.trim()}&rdquo; will be added as your
          own ingredient.
        </p>
      )}

      {suggestions.length === 0 && !isNewName && (
        <p className="px-3 py-2 text-muted-foreground">No ingredients found</p>
      )}
    </div>
  );

  return (
    <>
      <input
        id={id}
        ref={inputRef}
        type="text"
        role="combobox"
        autoComplete="off"
        aria-expanded={isOpen}
        aria-controls={isOpen ? listboxId : undefined}
        aria-autocomplete="list"
        aria-activedescendant={
          isOpen && activeIndex >= 0
            ? `${listboxId}-option-${activeIndex}`
            : undefined
        }
        aria-label={ariaLabel}
        autoFocus={autoFocus}
        className={className}
        placeholder={placeholder}
        value={value}
        onChange={(event) => {
          onChange(event.target.value);
          setActiveIndex(-1);
          setIsOpen(true);
        }}
        onFocus={() => setIsOpen(true)}
        onKeyDown={handleKeyDown}
      />
      {isOpen &&
        typeof document !== "undefined" &&
        createPortal(list, document.body)}
    </>
  );
}
