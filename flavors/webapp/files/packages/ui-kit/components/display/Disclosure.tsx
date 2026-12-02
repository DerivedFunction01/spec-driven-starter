// Disclosure — the kit's fold: a section whose closed header carries the
// label and its summary sentence alone, and whose body renders only when
// open — absent from the tree when closed, never merely hidden.
// One-open-at-a-time coordination is the consumer's, via the controlled form.
import { type ReactNode, useId, useState } from "react";
import { ChevronDown } from "lucide-react";

/** The expand chevron: rotates 180° on open, riding the kit's
 *  panel motion tokens. */
function ExpandChevron({ open }: { open: boolean }) {
  return (
    <ChevronDown
      size={16}
      strokeWidth={2}
      aria-hidden
      className="mt-[2px] shrink-0"
      style={{
        color: "var(--ui-content-muted)",
        transform: open ? "rotate(180deg)" : "rotate(0deg)",
        transitionProperty: "transform",
        transitionDuration: "var(--ui-motion-duration-panel)",
        transitionTimingFunction: "var(--ui-motion-ease)",
      }}
    />
  );
}

export type DisclosureProps = {
  /** The section's name — the header's label line. */
  label: ReactNode;
  /** The one summary sentence the closed header carries beside the label:
   *  what the section holds, in its current state. The closed form is
   *  label + summary alone; nothing else renders above the body. */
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
