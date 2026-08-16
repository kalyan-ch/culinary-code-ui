"use client";

import IngredientTable from "./IngredientTable";
import MultiSelect from "./MultiSelect";

export default function CreateRecipeForm() {
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    console.log(formData.get("cookTime"));
  };

  const tags = [
    "dinner",
    "breakfast",
    "rice dish",
    "noodle dish",
    "lunch",
    "high protein",
  ];

  return (
    <form name="createForm" method="post" onSubmit={handleSubmit}>
      <div className="card mb-6 p-5 sm:p-6">
        <h2 className="font-heading text-xl mb-4">Basic info</h2>

        <label htmlFor="recipeName" className="field-label">
          Recipe name
        </label>
        <input
          id="recipeName"
          name="recipeName"
          placeholder="e.g. Grandma's Sunday Sauce"
          type="text"
          className="createFormFields"
        />

        <label htmlFor="description" className="field-label">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          placeholder="A short description of the dish"
          className="createFormFields"
        />

        <label htmlFor="preparation" className="field-label">
          Preparation steps
        </label>
        <textarea
          id="preparation"
          name="preparation"
          placeholder="What to prep before cooking"
          className="createFormFields"
        />

        <label htmlFor="method" className="field-label">
          Cooking instructions
        </label>
        <textarea
          id="method"
          name="method"
          placeholder="Step-by-step cooking method"
          className="createFormFields"
        />
      </div>

      <div className="card mb-6 p-5 sm:p-6">
        <h2 className="font-heading text-xl mb-4">Timing &amp; servings</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="prepTime" className="field-label">
              Prep time (min)
            </label>
            <input
              id="prepTime"
              name="prepTime"
              placeholder="15"
              type="number"
              min={0}
              className="createFormNumberFields"
            />
          </div>
          <div>
            <label htmlFor="cookTime" className="field-label">
              Cooking time (min)
            </label>
            <input
              id="cookTime"
              name="cookTime"
              placeholder="30"
              type="number"
              min={0}
              className="createFormNumberFields"
            />
          </div>
          <div>
            <label htmlFor="servings" className="field-label">
              Servings
            </label>
            <input
              id="servings"
              name="servings"
              placeholder="4"
              type="number"
              min={0}
              className="createFormNumberFields"
            />
          </div>
        </div>

        <label htmlFor="notes" className="field-label mt-4">
          Additional notes
        </label>
        <textarea
          id="notes"
          name="notes"
          placeholder="Substitutions, storage tips, anything else"
          className="createFormFields mb-0"
        />
      </div>

      <div className="card mb-6 p-5 sm:p-6">
        <IngredientTable />
      </div>

      <div className="card mb-6 p-5 sm:p-6">
        <label htmlFor="cuisines-input" className="field-label">
          Tags
        </label>
        <MultiSelect
          id="cuisines-input"
          options={tags}
          placeHolder="Add tags like dinner, high protein..."
          name="cuisines"
        />
      </div>

      <div className="flex justify-end">
        <button type="submit" className="primaryButton">
          Save Recipe
        </button>
      </div>
    </form>
  );
}
