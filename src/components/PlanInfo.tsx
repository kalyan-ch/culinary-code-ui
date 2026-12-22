import Link from "next/link";
import { ACTIVITIES, GOALS, TARGETS, type PlanSettings, type Profile } from "@/lib/api/types";

type TargetKey = (typeof TARGETS)[number]["key"];

const fmt = (n: number) => Math.round(n).toLocaleString("en-US");
const nice = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).replace("-", " ");

/** 165 → "5 ft 5 in" */
function feet(cm: number) {
  const inches = Math.round(cm / 2.54);
  return `${Math.floor(inches / 12)} ft ${inches % 12} in`;
}

/**
 * The daily targets a plan aims at: the ones it was made with in the wizard, else the profile's
 * (marked as such), else none. Shared by the info cards and the plan's averages.
 */
export function planAims(
  settings: PlanSettings | null,
  profile?: Profile,
): { aims: Partial<Record<TargetKey, number>>; source: "plan" | "profile" | null } {
  const fromPlan = Object.fromEntries(
    TARGETS.filter((t) => settings?.[t.field]).map((t) => [t.key, Number(settings![t.field])]),
  ) as Partial<Record<TargetKey, number>>;
  if (Object.keys(fromPlan).length > 0) return { aims: fromPlan, source: "plan" };
  if (profile) return { aims: profile.targetsByGoal[settings?.goal ?? "maintain"], source: "profile" };
  return { aims: {}, source: null };
}

/** What the plan aims at and who it's for: daily targets beside the profile's details. */
export default function PlanInfo({
  settings,
  profile,
}: {
  settings: PlanSettings | null;
  profile?: Profile;
}) {
  const { aims, source } = planAims(settings, profile);
  const card = "flex min-w-0 flex-[1_1_320px] flex-col gap-3 rounded-[14px] bg-surface px-6 py-5";
  const label = (list: readonly (readonly string[])[], key: string) => list.find(([k]) => k === key)?.[1] ?? key;

  return (
    <div className="flex flex-wrap gap-4">
      <section aria-labelledby="plan-targets" className={card}>
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="plan-targets" className="text-lg font-bold">
            Daily targets
          </h2>
          {source && (
            <span className="text-sm text-muted-foreground">
              {source === "plan" ? "set for this plan" : "from your profile"}
            </span>
          )}
        </div>
        {Object.keys(aims).length > 0 ? (
          <>
            {aims.kcal && (
              <p className="text-[26px] leading-tight font-bold">
                {fmt(aims.kcal)} <span className="text-lg font-semibold">kcal a day</span>
              </p>
            )}
            <dl className="flex flex-wrap gap-x-8 gap-y-2">
              {TARGETS.filter((t) => t.key !== "kcal" && aims[t.key]).map((t) => (
                <div key={t.key}>
                  <dt className="text-[15px] text-muted-foreground">{t.label}</dt>
                  <dd className="font-semibold">
                    {fmt(aims[t.key]!)} {t.unit}
                  </dd>
                </div>
              ))}
            </dl>
          </>
        ) : (
          <p className="text-muted-foreground">No targets: this plan was made without them.</p>
        )}
        {settings?.goal && (
          <p className="font-semibold">
            {label(GOALS, settings.goal)}
            {settings.goalWeightKg ? ` to ${settings.goalWeightKg} kg` : ""}
          </p>
        )}
        {settings && (
          <p className="text-[15px] text-muted-foreground">
            {settings.diets?.length ? settings.diets.map(nice).join(", ") : "No diet limits"}
            {settings.mealTypes?.length ? ` · ${settings.mealTypes.map(nice).join(", ")}` : ""}
            {settings.maxTotalMinutes ? ` · up to ${settings.maxTotalMinutes} min` : ""}
          </p>
        )}
      </section>

      <section aria-labelledby="plan-about" className={card}>
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="plan-about" className="text-lg font-bold">
            About you
          </h2>
          <Link href="/profile" className="text-sm text-link underline underline-offset-4">
            Edit profile
          </Link>
        </div>
        {profile ? (
          <>
            <dl className="flex flex-wrap gap-x-8 gap-y-2">
              {[
                ["Sex", nice(profile.sex)],
                ["Age", `${profile.age}`],
                ["Height", `${fmt(profile.heightCm)} cm (${feet(profile.heightCm)})`],
                ["Weight", `${profile.weightKg} kg`],
              ].map(([term, value]) => (
                <div key={term}>
                  <dt className="text-[15px] text-muted-foreground">{term}</dt>
                  <dd className="font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="text-[15px] text-muted-foreground">
              {label(ACTIVITIES, profile.activity)} · about {fmt(profile.targetsByGoal.maintain.kcal)} kcal a day
              to maintain
            </p>
          </>
        ) : (
          <p className="text-muted-foreground">
            No details saved. Add them on your profile page to get calorie targets.
          </p>
        )}
      </section>
    </div>
  );
}
