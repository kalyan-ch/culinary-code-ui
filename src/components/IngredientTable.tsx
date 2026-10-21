"use client";

import { ChangeEvent, useMemo, useState } from "react";
import { FaPlus, FaTrash } from "react-icons/fa";
import Combobox from "./Combobox";
import type { IngredientDTO, IngredientOption } from "@/lib/api/types";

export interface IngredientRow extends IngredientDTO {
  key: string;
}

interface IngredientTableProps {
  ingredients: IngredientRow[];
  onChange: (ingredients: IngredientRow[]) => void;
  /** The catalogue offered by the name picker; free text still works when it is empty. */
  options?: IngredientOption[];
}

// Must cover every default_unit the ingredient catalogue can supply, or picking such an
// ingredient would fill a unit this select cannot display.
const UNIT_OPTIONS = [
  "",
  "g",
  "kg",
  "ml",
  "l",
  "tbsp",
  "tsp",
  "cup",
  "oz",
  "lb",
  "fl oz",
  "each",
  "clove",
  "sheet",
  "stalk",
];

export function newIngredientRow(): IngredientRow {
  return { key: crypto.randomUUID(), name: "", quantity: undefined, unit: "", notes: "" };
}

export default function IngredientTable({
  ingredients,
  onChange,
  options = [],
}: IngredientTableProps) {
  const renderedOpts = UNIT_OPTIONS.map((opt) => (
    <option key={opt} value={opt}>
      {opt}
    </option>
  ));

  const optionNames = useMemo(() => options.map((option) => option.name), [options]);
  const defaultUnits = useMemo(
    () => new Map(options.map((option) => [option.name, option.defaultUnit])),
    [options]
  );

  // The row to focus once it has mounted, so Enter lands the caret in the new row's name.
  const [focusKey, setFocusKey] = useState<string | null>(null);

  const addTableRow = () => {
    const row = newIngredientRow();
    onChange([...ingredients, row]);
    return row;
  };

  /**
   * Enter belongs to the table, not the form: it adds the next ingredient rather than
   * saving a half-written recipe. The submit button is the only way to submit.
   */
  const handleSectionKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    // Buttons keep their own Enter (delete a row, add a row), and the name picker has
    // already called preventDefault when Enter was choosing a suggestion.
    if (event.key !== "Enter" || event.defaultPrevented) return;
    if (event.target instanceof HTMLButtonElement) return;

    event.preventDefault();
    setFocusKey(addTableRow().key);
  };

  const updateRow = (key: string, patch: Partial<IngredientRow>) => {
    onChange(ingredients.map((row) => (row.key === key ? { ...row, ...patch } : row)));
  };

  const deleteRow = (key: string) => {
    onChange(ingredients.filter((row) => row.key !== key));
  };

  /**
   * Picking a catalogue ingredient also fills the unit it is normally measured in — the
   * reason the catalogue carries one. An existing unit is left alone: it was chosen on purpose.
   */
  const selectIngredient = (row: IngredientRow, name: string) => {
    const defaultUnit = defaultUnits.get(name);
    updateRow(row.key, defaultUnit && !row.unit ? { name, unit: defaultUnit } : { name });
  };

  const handleQuantityChange = (e: ChangeEvent<HTMLInputElement>, key: string) => {
    const value = e.target.value;
    updateRow(key, { quantity: value === "" ? undefined : parseFloat(value) });
  };

  const renderedRows = ingredients.map((row, index) => (
    <tr key={row.key} className="border-b border-border last:border-0">
      <td className="px-3 py-3 text-center align-middle text-muted-foreground">
        {index + 1}
      </td>
      <td className="px-2 py-3 align-middle">
        {/*
          No id prop: row.key is a fresh crypto.randomUUID() on the server and again on the
          client, so feeding it to a rendered attribute breaks hydration. Combobox's own
          useId() is stable across both.
        */}
        <Combobox
          placeholder="Search ingredients..."
          ariaLabel={`Ingredient ${index + 1} name`}
          options={optionNames}
          value={row.name}
          autoFocus={row.key === focusKey}
          onChange={(name) => updateRow(row.key, { name })}
          onSelect={(name) => selectIngredient(row, name)}
        />
        {/* An imported row keeps its source line, so the parse can be checked against it. */}
        {row.rawText && (
          <p className="mt-1 truncate text-xs text-muted-foreground" title={row.rawText}>
            Original: {row.rawText}
          </p>
        )}
      </td>
      <td className="px-2 py-3 align-middle">
        <input
          type="number"
          min={0}
          step="any"
          className="tableField"
          aria-label={`Ingredient ${index + 1} quantity`}
          value={row.quantity ?? ""}
          onChange={(e) => handleQuantityChange(e, row.key)}
        />
      </td>
      <td className="px-2 py-3 align-middle">
        <select
          className="tableField"
          aria-label={`Ingredient ${index + 1} unit`}
          value={row.unit ?? ""}
          onChange={(e) => updateRow(row.key, { unit: e.target.value })}
        >
          {renderedOpts}
        </select>
      </td>
      <td className="px-2 py-3 align-middle">
        <input
          type="text"
          className="tableField"
          value={row.notes ?? ""}
          placeholder="Notes"
          aria-label={`Ingredient ${index + 1} notes`}
          onChange={(e) => updateRow(row.key, { notes: e.target.value })}
        />
      </td>
      <td className="px-2 py-3 align-middle text-center">
        <button
          type="button"
          className="dangerButton"
          aria-label={`Remove ingredient ${index + 1}`}
          onClick={() => deleteRow(row.key)}
        >
          <FaTrash aria-hidden="true" />
        </button>
      </td>
    </tr>
  ));

  return (
    <div onKeyDown={handleSectionKeyDown}>
      <h2 className="font-heading text-xl mb-4">Ingredients</h2>

      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full min-w-[680px] text-sm">
          <caption className="sr-only">List of recipe ingredients</caption>
          <colgroup>
            <col className="w-10" />
            <col className="w-[30%]" />
            <col className="w-28" />
            <col className="w-28" />
            <col />
            <col className="w-14" />
          </colgroup>
          <thead>
            <tr className="bg-muted text-left text-xs uppercase tracking-wide text-muted-foreground">
              <th scope="col" className="px-3 py-2.5 text-center">
                #
              </th>
              <th scope="col" className="px-2 py-2.5">
                Name
              </th>
              <th scope="col" className="px-2 py-2.5">
                Quantity
              </th>
              <th scope="col" className="px-2 py-2.5">
                Unit
              </th>
              <th scope="col" className="px-2 py-2.5">
                Notes
              </th>
              <th scope="col" className="px-2 py-2.5 text-center">
                <span className="sr-only">Remove</span>
              </th>
            </tr>
          </thead>
          <tbody>{renderedRows}</tbody>
        </table>
      </div>

      <button
        type="button"
        className="secondaryButton mt-3"
        aria-label="Add ingredient row"
        onClick={() => setFocusKey(addTableRow().key)}
      >
        <FaPlus aria-hidden="true" />
        Add ingredient
      </button>
    </div>
  );
}
