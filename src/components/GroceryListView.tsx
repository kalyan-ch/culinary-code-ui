"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FaTrash } from "react-icons/fa";
import { FormAlert, toFormError } from "./FormErrors";
import {
  addGroceryItem,
  checkGroceryItem,
  deleteGroceryList,
  rebuildGroceryList,
  removeGroceryItem,
} from "@/lib/api/groceryLists";
import type { GroceryItem, GroceryListDetail } from "@/lib/api/types";
import { byAisle, formatAmount } from "@/lib/grocery";

export default function GroceryListView({ list }: { list: GroceryListDetail }) {
  const router = useRouter();
  const [items, setItems] = useState(list.items);
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [newItem, setNewItem] = useState({ name: "", quantity: "", unit: "" });

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError(undefined);
    try {
      await action();
    } catch (err) {
      setError(toFormError(err).message);
    } finally {
      setBusy(false);
    }
  };

  // Optimistic: in the shop the tick should land instantly, and roll back if the save fails.
  const toggle = async (item: GroceryItem) => {
    const checked = !item.checked;
    const set = (value: boolean) =>
      setItems((all) =>
        all.map((i) => (i.id === item.id ? { ...i, checked: value } : i)),
      );
    set(checked);
    try {
      await checkGroceryItem(list.id, item.id, checked);
    } catch (err) {
      set(!checked);
      setError(toFormError(err).message);
    }
  };

  const remove = (item: GroceryItem) =>
    run(async () => {
      await removeGroceryItem(list.id, item.id);
      setItems((all) => all.filter((i) => i.id !== item.id));
    });

  const add = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    run(async () => {
      const quantity = newItem.quantity.trim()
        ? Number(newItem.quantity)
        : null;
      const item = await addGroceryItem(list.id, {
        name: newItem.name,
        quantity,
        unit: newItem.unit,
      });
      setItems((all) => [...all, item]);
      setNewItem({ name: "", quantity: "", unit: "" });
    });
  };

  const rebuild = () =>
    run(async () => {
      setItems((await rebuildGroceryList(list.id)).items);
    });

  const deleteList = () => {
    if (!window.confirm("Delete this grocery list? This can't be undone."))
      return;
    run(async () => {
      await deleteGroceryList(list.id);
      router.push("/meal-plan/grocery-list");
    });
  };

  const left = items.filter((item) => !item.checked).length;

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-heading text-4xl break-words">{list.name}</h1>
          <p className="mt-2 text-muted-foreground">
            {items.length === 0
              ? "Nothing on it yet"
              : `${left} of ${items.length} left to get`}
            {list.mealPlanId && (
              <>
                {" · from "}
                <Link
                  href={`/meal-plan/${list.mealPlanId}`}
                  className="underline"
                >
                  {list.mealPlanName}
                </Link>
              </>
            )}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {list.mealPlanId && (
            <button
              type="button"
              className="secondaryButton"
              onClick={rebuild}
              disabled={busy}
              title="Picks up changes to the meal plan. Keeps your ticks and the items you added."
            >
              Rebuild from plan
            </button>
          )}
          <button
            type="button"
            className="secondaryButton text-destructive hover:border-destructive"
            onClick={deleteList}
            disabled={busy}
          >
            Delete list
          </button>
        </div>
      </div>

      <FormAlert message={error} />

      {byAisle(items).map(([category, label, inAisle]) => {
        return (
          <section
            key={category}
            className="mb-6"
            aria-labelledby={`aisle-${category}`}
          >
            <h2 id={`aisle-${category}`} className="mb-2 font-heading text-xl">
              {label}
            </h2>
            <ul className="card divide-y divide-border">
              {inAisle.map((item) => (
                <li key={item.id} className="flex items-center gap-3 px-4 py-3">
                  <input
                    id={`item-${item.id}`}
                    type="checkbox"
                    className="size-5 shrink-0 accent-primary"
                    checked={item.checked}
                    onChange={() => toggle(item)}
                  />
                  <label
                    htmlFor={`item-${item.id}`}
                    className="min-w-0 flex-1 cursor-pointer"
                  >
                    <span
                      className={
                        item.checked ? "text-muted-foreground line-through" : ""
                      }
                    >
                      {formatAmount(item) && (
                        <span className="font-medium">
                          {formatAmount(item)}{" "}
                        </span>
                      )}
                      {item.name}
                    </span>
                    {item.recipes.length > 0 && (
                      <span className="block text-sm text-muted-foreground">
                        for {item.recipes.join(", ")}
                      </span>
                    )}
                  </label>
                  <button
                    type="button"
                    className="dangerButton"
                    onClick={() => remove(item)}
                    disabled={busy}
                    aria-label={`Remove ${item.name}`}
                  >
                    <FaTrash aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      <form
        onSubmit={add}
        className="card flex flex-wrap items-end gap-3 p-4"
        aria-label="Add an item"
      >
        <div className="min-w-40 flex-1">
          <label htmlFor="new-item-name" className="field-label">
            Add an item
          </label>
          <input
            id="new-item-name"
            className="tableField"
            placeholder="Paper towels"
            value={newItem.name}
            onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
            required
          />
        </div>
        <div className="w-24">
          <label htmlFor="new-item-quantity" className="field-label">
            Amount
          </label>
          <input
            id="new-item-quantity"
            type="number"
            min="0.01"
            step="any"
            className="tableField"
            value={newItem.quantity}
            onChange={(e) =>
              setNewItem({ ...newItem, quantity: e.target.value })
            }
          />
        </div>
        <div className="w-24">
          <label htmlFor="new-item-unit" className="field-label">
            Unit
          </label>
          <input
            id="new-item-unit"
            className="tableField"
            placeholder="pack"
            value={newItem.unit}
            onChange={(e) => setNewItem({ ...newItem, unit: e.target.value })}
          />
        </div>
        <button
          type="submit"
          className="primaryButton px-4 py-2.5"
          disabled={busy}
        >
          Add
        </button>
      </form>
    </div>
  );
}
