// Plan dates are calendar days ("2026-10-13"), not instants. Date.parse reads a date-only ISO
// string as UTC midnight, so all arithmetic and formatting here stays in UTC — formatting in
// local time would show the previous day anywhere west of UTC.
const DAY_MS = 86_400_000;

const dayFormat = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});
const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

const weekdayFormat = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  timeZone: "UTC",
});

export const addDays = (iso: string, days: number) =>
  new Date(Date.parse(iso) + days * DAY_MS).toISOString().slice(0, 10);

/** Every day from start to end, inclusive. ISO strings compare correctly as text. */
export function daysBetween(start: string, end: string) {
  const days: string[] = [];
  for (let day = start; day <= end; day = addDays(day, 1)) days.push(day);
  return days;
}

/** "Tue, Oct 14" */
export const formatDay = (iso: string) => dayFormat.format(Date.parse(iso));

/** "Tue" */
export const formatWeekday = (iso: string) => weekdayFormat.format(Date.parse(iso));

/** "Oct 13" */
export const formatDate = (iso: string) => dateFormat.format(Date.parse(iso));

/** "Oct 13 – Oct 19" */
export const formatRange = (start: string, end: string) =>
  `${formatDate(start)} – ${formatDate(end)}`;

// ponytail: server components call this, so "today" is the server's day, not the viewer's —
// off by one near midnight when they're in different zones. Pass the viewer's zone in if it
// matters.
/** Today in the local time zone: the browser's, or the server's when rendered there. */
export function today() {
  const now = new Date();
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()]
    .map((part) => String(part).padStart(2, "0"))
    .join("-");
}
