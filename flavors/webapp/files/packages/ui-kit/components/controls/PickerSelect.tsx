// PickerSelect — the picker select: an additional
// select form beside the native Select, NOT a
// replacement for it. The native Select remains the
// default everywhere; this form applies only where a
// native select cannot carry the surface — more than
// ten options, served per-option state, or a staged
// commit the surface requires (the plan's recorded
// usage boundary).
// The face is a grouped row: the label sits left in a
// slot floored at min-content, so it can never be
// painted over; the value region flexes and wraps — a
// long value wraps to its own line rather than
// truncating or running under the label — and the
// chevron owns a fixed right slot. The face shows the
// served value label (`valueLabel`, falling back to
// the matching option's label) or "Not set" in the
// not-set dress.
// Two presentations on the one responsive seam: phone
// is the kit Sheet listing the options as radio rows,
// the pick STAGED in local state and committed only
// by the foot's one primary act ("Done") — closing
// discards the staging. Desktop is an anchored panel
// under the face with a filter input at its head and
// immediate commit on pick; Escape and outside-press
// close it, and there is nothing staged to discard.
// The filter carries the SearchField Enter discipline:
// Enter is preventDefaulted FIRST, unconditionally,
// so the filter can never submit its host form; then
// Enter commits the top matching option through the
// ordinary pick path. An empty filter result renders
// "No options match." as a plain line.
// Form-post carriage: with a `name`, the COMMITTED
// value alone rides a hidden input; a merely staged
// pick never reaches it. The component holds no option
// state beyond the open editor's staging and filter.
// Contract: README, "Additions from the empkit register".

import { type KeyboardEvent, useEffect, useState } from "react";
import { useIsPhone } from "../../lib/responsive";
import { GroupedList, RadioRow, Row } from "../display/GroupedList";
import { Sheet } from "../shell/Sheet";
import { Button } from "./Button";
import { FIELD_CLASSES, FIELD_STYLE } from "./Fields";

export type PickerSelectOption = {
  value: string;
  label: string;
  disabled?: boolean;
};

export type PickerSelectProps = {
  label: string;
  options: PickerSelectOption[];
  /** The committed value, or null when unset. */
  value: string | null;
  /** The committed value's display label, served.
   *  Falls back to the matching option's label. */
  valueLabel?: string;
  onCommit: (value: string) => void;
  /** Form-post carriage for the committed value. */
  name?: string;
  /** Overrides the label-derived accessible name of
   *  the face (surfaces with several same-label
   *  pickers). */
  ariaLabel?: string;
  disabled?: boolean;
};

/** The push chevron — the same inline SVG the row
 *  family carries (8×13, 2px round-cap stroke), in its
 *  fixed slot; it never rotates (rotation is the
 *  fold's glyph, not the push's). */
function Chevron() {
  return (
    <svg
      width="8"
      height="13"
      viewBox="0 0 8 13"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
      className="shrink-0"
      style={{ color: "var(--ui-content-muted)" }}
    >
      <path d="M1.5 1.5 6.5 6.5 1.5 11.5" />
    </svg>
  );
}

export function PickerSelect({
  label,
  options,
  value,
  valueLabel,
  onCommit,
  name,
  ariaLabel,
  disabled = false,
}: PickerSelectProps) {
  const isPhone = useIsPhone();
  const [open, setOpen] = useState(false);
  const [staged, setStaged] = useState<string | null>(value);
  const [filter, setFilter] = useState("");

  const displayLabel =
    value === null
      ? undefined
      : (valueLabel ?? options.find((option) => option.value === value)?.label ?? value);

  const openPicker = () => {
    if (disabled) return;
    setStaged(value);
    setFilter("");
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

  const filtered = options.filter((option) =>
    option.label.toLowerCase().includes(filter.trim().toLowerCase()),
  );

  /** The ordinary pick path: desktop picks commit at
   *  once through here, and the filter's Enter commits
   *  its top match through here too — no second path. */
  const pickDesktop = (optionValue: string) => {
    onCommit(optionValue);
    setOpen(false);
  };

  const handleFilterKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      // The Enter guard: unconditional, and BEFORE any
      // commit — a search box never submits its host
      // form.
      e.preventDefault();
      const top = filtered.find((option) => !option.disabled);
      if (top) pickDesktop(top.value);
    }
  };

  /** One option list, two commit shapes: the phone
   *  list stages, the desktop list commits. A disabled
   *  option renders as a plain muted row in both — it
   *  is not a pick that silently does nothing. */
  const optionList = (onPick: (optionValue: string) => void, selected: string | null) => (
    <div role="radiogroup" aria-label={ariaLabel ?? label}>
      <GroupedList>
        {filtered.length === 0 ? (
          <div
            className="px-3.5 py-[11px] text-sm"
            style={{ color: "var(--ui-content-secondary)" }}
          >
            No options match.
          </div>
        ) : (
          filtered.map((option) =>
            option.disabled ? (
              <Row
                key={option.value}
                label={
                  <span style={{ color: "var(--ui-content-muted)" }}>{option.label}</span>
                }
              />
            ) : (
              <RadioRow
                key={option.value}
                label={option.label}
                selected={selected === option.value}
                onSelect={() => onPick(option.value)}
              />
            ),
          )
        )}
      </GroupedList>
    </div>
  );

  return (
    <div className="relative">
      <GroupedList>
        <button
          type="button"
          aria-label={ariaLabel ?? label}
          aria-expanded={open}
          disabled={disabled}
          onClick={openPicker}
          className="flex min-h-[47px] w-full flex-wrap items-center gap-3 border-0 bg-transparent px-3.5 py-[11px] text-left hover:bg-(--ui-surface-1) focus-visible:outline-2 focus-visible:outline-(--ui-focus-ring) disabled:cursor-not-allowed disabled:opacity-55"
        >
          <span
            className="text-[14.5px] font-medium"
            style={{ color: "var(--ui-content-primary)", minWidth: "min-content" }}
          >
            {label}
          </span>
          <span
            className="min-w-0 flex-1 text-right text-sm [overflow-wrap:anywhere]"
            style={{
              color:
                value === null
                  ? "var(--ui-content-secondary)"
                  : "var(--ui-content-primary)",
            }}
          >
            {value === null ? "Not set" : displayLabel}
          </span>
          <span className="flex flex-none items-center">
            <Chevron />
          </span>
        </button>
      </GroupedList>
      {name ? <input type="hidden" name={name} value={value ?? ""} /> : null}
      {open && isPhone ? (
        <Sheet
          open={open}
          title={ariaLabel ?? label}
          onClose={closePicker}
          footer={
            <>
              <Button variant="secondary" onClick={closePicker}>
                Cancel
              </Button>
              <Button
                variant="primary"
                disabled={staged === null}
                onClick={() => {
                  if (staged !== null) onCommit(staged);
                  setOpen(false);
                }}
              >
                Done
              </Button>
            </>
          }
        >
          {optionList(setStaged, staged)}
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
            aria-label={ariaLabel ?? label}
            className="absolute inset-x-0 top-full z-50 mt-2"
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
            <input
              type="search"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              onKeyDown={handleFilterKeyDown}
              placeholder="Type to filter"
              aria-label={`Filter ${label}`}
              className={[
                FIELD_CLASSES,
                "mb-3",
                "[&::-webkit-search-cancel-button]:hidden",
                "[&::-webkit-search-decoration]:hidden",
              ].join(" ")}
              style={{ ...FIELD_STYLE }}
            />
            <div className="max-h-[320px] overflow-y-auto">
              {optionList(pickDesktop, value)}
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
