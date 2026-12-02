// PickerSelect — picker select beside the native Select, not a replacement.
// Phone stages the pick and commits only on Done; closing discards staging.
// With `name`, only the committed value rides the hidden input.
// Contract: README, "Additions from the empkit register".

import { useEffect, useState } from "react";
import { ChevronRight } from "lucide-react";
import { useIsPhone } from "../../lib/responsive";
import { GroupedList, RadioRow, Row } from "../display/GroupedList";
import { Sheet } from "../shell/Sheet";
import { Button } from "./Button";
import { SearchField } from "./SearchField";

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
   *  once, and the filter's Enter commits its top match
   *  through here too — no second path. */
  const pickDesktop = (optionValue: string) => {
    onCommit(optionValue);
    setOpen(false);
  };

  /** Wired to SearchField's onSubmit: its guard runs
   *  first, so this commit can never submit the host
   *  form. */
  const commitTopMatch = () => {
    const top = filtered.find((option) => !option.disabled);
    if (top) pickDesktop(top.value);
  };

  /** One option list, two commit shapes: phone stages,
   *  desktop commits. A disabled option is a plain muted
   *  row, not a pick that silently does nothing. */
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
            <ChevronRight
              size={16}
              strokeWidth={2}
              aria-hidden="true"
              className="shrink-0"
              style={{ color: "var(--ui-content-muted)" }}
            />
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
            onKeyDown={(e) => {
              if (e.key === "Escape") closePicker();
            }}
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
            <SearchField
              value={filter}
              onChange={setFilter}
              onSubmit={commitTopMatch}
              placeholder="Type to filter"
              ariaLabel={`Filter ${label}`}
              className="mb-3"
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
