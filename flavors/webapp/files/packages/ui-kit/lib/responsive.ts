// The ONE responsive seam: every phone presentation hangs off this
// module — the breakpoint, its media query, and the hook. No other
// file names a width breakpoint; a future width variant extends
// THIS module. Phone applies at <= 480px; above renders desktop.

import { useEffect, useState } from "react";

export const PHONE_MAX_WIDTH_PX = 480;

export const PHONE_MEDIA_QUERY = `(max-width: ${PHONE_MAX_WIDTH_PX}px)`;

/** True while the viewport is at phone width. Reactive:
 * crossing the breakpoint re-renders the caller — routing
 * and section state are untouched, presentation only. */
export function useIsPhone(): boolean {
  const [isPhone, setIsPhone] = useState<boolean>(
    () => typeof window !== "undefined" && window.matchMedia(PHONE_MEDIA_QUERY).matches,
  );
  useEffect(() => {
    const mql = window.matchMedia(PHONE_MEDIA_QUERY);
    const onChange = () => setIsPhone(mql.matches);
    onChange();
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);
  return isPhone;
}
