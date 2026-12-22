import { notFound } from "next/navigation";
import FillPlanDialog from "@/components/FillPlanDialog";
import Link from "next/link";
import { GroceryListButton } from "@/components/NewGroceryList";
import { listGroceryLists } from "@/lib/api/groceryLists";
import MealPlanGrid from "@/components/MealPlanGrid";
import MealPlanSettings from "@/components/MealPlanSettings";
import PlanInfo, { planAims } from "@/components/PlanInfo";
import PlanWebRecipes from "@/components/PlanWebRecipes";
import { getProfile } from "@/lib/api/profile";
import { ApiError } from "@/lib/api/client";
import { getMealPlan } from "@/lib/api/mealPlans";
import { getTags } from "@/lib/api/tags";
import { MEAL_TYPES } from "@/lib/api/types";
import { daysBetween, formatDate, today } from "@/lib/dates";
import { inSlot } from "@/lib/plan";
import { requireUser } from "@/lib/requireUser";

export default async function MealPlanPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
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

  const [tags, lists, profile] = await Promise.all([
    getTags().catch(() => []),
    listGroceryLists(),
    getProfile(),
  ]);
  const groceryList = lists.find((list) => list.mealPlanId === plan.id);
  const now = today();
  // Uses the server's today (see dates.ts); the dialog itself defaults "from" to the viewer's.
  const canFill = daysBetween(plan.startDate, plan.endDate).some(
    (day) =>
      day >= now &&
      MEAL_TYPES.some((meal) => !plan.entries.some(inSlot(day, meal))),
  );

  const days = daysBetween(plan.startDate, plan.endDate);
  const slots = days.length * MEAL_TYPES.length;
  const planned = days.reduce(
    (n, day) => n + MEAL_TYPES.filter((meal) => plan.entries.some(inSlot(day, meal))).length,
    0,
  );

  // Layout from the "Saved plan" design: header with actions, then the plan a week at a time.
  return (
    <div className="container mx-auto max-w-6xl px-5 py-6 text-lg leading-normal sm:px-8 sm:py-12">
      <div className="flex flex-col gap-9">
        <header className="flex flex-wrap items-start justify-between gap-x-8 gap-y-5">
          <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-1.5">
            <h1 className="font-heading text-[clamp(32px,4vw,46px)] leading-[1.15] [overflow-wrap:anywhere]">
              {plan.name}
            </h1>
            <p className="text-[19px] text-muted-foreground">
              {formatDate(plan.startDate)} to {formatDate(plan.endDate)}.{" "}
              {planned === 0
                ? "Nothing planned yet. Auto-fill from your recipes, or add meals one at a time."
                : `${planned} of ${slots} meals planned.`}
            </p>
          </div>
          <MealPlanSettings id={plan.id}>
            <FillPlanDialog
              planId={plan.id}
              startDate={plan.startDate}
              endDate={plan.endDate}
              tags={tags.map((tag) => tag.name)}
              canFill={canFill}
            />
            <PlanWebRecipes
              planId={plan.id}
              startDate={plan.startDate}
              endDate={plan.endDate}
              settings={plan.settings}
            />
            {/* Longer plans get a list per week, under each week of the grid. */}
            {days.length <= 7 &&
              (groceryList ? (
                <Link
                  href={`/meal-plan/grocery-list/${groceryList.id}`}
                  className="secondaryButton"
                >
                  Grocery list
                </Link>
              ) : (
                <GroceryListButton plan={plan} />
              ))}
          </MealPlanSettings>
        </header>
        <PlanInfo settings={plan.settings} profile={profile} />
        <MealPlanGrid
          plan={plan}
          aims={planAims(plan.settings, profile).aims}
          lists={lists.filter((list) => list.mealPlanId === plan.id)}
        />
      </div>
    </div>
  );
}
