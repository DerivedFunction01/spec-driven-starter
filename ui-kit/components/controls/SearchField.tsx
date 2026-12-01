// SearchField — the kit's search input, and the ruled
// occupant of AppShell's `search` slot. A native
// type="search" input under the Fields appearance idiom
// (FIELD_STYLE / FIELD_CLASSES consumed from Fields.tsx,
// never copied), with the three things a hand-rolled
// search box gets wrong owned structurally instead of by
// call-site discipline:
//
// - The leading search icon is an inset the component
//   owns: the glyph sits absolutely positioned over the
//   field's left padding (pointer-events-none), and the
//   input's left padding is set inline past it, so text
//   can never run under the magnifier.
// - The clear act is the component's own button
//   (aria-label "Clear search"), rendered only while the
//   value is non-empty, seated in a right inset the input
//   reserves inline whenever it shows. The browser's
//   native cancel glyph is suppressed in the class list,
//   so the two clear acts can never overlap.
// - The Enter guard is unconditional and FIRST in the key
//   handler: Enter is preventDefaulted before any
//   consumer callback runs, so a search box can never
//   submit its host form. Enter may still search — the
//   optional onSubmit fires after the guard.
//
// An optional results line renders under the field while
// the query is non-empty, its figure through the kit's
// one count formatter (lib/format-count).
// Contract: ui-kit/README.md, "Additions from the empkit
// register" — SearchField.

import { type KeyboardEvent, useRef } from "react";
import { formatCount } from "../../lib/format-count";
import { FIELD_CLASSES, FIELD_STYLE } from "./Fields";

/** The search glyph — inline SVG in the kit's idiom
 *  (24 viewBox, 2px round-cap stroke), so the kit stays
 *  dependency-free. */
function SearchIcon() {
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
    >
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}

/** The clear glyph — the same inline SVG idiom. */
function ClearIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

export type SearchFieldProps = {
  value: string;
  onChange: (value: string) => void;
  /** Fired on Enter, after the Enter guard has run:
   *  Enter may search, never submit a host form. */
  onSubmit?: () => void;
  placeholder?: string;
  ariaLabel?: string;
  disabled?: boolean;
  /** When provided and the query is non-empty, a results
   *  line renders under the field ("1.3k results"). */
  resultsCount?: number;
  className?: string;
};

export function SearchField({
  value,
  onChange,
  onSubmit,
  placeholder,
  ariaLabel,
  disabled = false,
  resultsCount,
  className,
}: SearchFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const showClear = value.length > 0;
  const showResults = resultsCount !== undefined && value.length > 0;

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      // The Enter guard: unconditional, and before any
      // consumer callback — a search box never submits
      // its host form.
      e.preventDefault();
      onSubmit?.();
    }
  };

  const handleClear = () => {
    onChange("");
    inputRef.current?.focus();
  };

  return (
    <div className={className}>
      <div style={{ position: "relative" }}>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3"
          style={{ color: "var(--ui-content-muted)" }}
        >
          <SearchIcon />
        </span>
        <input
          ref={inputRef}
          type="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          aria-label={ariaLabel}
          disabled={disabled}
          className={[
            FIELD_CLASSES,
            "[&::-webkit-search-cancel-button]:hidden",
            "[&::-webkit-search-decoration]:hidden",
          ].join(" ")}
          style={{
            ...FIELD_STYLE,
            paddingLeft: 36,
            ...(showClear ? { paddingRight: 36 } : {}),
          }}
        />
        {showClear ? (
          <button
            type="button"
            aria-label="Clear search"
            disabled={disabled}
            onClick={handleClear}
            className="absolute inset-y-0 right-0 flex cursor-pointer items-center pr-2.5 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-(--ui-focus-ring) disabled:cursor-not-allowed disabled:opacity-55"
            style={{
              backgroundColor: "transparent",
              borderWidth: 0,
              color: "var(--ui-content-secondary)",
            }}
          >
            <ClearIcon />
          </button>
        ) : null}
      </div>
      {showResults ? (
        <p
          style={{
            color: "var(--ui-content-secondary)",
            fontSize: "var(--ui-font-size-xs)",
            lineHeight: "var(--ui-line-height-xs)",
            marginTop: "var(--ui-space-4)",
          }}
        >
          {`${formatCount(resultsCount).text} ${resultsCount === 1 ? "result" : "results"}`}
        </p>
      ) : null}
    </div>
  );
}
