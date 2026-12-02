// AnnotationBadge — the message-lifecycle badge for annotations, and the
// one kit home for the annotation mark tints. Outline pill, glyph + word,
// in the palette-constant lifecycle hues; draft and archived carry NO
// badge — their state word renders in muted text. Display only.
import type { CSSProperties } from "react";

export type AnnotationState = "draft" | "sent" | "acknowledged" | "done" | "archived";

const BADGED: Record<string, { glyph: string; word: string; token: string }> = {
  sent: { glyph: "→", word: "Sent", token: "sent" },
  acknowledged: { glyph: "◐", word: "Acknowledged", token: "acknowledged" },
  done: { glyph: "✓", word: "Done", token: "done" },
};

const WORDS: Record<string, string> = {
  draft: "Draft",
  archived: "Archived",
};

export const selectionMarkStyle: CSSProperties = {
  backgroundColor: "var(--ui-highlight-selection-fill)",
  boxShadow: "inset 0 -2px 0 var(--ui-highlight-selection-bar)",
  borderRadius: "3px",
  padding: "1px 2px",
};

export const annotationMarkStyle: CSSProperties = {
  backgroundColor: "var(--ui-highlight-annotation-fill)",
  boxShadow: "inset 0 -2px 0 var(--ui-highlight-annotation-bar)",
  borderRadius: "3px",
  padding: "1px 2px",
};

export function AnnotationBadge({ state }: { state: AnnotationState }) {
  const badged = BADGED[state];
  if (!badged) {
    return (
      <span
        className="inline-flex h-6 items-center text-xs whitespace-nowrap"
        style={{ color: "var(--ui-content-muted)" }}
      >
        {WORDS[state] ?? state}
      </span>
    );
  }
  const hue = `var(--ui-status-${badged.token})`;
  return (
    <span
      className="inline-flex h-6 max-w-full min-w-0 items-center gap-1.5 px-2.5 text-xs font-medium whitespace-nowrap"
      style={{
        backgroundColor: "transparent",
        color: `var(--ui-status-${badged.token}-text)`,
        borderColor: hue,
        borderStyle: "solid",
        borderWidth: 1,
        borderRadius: "var(--ui-chip-radius)",
      }}
    >
      <span aria-hidden="true" className="shrink-0 text-xs leading-none" style={{ color: hue }}>
        {badged.glyph}
      </span>
      <span className="truncate">{badged.word}</span>
    </span>
  );
}
