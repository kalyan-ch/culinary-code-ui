"use client";

import { JSX, useState } from "react";
import { FaTrash } from "react-icons/fa";

export default function IngredientTable() {
  const [ingCount, setIngCount] = useState(1);
  const renderedRows: JSX.Element[] = [];

  const selectOptions = [
    "",
    "grams",
    "ounces",
    "fluid ounces",
    "kilogram",
    "millilitre",
    "litre",
    "gallons",
  ];

  const renderedOpts = selectOptions.map((opt, i) => (
    <option key={i}>{opt}</option>
  ));

  const addTableRow = () => {
    setIngCount(ingCount + 1);
  };
  for (let index = 0; index < ingCount; index++) {
    const row = (
      <tr key={index} className="my-2">
        <td>{index + 1}</td>
        <td>
          <input
            name={`ingredientName${index}`}
            type="text"
            placeholder="Ingredient Name"
          />
        </td>
        <td>
          <input
            name={`quantity${index}`}
            type="number"
            placeholder="Quantity"
          />
        </td>
        <td>
          <select className="ml-6">{renderedOpts}</select>
        </td>
        <td>
          <input
            name={`notes${index}`}
            type="number"
            placeholder="Notes"
          />
        </td>
        <td>
          <button className="ml-10">
            <FaTrash />
          </button>
        </td>
      </tr>
    );
    renderedRows.push(row);
  }

  return (
    <div>
      <h2 className="text-xl mb-10">Ingredients</h2>
      <div className="text-right">
        <button className="secondaryButton" onClick={addTableRow}>
          Add Ingredient
        </button>
      </div>
      <table className="w-full ingTable">
        <thead>
          <tr>
            <th>#</th>
            <th>Ingredient Name</th>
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
