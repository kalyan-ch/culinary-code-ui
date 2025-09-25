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
    <tr key={row.id} className="my-2">
      <td>{index + 1}</td>
      <td>
        <div>
          <input
            name={`ingredientName${index}`}
            type="text"
            placeholder="Ingredient Name"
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
            placeholder="Quantity"
            value={row.quantity}
            onChange={(e) => handleQuantityChange(e, row.id)}
          />
        </div>
      </td>
      <td>
        <div>
          <select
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
            onChange={(e) => handleNotesChange(e, row.id)}
          />
        </div>
      </td>
      <td>
        <button onClick={() => deleteRow(row.id)}>
          <FaTrash />
        </button>
      </td>
    </tr>
  ));

  return (
    <div>
      <div>
        <div className="flex flex-wrap justify-between mb-5">
          <span className="text-xl">Ingredients</span>
          <button className="secondaryButton" onClick={addTableRow}>
            <FaPlus />
          </button>
        </div>
      </div>

      <table className="w-full ingTable">
        <thead>
          <tr>
            <th>#</th>
            <th>Name</th>
            <th>Quantity</th>
            <th>Unit</th>
            <th>Notes</th>
          </tr>
        </thead>
        <tbody>{renderedRows}</tbody>
      </table>
    </div>
  );
}
