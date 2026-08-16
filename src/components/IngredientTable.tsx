"use client";

import { ChangeEvent, useState } from "react";
import { FaPlus, FaTrash } from "react-icons/fa";

export default function IngredientTable() {
  const [ingredients, setIngredients] = useState([
    {
      id: 1,
      ingredientName: "",
      quantity: 0,
      unit: "",
      notes: "",
    },
  ]);

  const selectOptions = [
    "",
    "grams",
    "ounces",
    "fluid ounces",
    "kilograms",
    "millilitres",
    "litres",
    "gallons",
    "tbsp",
    "tsp",
    "cup",
  ];

  const renderedOpts = selectOptions.map((opt, i) => (
    <option key={i}>{opt}</option>
  ));

  const addTableRow = () => {
    let newId = 1;
    if (ingredients.length !== 0) {
      newId = ingredients[ingredients.length - 1].id + 1;
    }

    setIngredients([
      ...ingredients,
      {
        id: newId,
        ingredientName: "",
        quantity: 0,
        unit: "",
        notes: "",
      },
    ]);
  };

  const handleSelectChange = (
    e: ChangeEvent<HTMLSelectElement>,
    id: number
  ) => {
    setIngredients((ingredients) =>
      ingredients.map((row) =>
        row.id === id ? { ...row, unit: e.target.value } : row
      )
    );
  };

  const handleIngNameChange = (
    e: ChangeEvent<HTMLInputElement>,
    id: number
  ) => {
    setIngredients((ingredients) =>
      ingredients.map((row) =>
        row.id === id ? { ...row, ingredientName: e.target.value } : row
      )
    );
  };

  const handleQuantityChange = (
    e: ChangeEvent<HTMLInputElement>,
    id: number
  ) => {
    setIngredients((ingredients) =>
      ingredients.map((row) =>
        row.id === id ? { ...row, quantity: parseFloat(e.target.value) } : row
      )
    );
  };

  const handleNotesChange = (e: ChangeEvent<HTMLInputElement>, id: number) => {
    setIngredients((ingredients) =>
      ingredients.map((row) =>
        row.id === id ? { ...row, notes: e.target.value } : row
      )
    );
  };

  const deleteRow = (id: number) => {
    const deletedIngredients = ingredients.filter((row) => row.id != id);
    setIngredients(deletedIngredients);
  };

  const renderedRows = ingredients.map((row, index) => (
    <tr key={row.id} className="border-b border-border last:border-0">
      <td className="px-2 py-2 text-center text-muted-foreground">
        {index + 1}
      </td>
      <td>
        <div>
          <input
            name={`ingredientName${index}`}
            type="text"
            placeholder="Ingredient Name"
            aria-label={`Ingredient ${index + 1} name`}
            value={row.ingredientName}
            onChange={(e) => handleIngNameChange(e, row.id)}
          />
        </div>
      </td>
      <td>
        <div>
          <input
            name={`quantity${index}`}
            type="number"
            min={0}
            placeholder="Quantity"
            aria-label={`Ingredient ${index + 1} quantity`}
            value={row.quantity}
            onChange={(e) => handleQuantityChange(e, row.id)}
          />
        </div>
      </td>
      <td>
        <div>
          <select
            aria-label={`Ingredient ${index + 1} unit`}
            value={row.unit}
            onChange={(e) => handleSelectChange(e, row.id)}
          >
            {renderedOpts}
          </select>
        </div>
      </td>
      <td>
        <div>
          <input
            name={`notes${index}`}
            type="text"
            value={row.notes}
            placeholder="Notes"
            aria-label={`Ingredient ${index + 1} notes`}
            onChange={(e) => handleNotesChange(e, row.id)}
          />
        </div>
      </td>
      <td className="text-center">
        <button
          type="button"
          className="dangerButton"
          aria-label={`Remove ingredient ${index + 1}`}
          onClick={() => deleteRow(row.id)}
        >
          <FaTrash aria-hidden="true" />
        </button>
      </td>
    </tr>
  ));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h2 className="font-heading text-xl">Ingredients</h2>
        <button
          type="button"
          className="secondaryButton"
          aria-label="Add ingredient row"
          onClick={addTableRow}
        >
          <FaPlus aria-hidden="true" />
          Add
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full min-w-[640px] text-sm">
          <caption className="sr-only">List of recipe ingredients</caption>
          <thead>
            <tr className="bg-muted text-left">
              <th scope="col" className="px-2 py-2 text-center">
                #
              </th>
              <th scope="col" className="px-2 py-2">
                Name
              </th>
              <th scope="col" className="px-2 py-2">
                Quantity
              </th>
              <th scope="col" className="px-2 py-2">
                Unit
              </th>
              <th scope="col" className="px-2 py-2">
                Notes
              </th>
              <th scope="col" className="px-2 py-2 text-center">
                <span className="sr-only">Remove</span>
              </th>
            </tr>
          </thead>
          <tbody>{renderedRows}</tbody>
        </table>
      </div>
    </div>
  );
}
