// SectionBoundary — an error boundary around the routed section content:
// a render exception is contained here, the fallback renders in its
// place, and the shell stays mounted — without it one throwing section
// unmounts the whole root. The fallback names the error, never silent.

import { Component, type ReactNode } from "react";

interface SectionBoundaryState {
  error: Error | null;
}

export class SectionBoundary extends Component<{ children: ReactNode }, SectionBoundaryState> {
  override state: SectionBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): SectionBoundaryState {
    return { error };
  }

  override componentDidCatch(error: Error): void {
    // The fallback carries the message on screen; the
    // console copy keeps the stack for diagnosis.
    console.error("Section render failed:", error);
  }

  override render(): ReactNode {
    const { error } = this.state;
    if (error === null) return this.props.children;
    return (
      <section
        data-anchor="section/error"
        role="alert"
        style={{
          background: "var(--ui-surface-1)",
          border: "1px solid var(--ui-border-default)",
          borderRadius: "var(--ui-radius-md)",
          padding: "var(--ui-space-16)",
          display: "flex",
          flexDirection: "column",
          gap: "var(--ui-space-8)",
        }}
      >
        <h2
          style={{
            margin: 0,
            fontSize: "var(--ui-font-size-base)",
            lineHeight: "var(--ui-line-height-base)",
            fontWeight: 700,
          }}
        >
          This section hit an error
        </h2>
        <p
          className="mono"
          style={{
            margin: 0,
            fontSize: "var(--ui-font-size-sm)",
            lineHeight: "var(--ui-line-height-sm)",
            color: "var(--ui-content-secondary)",
            overflowWrap: "anywhere",
          }}
        >
          {error.message}
        </p>
        <p
          style={{
            margin: 0,
            fontSize: "var(--ui-font-size-sm)",
            lineHeight: "var(--ui-line-height-sm)",
            color: "var(--ui-content-secondary)",
          }}
        >
          The rest of the viewer is unaffected — pick another section or tab to keep going.
        </p>
      </section>
    );
  }
}
