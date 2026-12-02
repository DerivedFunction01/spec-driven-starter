// formatCount — the kit's ONE count formatter; every number-bearing
// component renders through here. Exact to 999; from 1,000 the figure
// compacts in its own unit — one decimal, trailing zero dropped,
// integer at ≥100 in the unit, promotion at 1,000. `compact` = rounding.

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
