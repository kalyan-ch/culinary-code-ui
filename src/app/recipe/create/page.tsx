export default function CreateRecipe() {
  return (
    <div className="">
      <h1 className="text-4xl mb-15">Create a Recipe</h1>
      <form className="">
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
        <div className="flex flex-wrap justify-between items-center">
          <input
            name="prepTime"
            placeholder="Preparation time in mins"
            type="number"
            className="border border-amber-100 rounded p-2 mb-2"
          />
          <input
            name="cookTime"
            placeholder="Cooking time in mins"
            type="number"
            className="border border-amber-100 rounded p-2 mb-2"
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

        <button className="border rounded-xl p-3 bg-teal-300 text-black">
          Save
        </button>
      </form>
    </div>
  );
}
