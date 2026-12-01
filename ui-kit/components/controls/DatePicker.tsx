// DatePicker — THE date picker: a kit month grid,
// never the browser's native date input (native inputs
// are unthemeable and cannot render served day states).
// The face is a grouped row (label + the full served
// date label, or "Not set") — composed from the kit's
// own GroupedList + Row, whose onClick form is the
// button, so the face is the row anatomy itself, not a
// copy of it. Two presentations on the one responsive
// seam: phone is the kit Sheet with a STAGED pick
// committed only by the foot's one primary act ("Done")
// — closing discards the staging; desktop is an
// anchored panel under the face committing at once —
// Escape and outside-press close it, and there is
// nothing staged to discard. Form-post carriage: with
// a `name`, the COMMITTED value alone rides a hidden
// input; a merely staged pick never reaches it.
// No date library and no internal date formatting: the
// value's label arrives served (`valueLabel`), day
// states arrive served (`dayState`), and the only
// strings the component composes are calendar names
// from its own constants (month/weekday naming is
// calendar vocabulary, not served-data formatting) and
// the tiles' accessible names, built from served parts.
// The grid is Monday-first; `picker-weeks` carries the
// Sunday-first form for consumers that need it.
// Contract: README, "Additions from the empkit register".
import { useEffect, useState } from "react";
import { addMonths, buildPickerWeeks, type PickerDay } from "../../lib/picker-weeks";
import { useIsPhone } from "../../lib/responsive";
import { GroupedList, Row } from "../display/GroupedList";
import { CalendarTile } from "../display/CalendarTile";
import { Sheet } from "../shell/Sheet";
import { Button } from "./Button";

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** Weekday short names, Monday-first (the grid's form). */
const WEEKDAY_NAMES = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

export type DatePickerDayState = { closed?: boolean; reason?: string };

export type DatePickerProps = {
  label: string;
  /** The committed day, ISO YYYY-MM-DD, or null. */
  valueISO: string | null;
  /** The committed day's full label, served. */
  valueLabel?: string;
  onCommit: (iso: string) => void;
  /** Served per-day state: closed days render their
   *  reason in the tile's accessible name and are not
   *  pickable. */
  dayState?: (iso: string) => DatePickerDayState | undefined;
  minISO?: string;
  maxISO?: string;
  /** The caller's clock: the day "today" names. */
  todayISO: string;
  /** Form-post carriage for the committed value. */
  name?: string;
};

function monthKey(iso: string): number {
  return Number(iso.slice(0, 4)) * 12 + (Number(iso.slice(5, 7)) - 1);
}

function ChevronButton({
  direction,
  ariaLabel,
  disabled,
  onClick,
}: {
  direction: "prev" | "next";
  ariaLabel: string;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={onClick}
      className="flex h-[38px] w-[38px] cursor-pointer items-center justify-center border-0 bg-transparent disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-(--ui-focus-ring) [@media(pointer:coarse)]:h-[44px] [@media(pointer:coarse)]:w-[44px]"
      style={{ color: "var(--ui-content-secondary)", borderRadius: "var(--ui-button-radius)" }}
    >
      <svg
        width="8"
        height="13"
        viewBox="0 0 8 13"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        aria-hidden="true"
        style={direction === "prev" ? { transform: "rotate(180deg)" } : undefined}
      >
        <path d="M1.5 1.5 6.5 6.5 1.5 11.5" />
      </svg>
    </button>
  );
}

function MonthGrid({
  viewISO,
  selectedISO,
  onViewChange,
  onPick,
  dayState,
  minISO,
  maxISO,
  todayISO,
}: {
  viewISO: string;
  selectedISO: string | null;
  onViewChange: (iso: string) => void;
  onPick: (iso: string) => void;
  dayState?: DatePickerProps["dayState"];
  minISO?: string;
  maxISO?: string;
  todayISO: string;
}) {
  const year = Number(viewISO.slice(0, 4));
  const month = Number(viewISO.slice(5, 7)) - 1;
  const weeks = buildPickerWeeks({ year, month, todayISO, minISO, maxISO });
  const viewKey = monthKey(viewISO);
  const prevDisabled = minISO !== undefined && viewKey <= monthKey(minISO);
  const nextDisabled = maxISO !== undefined && viewKey >= monthKey(maxISO);
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <ChevronButton
          direction="prev"
          ariaLabel="Previous month"
          disabled={prevDisabled}
          onClick={() => onViewChange(addMonths(viewISO, -1))}
        />
        <div className="text-[14.5px] font-semibold" style={{ color: "var(--ui-content-primary)" }}>
          {MONTH_NAMES[month]} {year}
        </div>
        <ChevronButton
          direction="next"
          ariaLabel="Next month"
          disabled={nextDisabled}
          onClick={() => onViewChange(addMonths(viewISO, 1))}
        />
      </div>
      <div className="grid grid-cols-7 gap-1">
        {WEEKDAY_NAMES.map((name) => (
          <div
            key={name}
            className="pb-1 text-center text-[11px] font-bold tracking-[0.07em] uppercase"
            style={{ color: "var(--ui-content-secondary)" }}
          >
            {name}
          </div>
        ))}
        {weeks.flatMap((week) =>
          week.map((day: PickerDay) => {
            const state = dayState?.(day.iso);
            const closed = state?.closed ?? false;
            const pickable = !day.disabled && !closed;
            const tileLabel = closed
              ? `${MONTH_NAMES[Number(day.iso.slice(5, 7)) - 1]} ${day.day} — Closed${state?.reason ? ` — ${state.reason}` : ""}`
              : `${MONTH_NAMES[Number(day.iso.slice(5, 7)) - 1]} ${day.day}`;
            return (
              <CalendarTile
                key={day.iso}
                iso={day.iso}
                day={day.day}
                inMonth={day.inMonth}
                today={day.isToday}
                selected={selectedISO !== null && day.iso === selectedISO}
                closed={closed}
                closedReason={state?.reason}
                disabled={day.disabled}
                label={tileLabel}
                onSelect={pickable ? onPick : undefined}
              />
            );
          }),
        )}
      </div>
    </div>
  );
}

export function DatePicker({
  label,
  valueISO,
  valueLabel,
  onCommit,
  dayState,
  minISO,
  maxISO,
  todayISO,
  name,
}: DatePickerProps) {
  const isPhone = useIsPhone();
  const [open, setOpen] = useState(false);
  const [viewISO, setViewISO] = useState<string>(valueISO ?? todayISO);
  const [stagedISO, setStagedISO] = useState<string | null>(valueISO);

  const openPicker = () => {
    setViewISO(valueISO ?? todayISO);
    setStagedISO(valueISO);
    setOpen(true);
  };
  const closePicker = () => setOpen(false);

  useEffect(() => {
    if (!open || isPhone) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, isPhone]);

  const grid = (
    <MonthGrid
      viewISO={viewISO}
      selectedISO={isPhone ? stagedISO : valueISO}
      onViewChange={setViewISO}
      onPick={(iso) => {
        if (isPhone) {
          setStagedISO(iso);
        } else {
          onCommit(iso);
          setOpen(false);
        }
      }}
      dayState={dayState}
      minISO={minISO}
      maxISO={maxISO}
      todayISO={todayISO}
    />
  );

  return (
    <div className="relative">
      <GroupedList>
        <Row
          label={label}
          end={
            <span
              style={{
                color: valueISO
                  ? "var(--ui-content-primary)"
                  : "var(--ui-content-secondary)",
              }}
            >
              {valueISO ? (valueLabel ?? valueISO) : "Not set"}
            </span>
          }
          chevron
          onClick={openPicker}
        />
      </GroupedList>
      {name ? <input type="hidden" name={name} value={valueISO ?? ""} /> : null}
      {open && isPhone ? (
        <Sheet
          open={open}
          title={label}
          onClose={closePicker}
          footer={
            <>
              <Button variant="secondary" onClick={closePicker}>
                Cancel
              </Button>
              <Button
                variant="primary"
                disabled={stagedISO === null}
                onClick={() => {
                  if (stagedISO !== null) onCommit(stagedISO);
                  setOpen(false);
                }}
              >
                Done
              </Button>
            </>
          }
        >
          {grid}
        </Sheet>
      ) : null}
      {open && !isPhone ? (
        <>
          <button
            type="button"
            aria-label="Dismiss"
            onClick={closePicker}
            className="fixed inset-0 z-40 cursor-default border-0 bg-transparent"
          />
          <div
            role="dialog"
            aria-label={label}
            className="absolute inset-x-0 top-full z-50 mt-2 w-[min(360px,90vw)]"
            style={{
              backgroundColor: "var(--ui-surface-3)",
              borderColor: "var(--ui-border-default)",
              borderStyle: "solid",
              borderWidth: 1,
              borderRadius: "var(--ui-panel-radius)",
              boxShadow: "var(--ui-shadow-overlay)",
              padding: "var(--ui-panel-padding)",
              color: "var(--ui-content-primary)",
            }}
          >
            {grid}
          </div>
        </>
      ) : null}
    </div>
  );
}
