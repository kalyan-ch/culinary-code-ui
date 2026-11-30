import Link from "next/link";
import { listMealPlans } from "@/lib/api/mealPlans";
import { formatRange, today } from "@/lib/dates";
import { requireUser } from "@/lib/requireUser";

export default async function MealPlansPage() {
  await requireUser();
  const plans = await listMealPlans();

  const now = today();

  return (
    <div className="container mx-auto max-w-3xl px-4 py-10 sm:py-14">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-heading text-4xl">Meal Plans</h1>
        <Link href="/meal-plan/new" className="primaryButton px-4 py-2.5">
          Plan my meals
        </Link>
      </div>

      {plans.length === 0 ? (
        <p className="text-muted-foreground">
          No meal plans yet.{" "}
          <Link href="/meal-plan/new" className="underline">
            Plan my meals
          </Link>{" "}
          builds one from your recipes to fit your calories, macros and diet.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {plans.map((plan) => {
            // Newest-first puts a future week above this one, so mark the current plan.
            const current = plan.startDate <= now && now <= plan.endDate;
            return (
              <li key={plan.id}>
                <Link
                  href={`/meal-plan/${plan.id}`}
                  className={`card flex flex-wrap items-center justify-between gap-2 p-5 transition-transform hover:-translate-y-0.5 hover:shadow-md ${
                    current ? "border-primary" : ""
                  }`}
                >
                  <span className="min-w-0">
                    <span className="block font-heading text-lg">
                      {plan.name}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {formatRange(plan.startDate, plan.endDate)} ·{" "}
                      {plan.entryCount}{" "}
                      {plan.entryCount === 1 ? "meal" : "meals"}
                    </span>
                  </span>
                  {current && <span className="chip">This week</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
