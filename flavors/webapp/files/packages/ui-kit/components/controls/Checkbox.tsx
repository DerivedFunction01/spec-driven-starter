// Checkbox + Radio — selection controls rendering as <button> with the ARIA role;
// group semantics (radiogroup, arrow keys) are the consumer's wrapper.
// The circle's box is locked (see LOCKED_BOX): no parent or global rule may stretch it.
// Bare controls carry the label as accessible name only; form groups use LabeledCheckbox.
import { type CSSProperties } from "react";
import { Check } from "lucide-react";

const LOCKED_BOX = (size: number): CSSProperties => ({
  width: size,
  height: size,
  minWidth: size,
  minHeight: size,
  maxWidth: size,
  maxHeight: size,
  flex: `0 0 ${size}px`,
  flexShrink: 0,
  alignSelf: "center",
  borderRadius: "50%",
});

export type CheckboxProps = {
  checked: boolean;
  /** Present ⇒ the box toggles. Absent ⇒ display-only. */
  onChange?: (checked: boolean) => void;
  /** The accessible name (the todo's title, the option). */
  label: string;
  disabled?: boolean;
  className?: string;
};

/** Checkbox — a circle, 24px, done-green when checked
 *  (the status table's done hue), white check. */
export function Checkbox({ checked, onChange, label, disabled = false, className }: CheckboxProps) {
  const style: CSSProperties = {
    ...LOCKED_BOX(24),
    backgroundColor: checked ? "var(--ui-status-done)" : "transparent",
    border: `2px solid ${checked ? "var(--ui-status-done)" : "var(--ui-field-border)"}`,
    color: "#fff",
    padding: 0,
  };
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation();
        onChange?.(!checked);
      }}
      className={[
        "ui-checkbox flex items-center justify-center focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-(--ui-focus-ring)",
        disabled ? "cursor-not-allowed opacity-55" : onChange ? "cursor-pointer" : "",
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
      style={style}
    >
      {checked ? <Check size={13} strokeWidth={3.2} aria-hidden="true" /> : null}
    </button>
  );
}

export type RadioProps = {
  checked: boolean;
  /** Present ⇒ selecting fires. Absent ⇒ display-only. */
  onSelect?: () => void;
  /** The accessible name (the option's label). */
  label: string;
  disabled?: boolean;
  className?: string;
};

/** Radio — standalone locked circle. For a full-width
 *  option row with a checkmark, see RadioRow in GroupedList.tsx. */
export function Radio({ checked, onSelect, label, disabled = false, className }: RadioProps) {
  const style: CSSProperties = {
    ...LOCKED_BOX(24),
    backgroundColor: "transparent",
    border: `2px solid ${checked ? "var(--ui-accent)" : "var(--ui-field-border)"}`,
    padding: 0,
  };
  return (
    <button
      type="button"
      role="radio"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation();
        onSelect?.();
      }}
      className={[
        "flex items-center justify-center focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-(--ui-focus-ring)",
        disabled ? "cursor-not-allowed opacity-55" : onSelect ? "cursor-pointer" : "",
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
      style={style}
    >
      {checked ? (
        <span
          aria-hidden="true"
          className="inline-block rounded-full"
          style={{ width: 10, height: 10, flex: "0 0 10px", backgroundColor: "var(--ui-accent)" }}
        />
      ) : null}
    </button>
  );
}

export type LabeledCheckboxProps = {
  /** The label, rendered as visible text beside the
   *  circle and carried as the control's accessible name. */
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
};

/** LabeledCheckbox — Checkbox plus visible label text; the whole row is the tap target.
 *  The circle's click stops propagation, so a tap on either part toggles exactly once. */
export function LabeledCheckbox({
  label,
  checked,
  onChange,
  disabled = false,
  className,
}: LabeledCheckboxProps) {
  return (
    <div
      className={[
        "flex min-h-[40px] items-center gap-[10px]",
        disabled ? "cursor-not-allowed" : "cursor-pointer",
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
      onClick={() => {
        if (!disabled) onChange(!checked);
      }}
    >
      <Checkbox label={label} checked={checked} onChange={onChange} disabled={disabled} />
      <span className="text-sm">{label}</span>
    </div>
  );
}
