// SearchField — the kit's search input.
// Enter is preventDefaulted unconditionally, before any
// consumer callback, so it can never submit its host form.
// Contract: ui-kit/README.md, "Additions from the empkit register".

import { type KeyboardEvent, useRef } from "react";
import { Search, X } from "lucide-react";
import { formatCount } from "../../lib/format-count";
import { FIELD_CLASSES, FIELD_STYLE } from "./Fields";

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
          <Search size={16} strokeWidth={2} aria-hidden="true" />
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
            <X size={14} strokeWidth={2} aria-hidden="true" />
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
