import type { RecipeNutrition, UnresolvedReason } from "@/lib/api/types";

const REASONS: Record<UnresolvedReason, string> = {
  no_quantity: "no amount given",
  unknown_unit: "unit not recognised",
  no_nutrition_data: "no nutrition data for this ingredient",
  no_conversion: "can't turn this amount into grams",
};

const ROWS = [
  ["Protein", "proteinG", "g"],
  ["Carbohydrate", "carbsG", "g"],
  ["of which sugars", "sugarsG", "g"],
  ["Fibre", "fibreG", "g"],
  ["Fat", "fatG", "g"],
  ["of which saturates", "satFatG", "g"],
  ["Sodium", "sodiumMg", "mg"],
] as const;

export default function NutritionPanel({
  nutrition,
}: {
  nutrition: RecipeNutrition;
}) {
  const values = nutrition.perServing ?? nutrition.total;
  const missing = nutrition.unresolved.length;

  return (
    <div className="card mb-6 p-5 sm:p-6">
      <h2 className="font-heading text-xl mb-1">Nutrition</h2>
      <p className="mb-4 text-sm text-muted-foreground">
        {nutrition.perServing
          ? "Per serving"
          : "Whole recipe (no servings given)"}
      </p>
      <p className="mb-3 font-heading text-3xl">≈ {values.kcal} kcal</p>
      <dl className="grid grid-cols-[1fr_auto] gap-x-4 border-t border-border text-sm">
        {ROWS.map(([label, key, unit]) => (
          <div key={key} className="contents">
            <dt
              className={`border-b border-border py-1.5 ${label.startsWith("of which") ? "pl-4 text-muted-foreground" : ""}`}
            >
              {label}
            </dt>
            <dd className="border-b border-border py-1.5 text-right">
              ≈ {values[key]} {unit}
            </dd>
          </div>
        ))}
      </dl>
      {missing > 0 && (
        <details className="mt-4 text-sm">
          <summary className="cursor-pointer font-medium">
            Incomplete: {missing} ingredient{missing === 1 ? "" : "s"} not
            counted
          </summary>
          <ul className="mt-2 flex list-disc flex-col gap-1 pl-5">
            {nutrition.unresolved.map(({ ingredient, reason }, i) => (
              <li key={i}>
                {ingredient}: {REASONS[reason]}
              </li>
            ))}
          </ul>
        </details>
      )}
      {nutrition.notCounted.length > 0 && (
        <p className="mt-3 text-sm text-muted-foreground">
          Not counted (to taste): {nutrition.notCounted.join(", ")}
        </p>
      )}
      <p className="mt-4 text-xs text-muted-foreground">
        Estimated from USDA data for raw ingredients, so cooking losses and oil
        absorbed in frying aren&apos;t included. Pieces use average weights;
        cups and spoons are US measures.
      </p>
    </div>
  );
}
