// InputChip — a user-entered value token, distinct from StatusChip's served status.
// onRemove is required: there is no remove-less form — an entered
// token the user cannot remove is a trap, not a display.
// Contract: README, "Additions from the empkit register".
import { X } from "lucide-react";

export type InputChipProps = {
  /** The entered value, rendered verbatim. */
  label: string;
  /** The remove act — required, with no remove-less
   *  form. Fires with the consumer's own removal. */
  onRemove: () => void;
  disabled?: boolean;
  className?: string;
};

export function InputChip({ label, onRemove, disabled = false, className }: InputChipProps) {
  return (
    <span
      className={[
        "inline-flex items-center gap-1.5 overflow-hidden whitespace-nowrap",
        "py-[2.5px] pr-1.5 pl-2.5 text-xs font-semibold",
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
      style={{
        backgroundColor: "var(--ui-surface-sunken)",
        color: "var(--ui-content-primary)",
        borderRadius: "var(--ui-chip-radius)",
        maxWidth: "min(16rem, 100%)",
      }}
    >
      <span className="truncate">{label}</span>
      <button
        type="button"
        aria-label={`Remove ${label}`}
        disabled={disabled}
        onClick={(e) => {
          e.stopPropagation();
          onRemove();
        }}
        className="flex flex-none cursor-pointer items-center justify-center rounded-full p-1 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-(--ui-focus-ring) disabled:cursor-not-allowed disabled:opacity-55"
        style={{
          backgroundColor: "transparent",
          borderWidth: 0,
          color: "var(--ui-content-secondary)",
        }}
      >
        <X size={12} strokeWidth={2} aria-hidden="true" />
      </button>
    </span>
  );
}
