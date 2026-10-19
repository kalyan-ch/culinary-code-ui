// Asserts lib/dates.ts never shifts a day, even west of UTC.
// Run: TZ=America/Los_Angeles node --experimental-strip-types scripts/check-dates.mjs
import assert from "node:assert/strict";
import { addDays, daysBetween, formatDay, formatRange, thisMonday } from "../src/lib/dates.ts";

assert.equal(formatDay("2026-10-13"), "Tue, Oct 13");
assert.equal(formatRange("2026-10-13", "2026-10-19"), "Oct 13 – Oct 19");
assert.equal(addDays("2026-10-31", 1), "2026-11-01");
assert.equal(addDays("2026-03-08", 1), "2026-03-09"); // US DST start
assert.deepEqual(daysBetween("2026-12-30", "2027-01-01"), ["2026-12-30", "2026-12-31", "2027-01-01"]);
assert.equal(new Date(Date.parse(thisMonday())).getUTCDay(), 1);
console.log("dates ok");
