import Link from "next/link";
import MealPlanForm from "@/components/MealPlanForm";
import { listMealPlans } from "@/lib/api/mealPlans";
import { addDays, formatDate, formatRange, thisMonday, today } from "@/lib/dates";
import { requireUser } from "@/lib/requireUser";

export default async function MealPlansPage() {
  await requireUser();
  const plans = await listMealPlans();

  const now = today();
  const monday = thisMonday();
  const newPlan = {
    name: `Week of ${formatDate(monday)}`,
    startDate: monday,
    endDate: addDays(monday, 6),
  };

  return (
    <div className="container mx-auto max-w-3xl px-4 py-10 sm:py-14">
      <h1 className="font-heading text-4xl mb-6">Meal Plans</h1>

      {plans.length === 0 ? (
        <p className="mb-6 text-muted-foreground">
          No meal plans yet. Start with this week below.
        </p>
      ) : (
        <ul className="mb-10 flex flex-col gap-3">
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
                    <span className="block font-heading text-lg">{plan.name}</span>
                    <span className="text-sm text-muted-foreground">
                      {formatRange(plan.startDate, plan.endDate)} · {plan.entryCount}{" "}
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

      <section className="card p-5 sm:p-6" aria-labelledby="new-plan-heading">
        <h2 id="new-plan-heading" className="font-heading text-xl mb-4">
          New plan
        </h2>
        <MealPlanForm initial={newPlan} />
      </section>
    </div>
  );
}
