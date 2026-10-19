import AddEntryDialog from "./AddEntryDialog";
import MealPlanEntryItem from "./MealPlanEntryItem";
import { MEAL_TYPES, type MealPlanDetail, type MealType } from "@/lib/api/types";
import { daysBetween, formatDay, today } from "@/lib/dates";

export default function MealPlanGrid({ plan }: { plan: MealPlanDetail }) {
  const days = daysBetween(plan.startDate, plan.endDate);
  // A table can't scroll sideways on a phone and gets cramped past 7 columns, so longer plans
  // get one table per week.
  const weeks = Array.from({ length: Math.ceil(days.length / 7) }, (_, i) =>
    days.slice(i * 7, i * 7 + 7)
  );
  const now = today();

  // The API returns entries in grid order, so filtering keeps them sorted within a slot.
  const slot = (day: string, meal: MealType) => {
    const label = `${formatDay(day)} ${meal}`;
    return (
      <div className="flex flex-col gap-1.5">
        {plan.entries
          .filter((entry) => entry.plannedDate === day && entry.mealType === meal)
          .map((entry) => (
            <MealPlanEntryItem key={entry.id} planId={plan.id} entry={entry} days={days} slotLabel={label} />
          ))}
        <AddEntryDialog planId={plan.id} plannedDate={day} mealType={meal} slotLabel={label} />
      </div>
    );
  };

  return (
    <>
      <div className="hidden flex-col gap-8 sm:flex">
        {weeks.map((week) => (
          <table key={week[0]} className="card w-full table-fixed border-separate border-spacing-0 overflow-hidden">
            <thead>
              <tr>
                <td className="w-24 border-b border-border" />
                {week.map((day) => (
                  <th
                    key={day}
                    scope="col"
                    className={`border-b border-border p-2 text-sm font-medium ${
                      day === now ? "bg-primary text-primary-foreground" : ""
                    }`}
                  >
                    {formatDay(day)}
                    {day === now && <span className="sr-only"> (today)</span>}
                  </th>
                ))}
                {/* Pads a short last week so its columns line up with the weeks above. */}
                {Array.from({ length: 7 - week.length }, (_, i) => (
                  <td key={i} className="border-b border-border" />
                ))}
              </tr>
            </thead>
            <tbody>
              {MEAL_TYPES.map((meal) => (
                <tr key={meal}>
                  <th scope="row" className="p-2 text-left align-top text-sm font-medium capitalize">
                    {meal}
                  </th>
                  {week.map((day) => (
                    <td key={day} className={`p-1.5 align-top ${day === now ? "bg-primary/5" : ""}`}>
                      {slot(day, meal)}
                    </td>
                  ))}
                  {Array.from({ length: 7 - week.length }, (_, i) => (
                    <td key={i} />
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        ))}
      </div>

      <div className="flex flex-col gap-4 sm:hidden">
        {days.map((day) => (
          <section
            key={day}
            aria-labelledby={`day-${day}`}
            className={`card p-4 ${day === now ? "border-primary" : ""}`}
          >
            <h2 id={`day-${day}`} className="font-heading text-lg mb-3">
              {formatDay(day)}
              {day === now && <span className="chip ml-2 text-xs">Today</span>}
            </h2>
            <div className="flex flex-col gap-3">
              {MEAL_TYPES.map((meal) => (
                <div key={meal}>
                  <h3 className="mb-1 text-sm font-medium capitalize text-muted-foreground">{meal}</h3>
                  {slot(day, meal)}
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
