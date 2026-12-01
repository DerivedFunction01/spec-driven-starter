// Guard — the severity routing over the kit's guard
// primitives (overlay contracts). Every guarded act
// routes through here; a surface never composes its own
// guard chrome. The ladder:
// - "none" — the act is undoable: a plain Button, no
//   guard at all; Undo is offered after the act, by the
//   surface, and is not a component here.
// - "arm" — ArmConfirm: the first activation arms in
//   place with a plain-voice statement of the action, its
//   object, and its consequence; the second commits; an
//   edit to what the commit reads disarms.
// - "dialog" — the centred Dialog (ConfirmAction form):
//   title, object, consequence; the commit fires only
//   from the dialog's own confirm control.
// Type-to-confirm is deliberately NOT a rung: no surface
// evidences it, so the severity union carries no member
// for it — the rung is unrepresentable in the type, and
// a surface cannot request what the type refuses.
// GuardForm is the dialog rung's form seat: it owns the
// <form>, intercepts the submit, and invokes the action
// with a FormData snapshot taken at submit time ONLY
// when the dialog confirms — no path from the form's
// trigger to the action skips the dialog.
// Contract: context/component-contracts.md#guard.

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
    // The submit never reaches the action: it is
    // intercepted, the standing values are snapshotted,
    // and the dialog opens. Only the dialog's confirm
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
