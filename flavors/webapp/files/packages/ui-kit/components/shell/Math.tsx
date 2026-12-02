// Math — typesets ONE served math node with KaTeX. Validity is a SERVED
// state: an invalid node renders the raw-source fallback; that decision
// is never made here. Wide equations scroll at full typeset size (no
// shrink-to-fit). KaTeX assets are vendored and imported here, not via themes/.
import { type ReactNode, useMemo } from "react";
import katex from "katex";
import "../../assets/katex-fonts.css";
import "../../assets/katex.css";
import "../../assets/katex-sizing.css";
import "../../assets/katex-symbols.css";
import "../../assets/math.css";

export type MathProps = {
  /** The node's TeX source, as served. Also the node's
   *  accessible name, and — for an invalid node — the
   *  fallback's rendered text. */
  source: string;
  /** Display form (the sunken well). Absent ⇒ inline,
   *  set in the prose around it. */
  display?: boolean;
  /** The served validity state. Absent ⇒ valid. False ⇒
   *  the frame-5 malformed fallback renders. */
  valid?: boolean;
  /** Display form only: the served equation number (e.g.
   *  "(1)"), drawn in the well's floated slot. Not rendered
   *  for inline or invalid nodes. */
  children?: ReactNode;
  className?: string;
};

export function Math({ source, display = false, valid = true, children, className }: MathProps) {
  const html = useMemo(
    () =>
      valid
        ? katex.renderToString(source, {
            displayMode: display,
            throwOnError: false,
            strict: false,
          })
        : null,
    [source, display, valid],
  );

  if (!valid) {
    return display ? (
      <div className={["ui-math-broken-block", className ?? ""].filter(Boolean).join(" ")}>
        {source}
      </div>
    ) : (
      <span className={["ui-math-broken", className ?? ""].filter(Boolean).join(" ")}>
        {source}
      </span>
    );
  }

  if (display) {
    return (
      <div className={["ui-math-display", className ?? ""].filter(Boolean).join(" ")}>
        {children != null ? <span className="ui-math-eqno">{children}</span> : null}
        <span
          className="ui-math-scroll-inner"
          role="math"
          aria-label={source}
          dangerouslySetInnerHTML={{ __html: html ?? "" }}
        />
      </div>
    );
  }

  return (
    <span
      className={["ui-math-inline", className ?? ""].filter(Boolean).join(" ")}
      role="math"
      aria-label={source}
      dangerouslySetInnerHTML={{ __html: html ?? "" }}
    />
  );
}
