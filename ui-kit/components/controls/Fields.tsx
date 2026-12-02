// Fields — the kit's form controls: a native <select> and <input> under kit chrome, plus the Field wrapper.
// Native semantics underneath; the appearance idiom lives here and StateControls consumes it, so the two never drift.
// Contract: context/component-contracts.md#fields.

import {
  Children,
  type CSSProperties,
  cloneElement,
  type InputHTMLAttributes,
  type ReactElement,
  type ReactNode,
  type SelectHTMLAttributes,
  useId,
} from "react";
import { ChevronDown } from "lucide-react";

/** The field appearance, shared by StateControls and hand-built forms.
 * Width is w-full: a field fills its container; a narrower field
 * constrains its container or pins a width class of its own. */
export const FIELD_STYLE: CSSProperties = {
  backgroundColor: "var(--ui-surface-2)",
  color: "var(--ui-content-primary)",
  borderColor: "var(--ui-field-border)",
  borderStyle: "solid",
  borderWidth: 1,
  borderRadius: "var(--ui-button-radius)",
};

export const FIELD_CLASSES =
  "min-h-[38px] w-full max-w-full min-w-0 px-3 text-sm focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-(--ui-focus-ring) disabled:cursor-not-allowed disabled:opacity-55 [@media(pointer:coarse)]:min-h-[44px]";

export type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  options: { value: string; label: string; disabled?: boolean }[];
  ariaLabel?: string;
};

/** A native select in kit chrome. Options are data, not children,
 * so every call site states its full option set, including an
 * explicit placeholder option when the field starts unset. */
export function Select({ options, ariaLabel, className, style, ...rest }: SelectProps) {
  return (
    <select
      aria-label={ariaLabel}
      className={[FIELD_CLASSES, className ?? ""].filter(Boolean).join(" ")}
      style={{ ...FIELD_STYLE, ...style }}
      {...rest}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value} disabled={option.disabled}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

export type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  ariaLabel?: string;
};

/** A native text input in kit chrome (type="text" and
 * type="search" are the ruled forms; other types pass
 * through the same chrome). */
export function Input({ ariaLabel, className, style, ...rest }: InputProps) {
  return (
    <input
      aria-label={ariaLabel}
      className={[FIELD_CLASSES, className ?? ""].filter(Boolean).join(" ")}
      style={{ ...FIELD_STYLE, ...style }}
      {...rest}
    />
  );
}

/** The wiring a Field hands its control: `describedBy` is the
 * `aria-describedby` id list, and `invalid` is the `aria-invalid`
 * state, set exactly when an error is present. */
export type FieldControlBinding = {
  describedBy?: string;
  invalid: boolean;
};

export type FieldProps = {
  /** The visible label, rendered in the kit label idiom
   * (12px uppercase secondary — the entries field label). */
  label: string;
  /** Visually hidden label instead (filter-bar groups,
   * where the group heading names the field). */
  labelHidden?: boolean;
  /** Help text: guidance, not validation — it renders
   * whether or not an error is present. */
  help?: string;
  /** The validation error: renders through the one alert form,
   * never a plain paragraph, and marks the control invalid
   * through the binding the render prop receives. */
  error?: string;
  /** The control: a render prop receiving the generated id and
   * the field's binding, which the control spreads onto itself.
   * Call sites that take only the id keep compiling unchanged. */
  children: (id: string, binding: FieldControlBinding) => ReactNode;
  className?: string;
  style?: CSSProperties;
};

/** The labelled-field wrapper. The label states what the field
 * is; validation and consequence text live with the control's
 * section, never in the label. */
export function Field({
  label,
  labelHidden = false,
  help,
  error,
  children,
  className,
  style,
}: FieldProps) {
  const id = useId();
  const helpId = help ? `${id}-help` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const binding: FieldControlBinding = {
    describedBy: [helpId, errorId].filter(Boolean).join(" ") || undefined,
    invalid: !!error,
  };
  return (
    <label className={className} style={{ display: "block", ...style }} htmlFor={id}>
      <span
        className={labelHidden ? "sr-only" : undefined}
        style={
          labelHidden
            ? undefined
            : {
                display: "block",
                color: "var(--ui-content-secondary)",
                fontSize: "var(--ui-font-size-xs)",
                lineHeight: "var(--ui-line-height-xs)",
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                marginBottom: "var(--ui-space-4)",
              }
        }
      >
        {label}
      </span>
      {children(id, binding)}
      {help ? (
        <span
          id={helpId}
          style={{
            display: "block",
            color: "var(--ui-content-secondary)",
            fontSize: "var(--ui-font-size-xs)",
            lineHeight: "var(--ui-line-height-xs)",
            marginTop: "var(--ui-space-4)",
          }}
        >
          {help}
        </span>
      ) : null}
      {error ? (
        <span
          id={errorId}
          role="alert"
          className="mt-2 rounded-lg px-3 py-2 text-[12.5px]"
          style={{
            display: "block",
            backgroundColor:
              "color-mix(in srgb, var(--ui-status-hard-gate) 12%, var(--ui-surface-2))",
            borderColor: "var(--ui-status-hard-gate)",
            borderStyle: "solid",
            borderWidth: 1,
            color: "var(--ui-status-hard-gate-text)",
          }}
        >
          {error}
        </span>
      ) : null}
    </label>
  );
}

export type CellFieldProps = {
  /** The column header, carried as the control's
   * accessible name — the header IS the label in a cell. */
  label: string;
  /** The control alone (a single element). */
  children: ReactElement;
};

/** CellField — a control alone inside a table cell, the column
 * header applied as its `aria-label` unless it already carries
 * one. Check and text-like kinds only; the surface owns validation. */
export function CellField({ label, children }: CellFieldProps) {
  const child = Children.only(children) as ReactElement<{ "aria-label"?: string }>;
  if (child.props["aria-label"]) {
    return child;
  }
  return cloneElement(child, { "aria-label": label });
}

export type ToolbarSelectProps = SelectProps;

/** ToolbarSelect — the bare-posture select for a toolbar row.
 * Commit-on-change: the pick commits the moment it changes, with
 * no staging and no editor — the staged form is PickerSelect's. */
export function ToolbarSelect({ className, ...rest }: ToolbarSelectProps) {
  return (
    <span className="relative inline-flex max-w-full">
      <Select
        className={["h-full appearance-none pr-9", className ?? ""].filter(Boolean).join(" ")}
        {...rest}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-3 flex -translate-y-1/2 items-center"
        style={{ color: "var(--ui-content-muted)" }}
      >
        <ChevronDown size={16} strokeWidth={2} aria-hidden />
      </span>
    </span>
  );
}
