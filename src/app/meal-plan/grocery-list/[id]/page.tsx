import { notFound } from "next/navigation";
import GroceryListView from "@/components/GroceryListView";
import { ApiError } from "@/lib/api/client";
import { getGroceryList } from "@/lib/api/groceryLists";
import { requireUser } from "@/lib/requireUser";

export default async function GroceryListPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireUser();
  const { id } = await params;

  let list;
  try {
    list = await getGroceryList(id);
  } catch (err) {
    // Lists are never public: someone else's list is a 404 too.
    if (err instanceof ApiError && (err.status === 404 || err.status === 400)) {
      notFound();
    }
    throw err;
  }

  return (
    <div className="container mx-auto max-w-3xl px-4 py-10 sm:py-14">
      <GroceryListView list={list} />
    </div>
  );
}
