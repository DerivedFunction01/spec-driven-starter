// InputChip — a user-entered value token: the chip
// form for a value the user themselves supplied (a
// typed tag, a picked code, an entered address), as
// distinct from StatusChip, which renders a served
// status. The dress is the chip family's (the pill
// radius, the small semibold line), in the neutral
// sunken form — an entered value carries no tone.
// The remove act is REQUIRED: it is a prop the type
// cannot omit, and there is no remove-less form of
// this component — a token the user entered and
// cannot remove is a trap, not a display. The act is
// an icon button whose accessible name carries the
// value (`Remove <label>`), so a list of tokens reads
// as a list of distinct removals.
// Truncation: the label may ellipsize inside the chip
// — this component is the named control-internal
// ellipsis seat. The chip is capped in width and the
// label truncates within that cap; the remove act is
// flex-none and is never what gets squeezed.
// Contract: README, "Additions from the empkit register".

export type InputChipProps = {
  /** The entered value, rendered verbatim. */
  label: string;
  /** The remove act — required, with no remove-less
   *  form. Fires with the consumer's own removal. */
  onRemove: () => void;
  disabled?: boolean;
  className?: string;
};

/** The remove glyph — the kit's inline SVG idiom (24
 *  viewBox, 2px round-cap stroke), the same X the
 *  SearchField clear act carries. */
function RemoveIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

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
        <RemoveIcon />
      </button>
    </span>
  );
}
