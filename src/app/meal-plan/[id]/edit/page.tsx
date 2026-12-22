import { notFound } from "next/navigation";
import PlanWizard from "@/components/plan-wizard/PlanWizard";
import { ApiError } from "@/lib/api/client";
import { getMealPlan } from "@/lib/api/mealPlans";
import { getProfile } from "@/lib/api/profile";
import { requireUser } from "@/lib/requireUser";

/** "Edit" on a plan: the wizard, prefilled from the plan, saving over it. */
export default async function EditMealPlanPage({ params }: { params: Promise<{ id: string }> }) {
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
  const profile = await getProfile();

  return (
    <div className="mx-auto w-full max-w-[1160px] px-8 pt-12 pb-16 max-sm:px-5 max-sm:pt-6 max-sm:pb-0">
      <h1 className="mb-7 font-heading text-5xl font-medium tracking-[-0.015em] break-words max-sm:text-[32px]">
        Edit {plan.name}
      </h1>
      <PlanWizard profile={profile} plan={plan} />
    </div>
  );
}
