import { notFound } from "next/navigation";
import FillPlanDialog from "@/components/FillPlanDialog";
import MealPlanGrid, { inSlot } from "@/components/MealPlanGrid";
import MealPlanSettings from "@/components/MealPlanSettings";
import { ApiError } from "@/lib/api/client";
import { getMealPlan } from "@/lib/api/mealPlans";
import { getTags } from "@/lib/api/tags";
import { MEAL_TYPES } from "@/lib/api/types";
import { daysBetween, formatRange, today } from "@/lib/dates";
import { requireUser } from "@/lib/requireUser";

export default async function MealPlanPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const { id } = await params;

  let plan;
  try {
    plan = await getMealPlan(id);
  } catch (err) {
    // Plans are never public: someone else's plan is a 404 too.
    if (err instanceof ApiError && (err.status === 404 || err.status === 400)) {
      notFound();
    }
    throw err;
  }

  const tags = await getTags().catch(() => []);
  const now = today();
  // Uses the server's today (see dates.ts); the dialog itself defaults "from" to the viewer's.
  const canFill = daysBetween(plan.startDate, plan.endDate).some(
    (day) => day >= now && MEAL_TYPES.some((meal) => !plan.entries.some(inSlot(day, meal)))
  );

  return (
    <div className="container mx-auto px-4 py-10 sm:py-14">
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-heading text-4xl break-words">{plan.name}</h1>
          <p className="mt-2 text-muted-foreground">{formatRange(plan.startDate, plan.endDate)}</p>
        </div>
        <MealPlanSettings
          id={plan.id}
          plan={{ name: plan.name, startDate: plan.startDate, endDate: plan.endDate }}
        >
          <FillPlanDialog
            planId={plan.id}
            startDate={plan.startDate}
            endDate={plan.endDate}
            tags={tags.map((tag) => tag.name)}
            canFill={canFill}
          />
        </MealPlanSettings>
      </div>
      <MealPlanGrid plan={plan} />
    </div>
  );
}
