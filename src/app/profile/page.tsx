import ProfileEditor from "@/components/ProfileEditor";
import { getProfile } from "@/lib/api/profile";
import { requireUser } from "@/lib/requireUser";

export default async function ProfilePage() {
  await requireUser();
  const profile = await getProfile();

  return (
    <div className="mx-auto w-full max-w-[1160px] px-8 pt-12 pb-16 max-sm:px-5 max-sm:pt-6">
      <h1 className="mb-2 font-heading text-5xl font-medium tracking-[-0.015em] max-sm:text-[32px]">Your profile</h1>
      <p className="mb-9 max-w-xl text-muted-foreground">
        Your body and activity, used for the calorie targets of every plan and in the Culinary Fit app.
        Goals and goal weights are set on each plan.
      </p>
      <ProfileEditor profile={profile} />
    </div>
  );
}
