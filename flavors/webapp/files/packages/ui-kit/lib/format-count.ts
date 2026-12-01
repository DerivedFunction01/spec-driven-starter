// formatCount — the kit's ONE count formatter. Every
// number-bearing component (Counter, the search results
// line, chips that carry a count) renders its figure
// through here, so no component invents digit strings and
// no count overflows its dress.
//
// The ruled form (empkit register, item 7): exact to 999.
// From 1,000 the figure compacts in its own unit — one
// decimal, trailing zero dropped (1000 → "1k",
// 1250 → "1.3k", 12000 → "12k"); at ≥100 in the unit the
// figure is an integer (999,499 → "999k"); a figure that
// rounds up to 1,000 in its unit promotes to the next
// unit (999,950 → "1M"). The same form holds for M, B, T.
// `compact` reports "this is a rounding", so a caller can
// choose its rendering path (a title or spoken form can
// carry the exact figure the dress cannot).

export type FormattedCount = {
  text: string;
  /** True when the text is a rounding of the figure. */
  compact: boolean;
};

const UNITS: { value: number; suffix: string }[] = [
  { value: 1e12, suffix: "T" },
  { value: 1e9, suffix: "B" },
  { value: 1e6, suffix: "M" },
  { value: 1e3, suffix: "k" },
];

/** Round to one decimal, guarding exact halves against
 * float representation error (1.25 must give 1.3, never
 * 1.2 from a 1.2499999 representation). */
function roundOneDecimal(v: number): number {
  return Math.round((v + Number.EPSILON) * 10) / 10;
}

export function formatCount(count: number): FormattedCount {
  const n = Math.trunc(count);
  if (!Number.isFinite(n) || n < 1000) {
    return { text: String(Number.isFinite(n) ? n : 0), compact: false };
  }
  for (let i = 0; i < UNITS.length; i++) {
    const unit = UNITS[i];
    if (n < unit.value) continue;
    const v = n / unit.value;
    if (v >= 100) {
      const whole = Math.round(v);
      if (whole >= 1000 && i > 0) {
        // Promotes: render in the next unit up.
        const up = UNITS[i - 1];
        const promoted = roundOneDecimal(n / up.value);
        return { text: `${trimDecimal(promoted)}${up.suffix}`, compact: true };
      }
      return { text: `${whole}${unit.suffix}`, compact: true };
    }
    const rounded = roundOneDecimal(v);
    if (rounded >= 1000 && i > 0) {
      const up = UNITS[i - 1];
      const promoted = roundOneDecimal(n / up.value);
      return { text: `${trimDecimal(promoted)}${up.suffix}`, compact: true };
    }
    if (rounded >= 100) {
      return { text: `${Math.round(rounded)}${unit.suffix}`, compact: true };
    }
    return { text: `${trimDecimal(rounded)}${unit.suffix}`, compact: true };
  }
  return { text: String(n), compact: false };
}

function trimDecimal(v: number): string {
  return Number.isInteger(v) ? String(v) : v.toFixed(1);
}
