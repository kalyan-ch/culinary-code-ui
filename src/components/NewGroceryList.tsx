"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FormAlert, toFormError } from "./FormErrors";
import { createGroceryList } from "@/lib/api/groceryLists";
import type { MealPlanSummary } from "@/lib/api/types";

const listName = (plan: Pick<MealPlanSummary, "name">) =>
  `Groceries for ${plan.name}`;

/** A plan gives its list a name and its items; a casual list has only the name typed. */
type ListSource =
  Pick<MealPlanSummary, "id" | "name"> | { id?: undefined; name: string };

function useCreateList() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const create = async (source: ListSource) => {
    setBusy(true);
    setError(undefined);
    try {
      const list = await createGroceryList(
        source.id ? listName(source) : source.name,
        source.id,
      );
      router.push(`/meal-plan/grocery-list/${list.id}`);
    } catch (err) {
      setError(toFormError(err).message);
      setBusy(false);
    }
  };
  return { busy, error, create };
}

/** On a meal plan's page: makes a list from that plan and opens it. */
export function GroceryListButton({
  plan,
}: {
  plan: Pick<MealPlanSummary, "id" | "name">;
}) {
  const { busy, error, create } = useCreateList();
  return (
    <>
      <button
        type="button"
        className="secondaryButton"
        onClick={() => create(plan)}
        disabled={busy}
      >
        {busy ? "Making list..." : "Grocery list"}
      </button>
      {error && (
        <p role="alert" className="w-full text-right text-sm text-destructive">
          {error}
        </p>
      )}
    </>
  );
}

/** A list from one of the user's meal plans, or a casual one tied to none. */
export default function NewGroceryList({
  plans,
}: {
  plans: MealPlanSummary[];
}) {
  const { busy, error, create } = useCreateList();
  const [planId, setPlanId] = useState(plans[0]?.id ?? "");
  const [name, setName] = useState("Shopping");

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const plan = plans.find((candidate) => candidate.id === planId);
    create(plan ?? { name });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <FormAlert message={error} />
      <div>
        <label htmlFor="grocery-plan" className="field-label">
          Shop for
        </label>
        <select
          id="grocery-plan"
          className="tableField"
          value={planId}
          onChange={(e) => setPlanId(e.target.value)}
        >
          {plans.map((plan) => (
            <option key={plan.id} value={plan.id}>
              {plan.name}
            </option>
          ))}
          <option value="">Nothing planned: a casual list</option>
        </select>
      </div>
      {!planId && (
        <div>
          <label htmlFor="grocery-name" className="field-label">
            Name
          </label>
          <input
            id="grocery-name"
            className="tableField"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
      )}
      {plans.length === 0 && (
        <p className="text-sm text-muted-foreground">
          To shop for a meal plan,{" "}
          <Link href="/meal-plan/new" className="underline">
            plan your meals
          </Link>{" "}
          first.
        </p>
      )}
      <div className="flex justify-end">
        <button
          type="submit"
          className="primaryButton px-4 py-2.5"
          disabled={busy}
        >
          {busy ? "Making list..." : "Make list"}
        </button>
      </div>
    </form>
  );
}
