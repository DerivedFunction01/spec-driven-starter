// Guard — severity routing for guarded acts: every guarded
// act routes through here, never its own guard chrome. The
// ladder is "none" | "arm" | "dialog"; type-to-confirm is
// deliberately not a rung — unrepresentable in the type.

import { type FormEvent, type ReactNode, useRef, useState } from "react";
import { Button, type ButtonVariant } from "../controls/Button";
import { ArmConfirm } from "./ArmConfirm";
import { Dialog } from "./Dialog";

/** The severity ladder. There is no type-to-confirm
 * member, by ruling: the rung is unrepresentable. */
export type GuardSeverity = "none" | "arm" | "dialog";

export type GuardProps = {
  severity: GuardSeverity;
  /** The trigger control's label, e.g. "Verify". */
  actionLabel: string;
  /** The commit control's label in the armed form and
   * the dialog. Defaults to `actionLabel`. */
  confirmLabel?: string;
  /** The arm rung's plain-voice statement: the action,
   * its object, and its consequence. Required in effect
   * for `severity="arm"` (ArmConfirm's own contract). */
  statement?: string;
  /** The dialog rung's title. Defaults to `actionLabel`. */
  confirmTitle?: string;
  /** The dialog rung's consequence text. */
  confirmDescription?: string;
  variant?: ButtonVariant;
  disabled?: boolean;
  /** Why the control is disabled, in plain voice —
   * rendered beside the arm rung's control. */
  disabledReason?: string;
  /** A mutation is in flight: the control disables and
   * any arm clears (the arm rung). */
  busy?: boolean;
  /** Everything the commit reads, serialized: any change
   * disarms the arm rung. Defaults to the empty stamp. */
  disarmKey?: string;
  onCommit: () => void;
  /** The dialog rung's body content, under its
   * description. Unused by the other rungs. */
  children?: ReactNode;
};

export function Guard({
  severity,
  actionLabel,
  confirmLabel,
  statement,
  confirmTitle,
  confirmDescription,
  variant = "secondary",
  disabled = false,
  disabledReason,
  busy = false,
  disarmKey = "",
  onCommit,
  children,
}: GuardProps) {
  const [dialogOpen, setDialogOpen] = useState(false);

  if (severity === "none") {
    return (
      <Button variant={variant} disabled={disabled || busy} onClick={onCommit}>
        {actionLabel}
      </Button>
    );
  }

  if (severity === "arm") {
    return (
      <ArmConfirm
        label={actionLabel}
        confirmLabel={confirmLabel ?? actionLabel}
        statement={statement ?? ""}
        variant={variant}
        disabled={disabled}
        disabledReason={disabledReason}
        busy={busy}
        disarmKey={disarmKey}
        onConfirm={onCommit}
      />
    );
  }

  return (
    <>
      <Button variant={variant} disabled={disabled || busy} onClick={() => setDialogOpen(true)}>
        {actionLabel}
      </Button>
      <Dialog
        open={dialogOpen}
        title={confirmTitle ?? actionLabel}
        description={confirmDescription}
        onClose={() => setDialogOpen(false)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              variant={variant}
              onClick={() => {
                setDialogOpen(false);
                onCommit();
              }}
            >
              {confirmLabel ?? actionLabel}
            </Button>
          </>
        }
      >
        {children}
      </Dialog>
    </>
  );
}

export type GuardFormProps = {
  /** The form's submit control label. */
  triggerLabel: string;
  confirmTitle: string;
  confirmDescription?: string;
  /** The dialog's commit control label. Defaults to
   * `triggerLabel`. */
  confirmLabel?: string;
  variant?: ButtonVariant;
  /** Fires only from the dialog's confirm control, with
   * the FormData snapshotted at submit time. */
  onCommit: (data: FormData) => void;
  /** The form's fields. */
  children?: ReactNode;
};

export function GuardForm({
  triggerLabel,
  confirmTitle,
  confirmDescription,
  confirmLabel,
  variant = "primary",
  onCommit,
  children,
}: GuardFormProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const snapshotRef = useRef<FormData | null>(null);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    // The submit never reaches the action: values are
    // snapshotted and the dialog opens; only its confirm
    // invokes onCommit, with this snapshot.
    e.preventDefault();
    snapshotRef.current = new FormData(e.currentTarget);
    setDialogOpen(true);
  };

  const close = () => {
    snapshotRef.current = null;
    setDialogOpen(false);
  };

  return (
    <>
      <form onSubmit={onSubmit}>
        {children}
        <Button type="submit" variant={variant}>
          {triggerLabel}
        </Button>
      </form>
      <Dialog
        open={dialogOpen}
        title={confirmTitle}
        description={confirmDescription}
        onClose={close}
        footer={
          <>
            <Button variant="ghost" onClick={close}>
              Cancel
            </Button>
            <Button
              variant={variant}
              onClick={() => {
                const data = snapshotRef.current;
                close();
                if (data) onCommit(data);
              }}
            >
              {confirmLabel ?? triggerLabel}
            </Button>
          </>
        }
      />
    </>
  );
}
