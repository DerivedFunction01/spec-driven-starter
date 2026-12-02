// SegmentedControl — one choice from a small enum, built on
// native radio inputs (visually hidden, labels styled as
// segments): one Tab stop per group, arrow keys move + select.
// Contract: context/component-contracts.md#segmentedcontrol.
import { useId } from "react";

export type SegmentedOption<V extends string> = { value: V; label: string };

export type SegmentedControlProps<V extends string> = {
  options: SegmentedOption<V>[];
  value: V;
  onChange: (value: V) => void;
  ariaLabel: string;
  disabled?: boolean;
  className?: string;
};

// No `whitespace-nowrap`: labels wrap inside the pill, `min-w-0`
// lets it shrink to the fieldset. Hidden radios mean the segment
// carries focus, incl. the kit theme rule for ungenerated peers.
const SEGMENT_CLASSES = [
  "inline-flex min-h-[38px] max-w-full min-w-0 cursor-pointer items-center rounded-[var(--ui-radius-sm)] border border-transparent px-3 py-1.5 text-sm [overflow-wrap:anywhere] [@media(pointer:coarse)]:min-h-[44px]",
  "text-(--ui-content-secondary) hover:text-(--ui-content-primary)",
  "peer-checked:border-(--ui-field-border) peer-checked:bg-(--ui-surface-2) peer-checked:font-semibold peer-checked:text-(--ui-content-primary)",
  "peer-focus-visible:outline-2 peer-focus-visible:outline-solid peer-focus-visible:outline-offset-1 peer-focus-visible:outline-(--ui-focus-ring)",
  "peer-disabled:cursor-not-allowed",
].join(" ");

export function SegmentedControl<V extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  disabled = false,
  className,
}: SegmentedControlProps<V>) {
  const name = useId();
  return (
    <fieldset
      // `relative` is load-bearing: legend and radios are sr-only
      // (absolute); without a positioned ancestor their overflow
      // escapes to the page scroller and extends it (phantom scroll).
      className={[
        "relative m-0 inline-flex min-h-[38px] flex-wrap items-center gap-1 border-0 p-0 [@media(pointer:coarse)]:min-h-[44px]",
        disabled ? "opacity-55" : "",
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
      // Never paints outside its container: clamped and wrapping
      // between pills when options outrun the container width.
      style={{
        backgroundColor: "var(--ui-surface-sunken)",
        borderRadius: "var(--ui-radius-sm)",
        maxWidth: "100%",
      }}
    >
      <legend className="sr-only">{ariaLabel}</legend>
      {options.map((opt) => (
        <label
          key={opt.value}
          className="inline-flex min-h-[38px] max-w-full min-w-0 [@media(pointer:coarse)]:min-h-[44px]"
        >
          <input
            type="radio"
            name={name}
            value={opt.value}
            checked={opt.value === value}
            disabled={disabled}
            onChange={() => onChange(opt.value)}
            className="peer sr-only ui-segmented-input"
          />
          <span className={`${SEGMENT_CLASSES} ui-segmented-segment`}>{opt.label}</span>
        </label>
      ))}
    </fieldset>
  );
}
