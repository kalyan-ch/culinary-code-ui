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
      <div className="flex space-x-4 py-2">
        <input
          name="prepTime"
          placeholder="Prep time"
          type="number"
          className="createFormNumberFields"
        />
        <input
          name="cookTime"
          placeholder="Cooking time"
          type="number"
          className="createFormNumberFields"
        />
        <input
          name="servings"
          placeholder="Servings"
          type="number"
          className="createFormNumberFields"
        />
      </div>

      <textarea
        name="notes"
        placeholder="Additional Notes"
        className="createFormFields"
      />
      <IngredientTable />
      <MultiSelect options={tags} placeHolder="Tags" name="cuisines" />
      <div className="text-right mt-20">
        <button className="primaryButton">Save Recipe</button>
      </div>
    </form>
  );
}
