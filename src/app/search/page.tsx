import Sidebar from "@/components/Sidebar";
import { FaSearch } from "react-icons/fa";

export default function SearchPage() {
  return (
    <div className="container mx-auto px-4 py-10 sm:py-14">
      <h1 className="font-heading text-4xl mb-6">Find a Recipe</h1>

      <form role="search" className="mb-8">
        <label htmlFor="recipe-search" className="sr-only">
          Search recipes
        </label>
        <div className="relative max-w-xl">
          <FaSearch
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <input
            id="recipe-search"
            type="search"
            name="q"
            placeholder="Search by name, ingredient or tag..."
            className="createFormFields mb-0 pl-10"
          />
        </div>
      </form>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-[220px_1fr]">
        <Sidebar />

        <div
          className="card flex flex-col items-center justify-center gap-2 p-10 text-center"
          role="status"
        >
          <p className="font-heading text-xl">No recipes yet</p>
          <p className="max-w-sm text-sm text-muted-foreground">
            Recipes you create will show up here. Try creating your first one.
          </p>
        </div>
      </div>
    </div>
  );
}
