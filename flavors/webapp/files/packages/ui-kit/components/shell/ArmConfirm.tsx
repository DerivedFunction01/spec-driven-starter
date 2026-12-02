// ArmConfirm — the commit guard: a lifecycle commit never fires on a
// single activation — the first arms in place with a plain-voice
// statement, only a second commits. Any change to `disarmKey`
// disarms, so the confirmed statement is the commit that fires.

import { type ReactNode, useState } from "react";
import { Button } from "../controls/Button";

export type ArmConfirmProps = {
  /** The control's own label, e.g. "Verify". */
  label: string;
  /** The armed form's label, e.g. "Confirm verify". */
  confirmLabel: string;
  /** The plain-voice statement shown while armed: the
   * action, its object, and its consequence. */
  statement: string;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  disabled?: boolean;
  /** Why the control is disabled, in plain voice —
   * rendered beside it. Required for the statement to
   * exist at all when disabled. */
  disabledReason?: string;
  /** A mutation is in flight (the wrapped button's busy
   * state): the control disables and any arm clears. */
  busy?: boolean;
  /** Everything the commit reads, serialized: any change
   * disarms. Pass the field values the commit will send. */
  disarmKey: string;
  onConfirm: () => void;
  children?: ReactNode;
};

export function ArmConfirm({
  label,
  confirmLabel,
  statement,
  variant = "secondary",
  disabled = false,
  disabledReason,
  busy = false,
  disarmKey,
  onConfirm,
}: ArmConfirmProps) {
  const [armed, setArmed] = useState(false);
  // Any change to what the commit reads disarms: the statement
  // confirmed must be the commit that fires. (State adjusted
  // during render — the prop-derived reset pattern.)
  const [armStamp, setArmStamp] = useState("");
  const stamp = `${disarmKey}|${busy ? "busy" : "idle"}`;
  if (armed && stamp !== armStamp) setArmed(false);
  const inert = disabled || busy;
  return (
    <span style={{ display: "inline-flex", flexDirection: "column", gap: "var(--ui-space-4)" }}>
      <span style={{ display: "inline-flex", alignItems: "center", gap: "var(--ui-space-8)" }}>
        <Button
          variant={variant}
          disabled={inert}
          onClick={() => {
            if (armed) {
              setArmed(false);
              onConfirm();
            } else {
              setArmStamp(stamp);
              setArmed(true);
            }
          }}
        >
          {armed ? confirmLabel : label}
        </Button>
        {disabled && disabledReason ? (
          <span
            style={{ color: "var(--ui-content-secondary)", fontSize: "var(--ui-font-size-sm)" }}
          >
            {disabledReason}
          </span>
        ) : null}
      </span>
      {armed && !inert ? (
        <span
          role="status"
          style={{ color: "var(--ui-content-secondary)", fontSize: "var(--ui-font-size-sm)" }}
        >
          {statement}
        </span>
      ) : null}
    </span>
  );
}
