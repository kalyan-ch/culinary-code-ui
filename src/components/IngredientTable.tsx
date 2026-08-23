"use client";

import { ChangeEvent } from "react";
import { FaPlus, FaTrash } from "react-icons/fa";
import type { IngredientDTO } from "@/lib/api/types";

export interface IngredientRow extends IngredientDTO {
  key: string;
}

interface IngredientTableProps {
  ingredients: IngredientRow[];
  onChange: (ingredients: IngredientRow[]) => void;
}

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
  "fl oz",
  "each",
  "clove",
];

export function newIngredientRow(): IngredientRow {
  return { key: crypto.randomUUID(), name: "", quantity: undefined, unit: "", notes: "" };
}

export default function IngredientTable({ ingredients, onChange }: IngredientTableProps) {
  const renderedOpts = UNIT_OPTIONS.map((opt) => (
    <option key={opt} value={opt}>
      {opt}
    </option>
  ));

  const addTableRow = () => {
    onChange([...ingredients, newIngredientRow()]);
  };

  const updateRow = (key: string, patch: Partial<IngredientRow>) => {
    onChange(ingredients.map((row) => (row.key === key ? { ...row, ...patch } : row)));
  };

  const deleteRow = (key: string) => {
    onChange(ingredients.filter((row) => row.key !== key));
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
        <input
          type="text"
          className="tableField"
          placeholder="Ingredient Name"
          aria-label={`Ingredient ${index + 1} name`}
          value={row.name}
          onChange={(e) => updateRow(row.key, { name: e.target.value })}
        />
      </td>
      <td className="px-2 py-3 align-middle">
        <input
          type="number"
          min={0}
          step="any"
          className="tableField"
          placeholder="Quantity"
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
    <div>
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
        onClick={addTableRow}
      >
        <FaPlus aria-hidden="true" />
        Add ingredient
      </button>
    </div>
  );
}
