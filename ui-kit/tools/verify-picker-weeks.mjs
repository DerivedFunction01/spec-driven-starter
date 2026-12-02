// verify-picker-weeks — deterministic pins for
// lib/picker-weeks, the DatePicker's layout function.
// Fixture ISO strings only: no DOM, no clock, no live
// data. Run with bun (the kit's TS lib imports directly):
//
//   bun tools/verify-picker-weeks.mjs
//
// Exit 0 iff every pin holds. The pins fix the contract
// the picker renders by: full weeks containing the month,
// out-of-month days present and pickable, only the
// min/max bounds disable, and addMonths clamping the day
// to the target month's length.

import { addMonths, buildPickerWeeks } from "../lib/picker-weeks.ts";

let failures = 0;
function pin(name, cond, detail) {
  if (cond) {
    console.log(`ok ${name}`);
  } else {
    failures += 1;
    console.log(`FAIL ${name}${detail ? ` — ${detail}` : ""}`);
  }
}
const flat = (weeks) => weeks.flat();
const byIso = (weeks, iso) => flat(weeks).find((d) => d.iso === iso);

// Month index 1, Monday-first: the 1st is a Sunday, so
// the grid opens on the preceding Monday and runs 5 weeks.
const febMon = buildPickerWeeks({ year: 2026, month: 1, todayISO: "2026-12-01" });
pin("feb-monday week count", febMon.length === 5, `got ${febMon.length}`);
pin("feb-monday first cell", febMon[0][0].iso === "2026-01-26", febMon[0][0].iso);
pin("feb-monday last cell", febMon[4][6].iso === "2026-03-01", febMon[4][6].iso);
pin(
  "feb-monday in-month count",
  flat(febMon).filter((d) => d.inMonth).length === 28,
);
pin(
  "out-of-month pickable",
  byIso(febMon, "2026-01-26").inMonth === false &&
    byIso(febMon, "2026-01-26").disabled === false,
);

// Month index 1, Sunday-first: the grid opens on the 1st.
const febSun = buildPickerWeeks({
  year: 2026,
  month: 1,
  weekStartsOn: 0,
  todayISO: "2026-12-01",
});
pin("feb-sunday first cell", febSun[0][0].iso === "2026-02-01", febSun[0][0].iso);

// A 6-week month: month index 7, Monday-first (the 1st is a
// Saturday; the 31st is a Monday).
const aug = buildPickerWeeks({ year: 2026, month: 7, todayISO: "2026-12-01" });
pin("august week count", aug.length === 6, `got ${aug.length}`);
pin(
  "august in-month count",
  flat(aug).filter((d) => d.inMonth).length === 31,
);

// Today flag rides the served todayISO, never the clock.
const dec = buildPickerWeeks({ year: 2026, month: 11, todayISO: "2026-12-01" });
pin("today flagged", byIso(dec, "2026-12-01").isToday === true);
pin(
  "only one today",
  flat(dec).filter((d) => d.isToday).length === 1,
);

// Bounds disable — including an out-of-month day past the
// max, while an in-bounds out-of-month day stays pickable.
const bounded = buildPickerWeeks({
  year: 2026,
  month: 11,
  todayISO: "2026-12-01",
  minISO: "2026-12-02",
  maxISO: "2027-01-02",
});
pin("below min disabled", byIso(bounded, "2026-11-30").disabled === true);
pin("below min in-month disabled", byIso(bounded, "2026-12-01").disabled === true);
pin(
  "out-of-month in bounds pickable",
  byIso(bounded, "2027-01-01").disabled === false,
);
pin("above max disabled", byIso(bounded, "2027-01-03").disabled === true);

// addMonths: clamp, year roll, negative delta.
pin("addMonths clamp", addMonths("2026-01-31", 1) === "2026-02-28", addMonths("2026-01-31", 1));
pin("addMonths year roll", addMonths("2026-12-15", 1) === "2027-01-15");
pin("addMonths negative", addMonths("2026-03-31", -1) === "2026-02-28", addMonths("2026-03-31", -1));
pin("addMonths plain", addMonths("2026-06-10", 2) === "2026-08-10");

if (failures > 0) {
  console.log(`verify-picker-weeks: ${failures} failure(s)`);
  process.exit(1);
}
console.log("verify-picker-weeks: all pins hold");
