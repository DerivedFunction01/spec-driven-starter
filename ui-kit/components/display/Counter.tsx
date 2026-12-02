// Counter — the one count pill: a standalone count over the kit's ONE
// count formatter (`lib/format-count.ts`); the figure is never invented
// here. Zero is absence: a non-positive count renders nothing, so a seat
// carrying a Counter never shows an empty pill.
import type { CSSProperties } from "react";
import { formatCount } from "../../lib/format-count";

export type CounterTone = "attention" | "accent" | "neutral";

export type CounterProps = {
  count: number;
  /** The counted thing, rendered subordinate to a compact
   * figure (e.g. "jobs"). Never spoken into the dress at
   * full size — the figure leads. */
  unit?: string;
  tone?: CounterTone;
  /** `default` is the rail form; `compact` is the dock form. */
  size?: "default" | "compact";
  /** Present ⇒ spoken form: `role="img"` with the exact
   * count in the accessible name. */
  label?: string;
  className?: string;
};

function toneStyle(tone: CounterTone): CSSProperties {
  if (tone === "attention") {
    return {
      backgroundColor: "color-mix(in srgb, var(--ui-status-stale) 14%, transparent)",
      color: "var(--ui-status-stale-text)",
      borderRadius: "var(--ui-chip-radius)",
    };
  }
  if (tone === "accent") {
    return {
      backgroundColor: "color-mix(in srgb, var(--ui-accent) 14%, transparent)",
      color: "var(--ui-accent)",
      borderRadius: "var(--ui-chip-radius)",
    };
  }
  return {
    backgroundColor: "var(--ui-surface-sunken)",
    color: "var(--ui-content-secondary)",
    borderRadius: "var(--ui-chip-radius)",
  };
}

export function Counter({
  count,
  unit,
  tone = "neutral",
  size = "default",
  label,
  className,
}: CounterProps) {
  // Zero is absence — on every path, the unit path included.
  if (!(count > 0)) return null;
  const { text } = formatCount(count);
  const classes = [
    "inline-flex items-center gap-1 font-medium whitespace-nowrap tabular-nums",
    size === "compact" ? "h-5 px-2 text-xs" : "h-6 px-2.5 text-xs",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");
  const inner = (
    <>
      <span>{text}</span>
      {unit ? (
        <span
          className="text-[0.85em]"
          style={{ color: "var(--ui-content-secondary)" }}
        >
          {unit}
        </span>
      ) : null}
    </>
  );
  if (label) {
    return (
      <span
        role="img"
        aria-label={`${label}: ${Math.trunc(count)}`}
        className={classes}
        style={{ ...toneStyle(tone), fontVariantNumeric: "tabular-nums" }}
      >
        <span aria-hidden="true" className="inline-flex items-center gap-1">
          {inner}
        </span>
      </span>
    );
  }
  return (
    <span
      className={classes}
      style={{ ...toneStyle(tone), fontVariantNumeric: "tabular-nums" }}
    >
      {inner}
    </span>
  );
}
