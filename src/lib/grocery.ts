import type { GroceryItem } from "./api/types";

/** Roughly the order you walk a shop in; categories come from the ingredient catalogue. */
const AISLES: [string, string][] = [
  ["produce", "Produce"],
  ["bakery", "Bakery"],
  ["meat", "Meat"],
  ["seafood", "Seafood"],
  ["dairy", "Dairy"],
  ["chilled", "Chilled"],
  ["frozen", "Frozen"],
  ["pantry", "Pantry"],
  ["spice", "Spices"],
  ["condiment", "Condiments"],
  ["other", "Other"],
];

/** Non-empty aisles in shop order: [category, label, items]. */
export function byAisle<T extends Pick<GroceryItem, "category">>(items: T[]) {
  return AISLES.map(
    ([category, label]) =>
      [category, label, items.filter((i) => i.category === category)] as const,
  ).filter(([, , inAisle]) => inAisle.length > 0);
}

/** "1.2 kg", "3" for a count, "" when there's no amount. */
export function formatAmount({
  quantity,
  unit,
}: Pick<GroceryItem, "quantity" | "unit">) {
  if (quantity === null) return "";
  const amount = Number(quantity.toFixed(2)).toString();
  return unit && unit !== "each" ? `${amount} ${unit}` : amount;
}
