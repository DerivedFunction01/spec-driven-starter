// CalendarTile — one day cell of a month grid. The
// root follows the act: a <button> when the tile IS the
// act (`onSelect`), a <div> when it is not (the tile
// then contains its own links, which a button root
// cannot legally contain — in that form the numeral
// itself is the link when `href` is given, and `href`
// is ignored in button form). State is data attributes
// only (data-today / data-selected / data-closed /
// data-in-month), so dress answers the tile, not the
// surface. The state model is exactly today / selected /
// closed / out-of-month: domain states (on-call,
// painted, …) are not tile states and ride the
// `children` seat under the numeral. The accessible
// name is the caller's `label`, used verbatim — a
// closed day's served reason reaches the name because
// the caller composed it there (e.g. "December 12 —
// Closed — holiday"), never because the tile formats.
import { type CSSProperties, type ReactNode } from "react";

export type CalendarTileProps = {
  /** The day as an ISO date string, YYYY-MM-DD. */
  iso: string;
  /** Day of the month, rendered as the numeral. */
  day: number;
  inMonth?: boolean;
  selected?: boolean;
  today?: boolean;
  closed?: boolean;
  /** The served reason the day is closed. Carried for
   *  the caller's name composition; the tile renders no
   *  text from it — the reason's rendered seat is the
   *  `children` slot, when the surface wants one. */
  closedReason?: string;
  disabled?: boolean;
  /** The full accessible name, used verbatim. */
  label: string;
  /** Link form (div root only): the numeral links here. */
  href?: string;
  /** Present ⇒ the tile is the act (button root). */
  onSelect?: (iso: string) => void;
  /** The day's summary seat: counts, labels, chips. */
  children?: ReactNode;
};

export function CalendarTile({
  iso,
  day,
  inMonth = true,
  selected = false,
  today = false,
  closed = false,
  disabled = false,
  label,
  href,
  onSelect,
  children,
}: CalendarTileProps) {
  const style: CSSProperties = {
    borderRadius: "var(--ui-button-radius)",
    ...(selected
      ? { backgroundColor: "var(--ui-accent)", color: "var(--ui-on-accent)" }
      : {
          color: closed
            ? "var(--ui-content-muted)"
            : inMonth
              ? "var(--ui-content-primary)"
              : "var(--ui-content-secondary)",
        }),
    ...(today && !selected
      ? {
          borderColor: "var(--ui-accent)",
          borderStyle: "solid" as const,
          borderWidth: 1,
        }
      : null),
    ...(!inMonth ? { opacity: 0.45 } : null),
    ...(disabled ? { opacity: 0.35 } : null),
  };
  const classes =
    "flex min-h-[40px] w-full flex-col items-center justify-center gap-0.5 px-0.5 py-1 text-sm [@media(pointer:coarse)]:min-h-[44px]";
  const numeral = (
    <span className={today || selected ? "font-semibold" : undefined}>{day}</span>
  );
  const summary = children ? (
    <span className="flex max-w-full flex-wrap items-center justify-center gap-1 text-[11px]">
      {children}
    </span>
  ) : null;
  const dataAttrs = {
    "data-date": iso,
    "data-today": today || undefined,
    "data-selected": selected || undefined,
    "data-closed": closed || undefined,
    "data-in-month": inMonth || undefined,
  };

  if (onSelect) {
    return (
      <button
        type="button"
        {...dataAttrs}
        aria-label={label}
        aria-pressed={selected}
        disabled={disabled}
        onClick={() => onSelect(iso)}
        className={`${classes} ${disabled ? "cursor-not-allowed" : "cursor-pointer hover:bg-(--ui-surface-1) focus-visible:outline-2 focus-visible:outline-(--ui-focus-ring)"}`}
        style={style}
      >
        {numeral}
        {summary}
      </button>
    );
  }
  return (
    <div {...dataAttrs} aria-disabled={disabled || undefined} className={classes} style={style}>
      {href ? (
        <a
          href={href}
          aria-label={label}
          className="focus-visible:outline-2 focus-visible:outline-(--ui-focus-ring)"
          style={{ color: "inherit" }}
        >
          {numeral}
        </a>
      ) : (
        numeral
      )}
      {summary}
    </div>
  );
}
