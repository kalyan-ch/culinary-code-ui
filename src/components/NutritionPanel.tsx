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
    <section className="flex flex-wrap items-start gap-x-12 gap-y-8 border-t border-line pt-12">
      <div className="flex min-w-[min(280px,100%)] flex-[1_1_300px] flex-col gap-3.5">
        <h2 className="font-heading text-[34px] leading-tight">
          {nutrition.perServing ? "Nutrition per serving" : "Nutrition, whole recipe"}
        </h2>
        <p className="text-[34px] leading-tight font-bold">≈ {values.kcal} kcal</p>
        {missing > 0 && (
          <details>
            <summary className="cursor-pointer font-semibold text-tag">
              Incomplete: {missing} ingredient{missing === 1 ? "" : "s"} not counted
            </summary>
            <ul className="mt-2 flex list-disc flex-col gap-1 pl-5 text-[17px]">
              {nutrition.unresolved.map(({ ingredient, reason }, i) => (
                <li key={i}>
                  {ingredient}: {REASONS[reason]}
                </li>
              ))}
            </ul>
          </details>
        )}
        {nutrition.notCounted.length > 0 && (
          <p className="text-[17px] text-muted-foreground">
            Not counted (to taste): {nutrition.notCounted.join(", ")}
          </p>
        )}
        <p className="max-w-[480px] text-[17px] text-muted-foreground">
          Estimated from USDA data for raw ingredients, so cooking losses and oil
          absorbed in frying aren&apos;t included. Pieces use average weights;
          cups and spoons are US measures.
        </p>
      </div>
      <table className="min-w-[min(280px,100%)] flex-[1_1_300px] tabular-nums">
        <tbody>
          {ROWS.map(([label, key, unit]) => {
            const sub = label.startsWith("of which");
            return (
              <tr key={key} className="border-b border-line last:border-b-0">
                <th
                  scope="row"
                  className={`w-[65%] py-2.5 text-left ${sub ? "pl-5 font-normal text-muted-foreground" : "font-semibold"}`}
                >
                  {label}
                </th>
                <td className={`py-2.5 text-right ${sub ? "text-muted-foreground" : ""}`}>
                  ≈ {values[key]} {unit}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}
