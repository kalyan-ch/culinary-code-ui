"use client";

import { useEffect, useRef, useState } from "react";

interface MultiSelectProps {
  options: string[];
  placeHolder: string;
  selectedValues?: string[];
  onSelectionChange?: (values: string[]) => void;
  name?: string; // for form submission
  id?: string;
}

export default function MultiSelect({
  options = [],
  placeHolder,
  selectedValues = [],
  onSelectionChange,
  name,
  id,
}: MultiSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [internalSelected, setInternalSelected] = useState<string[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selected = selectedValues.length > 0 ? selectedValues : internalSelected;

  // Filter options to show only unselected ones
  const availableOptions = options.filter(option => !selected.includes(option));

  // Handle click outside to close dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setInputValue("");
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Focus input when dropdown opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const handleAddTag = (tag: string) => {
    if (tag.trim() && !selected.includes(tag.trim())) {
      const newSelection = [...selected, tag.trim()];
      if (onSelectionChange) {
        onSelectionChange(newSelection);
      } else {
        setInternalSelected(newSelection);
      }
    }
    setInputValue("");
  };

  const handleRemoveTag = (tagToRemove: string) => {
    const newSelection = selected.filter(tag => tag !== tagToRemove);
    if (onSelectionChange) {
      onSelectionChange(newSelection);
    } else {
      setInternalSelected(newSelection);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (inputValue.trim()) {
        handleAddTag(inputValue);
      } else if (availableOptions.length > 0) {
        handleAddTag(availableOptions[0]);
      }
    } else if (e.key === "Escape") {
      setIsOpen(false);
      setInputValue("");
    } else if (e.key === "Backspace" && inputValue === "" && selected.length > 0) {
      // Remove last selected tag when backspace is pressed on empty input
      handleRemoveTag(selected[selected.length - 1]);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInputValue(value);
    if (!isOpen) {
      setIsOpen(true);
    }
  };

  const handleInputFocus = () => {
    setIsOpen(true);
  };

  const canCreateNew = inputValue.trim() && 
    !options.includes(inputValue.trim()) && 
    !selected.includes(inputValue.trim());

  return (
    <div className="my-2" ref={containerRef}>
      {/* Hidden inputs for form submission */}
      {name && selected.map((value, index) => (
        <input key={index} type="hidden" name={name} value={value} />
      ))}

      <div className="relative">
        {/* Selected tags display */}
        <div
          className="createFormFields mb-0 min-h-[42px] flex flex-wrap items-center gap-1.5 cursor-text"
          onClick={() => inputRef.current?.focus()}
        >
          {selected.length === 0 ? (
            <span className="text-muted-foreground">{placeHolder}</span>
          ) : (
            selected.map((tag, index) => (
              <span key={index} className="chip">
                {tag}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemoveTag(tag);
                  }}
                  className="ml-1 flex h-4 w-4 items-center justify-center rounded-full text-xs hover:bg-accent/40"
                  aria-label={`Remove ${tag}`}
                >
                  ×
                </button>
              </span>
            ))
          )}

          {/* Input field */}
          <input
            id={id}
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded={isOpen}
            aria-autocomplete="list"
            aria-controls={isOpen ? "multiselect-listbox" : undefined}
            aria-label={selected.length === 0 ? placeHolder : "Add more tags"}
            value={inputValue}
            onChange={handleInputChange}
            onFocus={handleInputFocus}
            onKeyDown={handleKeyDown}
            placeholder={selected.length === 0 ? "" : "Add more tags..."}
            className="flex-1 min-w-[120px] outline-none bg-transparent"
          />
        </div>

        {/* Dropdown with options */}
        {isOpen && (
          <div
            id="multiselect-listbox"
            role="listbox"
            className="card absolute z-10 mt-1 max-h-60 w-full overflow-auto py-1"
          >
            {availableOptions.length > 0 &&
              availableOptions.map((option, index) => (
                <button
                  key={index}
                  type="button"
                  role="option"
                  aria-selected={false}
                  className="w-full px-4 py-2 text-left hover:bg-muted focus:bg-muted focus:outline-none"
                  onClick={() => handleAddTag(option)}
                >
                  {option}
                </button>
              ))}

            {/* Create new option button */}
            {canCreateNew && (
              <div className="border-t border-border px-4 py-2">
                <button
                  type="button"
                  className="w-full text-left font-medium text-primary hover:text-primary-hover focus:outline-none"
                  onClick={() => handleAddTag(inputValue)}
                >
                  Create &ldquo;{inputValue.trim()}&rdquo; +
                </button>
              </div>
            )}

            {availableOptions.length === 0 && !canCreateNew && (
              <div className="px-4 py-2 text-muted-foreground">
                No options available
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
