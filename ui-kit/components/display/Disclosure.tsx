// Disclosure — the kit's fold (kit gap: the grouped
// family had rows but no fold): a section whose closed
// header carries the label and its summary sentence
// alone, and whose body renders only when open — absent
// from the tree when closed, never merely hidden. The
// expand chevron is internal and rotating; it is a
// different glyph from the row family's push chevron
// (8×13, in GroupedList), which never rotates — the two
// stay distinct by construction, so a surface never
// reads a fold as a navigation push or the reverse.
// One-open-at-a-time coordination is not this
// component's business: each Disclosure owns its own
// state (controlled via `open`/`onOpenChange`, or
// uncontrolled from `defaultOpen`), and a consumer that
// wants an accordion coordinates the controlled form
// itself. Pure form-model: label, summary, and the dirty
// state arrive as data; the body is the consumer's own
// content, mounted in place inside this component's
// bounded region.
import { type ReactNode, useId, useState } from "react";

/** The expand chevron — a 24-grid ChevronDown (the
 *  Lucide geometry the kit's other 24-grid marks use),
 *  rotating 180° on open so the closed form points down
 *  (more below) and the open form points up (collapse).
 *  Rotation rides the kit's panel motion tokens. */
function ExpandChevron({ open }: { open: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="mt-[2px] shrink-0"
      style={{
        color: "var(--ui-content-muted)",
        transform: open ? "rotate(180deg)" : "rotate(0deg)",
        transitionProperty: "transform",
        transitionDuration: "var(--ui-motion-duration-panel)",
        transitionTimingFunction: "var(--ui-motion-ease)",
      }}
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export type DisclosureProps = {
  /** The section's name — the header's label line. */
  label: ReactNode;
  /** The one summary sentence the closed header carries
   *  beside the label: what the section holds, in its
   *  current state. The closed form is label + summary
   *  alone; nothing else renders above the body. */
  summary: ReactNode;
  /** The section holds unsaved changes: a marker with
   *  the words "Unsaved changes" rides beside the label. */
  dirty?: boolean;
  /** Uncontrolled initial state. Ignored when `open` is
   *  supplied. */
  defaultOpen?: boolean;
  /** Controlled open state; pair with `onOpenChange`. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The heading level the header's button is wrapped
   *  in, so the fold takes its place in the page's
   *  heading outline. Defaults to 2. */
  headingLevel?: 2 | 3;
  className?: string;
  children?: ReactNode;
};

export function Disclosure({
  label,
  summary,
  dirty = false,
  defaultOpen = false,
  open: openProp,
  onOpenChange,
  headingLevel = 2,
  className,
  children,
}: DisclosureProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const open = openProp !== undefined ? openProp : uncontrolledOpen;
  const buttonId = useId();
  const bodyId = useId();

  const toggle = () => {
    const next = !open;
    if (openProp === undefined) setUncontrolledOpen(next);
    onOpenChange?.(next);
  };

  const Heading = headingLevel === 3 ? "h3" : "h2";

  return (
    <div
      className={["overflow-hidden", className ?? ""].filter(Boolean).join(" ")}
      style={{
        backgroundColor: "var(--ui-surface-2)",
        borderColor: "var(--ui-border-default)",
        borderStyle: "solid",
        borderWidth: 1,
        borderRadius: "var(--ui-radius-lg)",
        color: "var(--ui-content-primary)",
      }}
    >
      <Heading style={{ margin: 0 }}>
        <button
          type="button"
          id={buttonId}
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={toggle}
          className="flex w-full items-start justify-between gap-3 text-left focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-(--ui-focus-ring)"
          style={{
            background: "none",
            border: "none",
            padding: "var(--ui-space-12) var(--ui-space-16)",
            color: "inherit",
            cursor: "pointer",
          }}
        >
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-2">
              <span
                className="font-semibold"
                style={{
                  fontSize: "var(--ui-font-size-sm)",
                  lineHeight: "var(--ui-line-height-sm)",
                }}
              >
                {label}
              </span>
              {dirty ? (
                <span
                  className="inline-flex items-center gap-1"
                  style={{
                    color: "var(--ui-content-muted)",
                    fontSize: "var(--ui-font-size-xs)",
                    lineHeight: "var(--ui-line-height-xs)",
                  }}
                >
                  <span
                    aria-hidden="true"
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: "var(--ui-radius-pill)",
                      backgroundColor: "var(--ui-accent)",
                      flex: "0 0 auto",
                    }}
                  />
                  Unsaved changes
                </span>
              ) : null}
            </span>
            <span
              className="mt-1 block"
              style={{
                color: "var(--ui-content-muted)",
                fontSize: "var(--ui-font-size-sm)",
                lineHeight: "var(--ui-line-height-sm)",
              }}
            >
              {summary}
            </span>
          </span>
          <ExpandChevron open={open} />
        </button>
      </Heading>
      {open ? (
        <div
          id={bodyId}
          role="region"
          aria-labelledby={buttonId}
          style={{
            borderTop: "1px solid var(--ui-border-default)",
            padding: "var(--ui-space-16)",
          }}
        >
          {children}
        </div>
      ) : null}
    </div>
  );
}
