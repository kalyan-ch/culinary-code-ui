"use client";

import IngredientTable from "./IngredientTable";

export default function CreateRecipeForm() {
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    console.log(formData.get("cookTime"));
  };

  return (
    <form
      name="createForm"
      method="post"
      className="p-2"
      onSubmit={handleSubmit}
    >
      <input
        name="recipeName"
        placeholder="Recipe Name"
        type="text"
        className="createFormFields"
      />
      <textarea
        name="description"
        placeholder="Description"
        className="createFormFields"
      />
      <div className="flex space-x-4 py-2">
        <input
          name="prepTime"
          placeholder="Preparation time in mins"
          type="number"
          className="border border-slate-100 rounded p-2 mb-2 w-1/2"
        />
        <input
          name="cookTime"
          placeholder="Cooking time in mins"
          type="number"
          className="border border-slate-100 rounded p-2 mb-2 w-1/2"
        />
      </div>

      <textarea
        name="preparation"
        placeholder="Preparation Steps"
        className="createFormFields"
      />
      <textarea
        name="method"
        placeholder="Cooking Instructions"
        className="createFormFields"
      />
      <input
        name="servings"
        placeholder="Number of servings"
        type="number"
        className="createFormFields"
      />
      <textarea
        name="notes"
        placeholder="Additional Notes"
        className="createFormFields"
      />
      <IngredientTable />
      <div className="text-right">
        <button className="primaryButton">Save Recipe</button>
      </div>
    </form>
  );
}
