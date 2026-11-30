import PlanWizard from "@/components/plan-wizard/PlanWizard";
import { getProfile } from "@/lib/api/profile";
import { requireUser } from "@/lib/requireUser";

export default async function NewMealPlanPage() {
  await requireUser();
  const profile = await getProfile();

  return (
    <div className="mx-auto w-full max-w-[1160px] px-8 pt-12 pb-16 max-sm:px-5 max-sm:pt-6 max-sm:pb-0">
      <h1 className="mb-7 font-heading text-5xl font-medium tracking-[-0.015em] max-sm:text-[32px]">
        Plan my meals
      </h1>
      <PlanWizard profile={profile} />
    </div>
  );
}
