import Link from "next/link";
import NewGroceryList from "@/components/NewGroceryList";
import { listGroceryLists } from "@/lib/api/groceryLists";
import { listMealPlans } from "@/lib/api/mealPlans";
import { requireUser } from "@/lib/requireUser";

export default async function GroceryListsPage() {
  await requireUser();
  const [lists, plans] = await Promise.all([
    listGroceryLists(),
    listMealPlans(),
  ]);

  return (
    <div className="container mx-auto max-w-3xl px-4 py-10 sm:py-14">
      <h1 className="font-heading text-4xl mb-6">Grocery Lists</h1>

      {lists.length === 0 ? (
        <p className="mb-6 text-muted-foreground">
          No grocery lists yet. Make one from a meal plan, or a casual one,
          below.
        </p>
      ) : (
        <ul className="mb-10 flex flex-col gap-3">
          {lists.map((list) => (
            <li key={list.id}>
              <Link
                href={`/meal-plan/grocery-list/${list.id}`}
                className="card flex flex-wrap items-center justify-between gap-2 p-5 transition-transform hover:-translate-y-0.5 hover:shadow-md"
              >
                <span className="block min-w-0 font-heading text-lg">
                  {list.name}
                </span>
                <span className="text-sm text-muted-foreground">
                  {list.itemCount === 0
                    ? "Empty"
                    : list.checkedCount === list.itemCount
                      ? "All done"
                      : `${list.itemCount - list.checkedCount} of ${list.itemCount} left`}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <section className="card p-5 sm:p-6" aria-labelledby="new-list-heading">
        <h2 id="new-list-heading" className="font-heading text-xl mb-4">
          New list
        </h2>
        <NewGroceryList plans={plans} />
      </section>
    </div>
  );
}
