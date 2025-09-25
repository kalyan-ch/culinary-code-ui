"use client";

import { useEffect, useRef, useState } from "react";

interface MultiSelectProps {
  options: string[];
  placeHolder: string;
  selectedValues?: string[];
  onSelectionChange?: (values: string[]) => void;
  name?: string; // for form submission
}

export default function MultiSelect({
  options = [],
  placeHolder,
  selectedValues = [],
  onSelectionChange,
  name,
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
          className="createFormFields min-h-[42px] flex flex-wrap items-center gap-1 cursor-text"
          onClick={() => inputRef.current?.focus()}
        >
          {selected.length === 0 ? (
            <span className="text-gray-400">{placeHolder}</span>
          ) : (
            selected.map((tag, index) => (
              <span
                key={index}
                className="inline-flex items-center gap-1 bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-sm"
              >
                {tag}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemoveTag(tag);
                  }}
                  className="ml-1 hover:bg-blue-200 rounded-full w-4 h-4 flex items-center justify-center text-xs"
                  aria-label={`Remove ${tag}`}
                >
                  ×
                </button>
              </span>
            ))
          )}
          
          {/* Input field */}
          <input
            ref={inputRef}
            type="text"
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
          <div className="mt-1 w-full border border-gray-200 rounded-md shadow-lg max-h-60 overflow-auto">
            {availableOptions.length > 0 && (
              <ul className="py-1">
                {availableOptions.map((option, index) => (
                  <li key={index}>
                    <button
                      type="button"
                      className="w-full text-left px-4 py-2 hover:bg-gray-100 focus:bg-gray-100 focus:outline-none"
                      onClick={() => handleAddTag(option)}
                    >
                      {option}
                    </button>
                  </li>
                ))}
              </ul>
            )}
            
            {/* Create new option button */}
            {canCreateNew && (
              <div className="px-4 py-2 border-t border-gray-100">
                <button
                  type="button"
                  className="w-full text-left text-blue-600 hover:text-blue-800 focus:outline-none font-medium"
                  onClick={() => handleAddTag(inputValue)}
                >
                  Create +
                </button>
              </div>
            )}
            
            {availableOptions.length === 0 && !canCreateNew && (
              <div className="px-4 py-2 text-gray-500">
                No options available
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
