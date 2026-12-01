// Fields — the kit's form controls (F4 of the entries
// critic pass): a native <select> and a native
// <input> under kit chrome, plus the Field labelled
// wrapper. Native semantics underneath, exactly as
// SegmentedControl sits on native radios: the browser's
// own behaviour (IME, autofill, screen readers, the
// platform picker) is the kit's, and the chrome is the
// StateControls input/select row's — surface-2 fill,
// 1px field-border (the priced boundary role, contrast
// gate Part 6 B1), button radius, primary text, 38px
// (44px coarse), the one focus ring,
// disabled surface-1 + opacity 0.55 + secondary text —
// so StateControls' generated fields and the hand-built
// forms render as one family. The appearance idiom lives
// HERE and StateControls consumes it too, so the two
// never drift.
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

/** The field appearance, shared by StateControls and the
 * hand-built forms. Inline style for the token plumbing
 * (the kit's convention); classes carry sizing, the focus
 * ring, and the disabled treatment. Width is w-full
 * (mobile critic, K1): a field fills its
 * container — without a width the control renders at its
 * intrinsic size (a text input at the 234px HTML default)
 * and its value clips inside wider form columns. A call
 * site that needs a narrower field constrains its
 * container or pins a width class of its own. */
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

/** A native select in kit chrome. Options are data, not
 * children, so every call site states its full option set
 * (including an explicit placeholder option when the
 * field starts unset). */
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

/** The wiring a Field hands its control alongside the
 * id: `describedBy` is the id list (help and/or error)
 * the control carries as `aria-describedby`, and
 * `invalid` is the control's `aria-invalid` state — set
 * exactly when an error is present. */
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
  /** Help text: a small secondary line under the
   * control. Guidance, not validation — it renders
   * whether or not an error is present. */
  help?: string;
  /** The validation error. It renders through the one
   * alert form (a `role="alert"` block in the fail dress,
   * the NoticeRow fail tokens) — never a plain paragraph
   * — and marks the control invalid through the binding
   * the render prop receives. */
  error?: string;
  /** The control: a render prop receiving the generated
   * id, so any kit control binds to the label, and the
   * field's binding (described-by / invalid), which the
   * control spreads onto itself. Existing call sites
   * that take only the id keep compiling unchanged. */
  children: (id: string, binding: FieldControlBinding) => ReactNode;
  className?: string;
  style?: CSSProperties;
};

/** The labelled-field wrapper: a visible label bound to
 * its control by htmlFor, in the label idiom the entries
 * forms already use. The label is a statement of what the
 * field IS; validation and consequence text live with the
 * control's section, never in the label. Help and error
 * ride under the control: help as a quiet secondary line,
 * the error through the one alert form. */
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

/** CellField — the bare posture for a control that lives
 * inside a table cell: it renders the control alone — no
 * wrapper element, no visible label — with the column
 * header applied as the control's `aria-label` when the
 * control does not already carry one. The block
 * composition of Field (wrapper, visible label, help,
 * error) is invalid inside a cell and is not offered
 * here: the surface owns validation display. Kind
 * discipline: check and text-like kinds only — select,
 * file, textarea, and password have no cell form. */
export function CellField({ label, children }: CellFieldProps) {
  const child = Children.only(children) as ReactElement<{ "aria-label"?: string }>;
  if (child.props["aria-label"]) {
    return child;
  }
  return cloneElement(child, { "aria-label": label });
}

/** The toolbar chevron — an inline SVG in the kit's
 * dependency-free form, marking the reserved chevron
 * slot ToolbarSelect owns. */
function ChevronDown() {
  return (
    <svg
      width="12"
      height="8"
      viewBox="0 0 12 8"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M1.5 1.75 6 6.25 10.5 1.75" />
    </svg>
  );
}

export type ToolbarSelectProps = SelectProps;

/** ToolbarSelect — the bare-posture select for a toolbar
 * row: the native select in the field chrome at full row
 * height (the FIELD_CLASSES 38px / 44px-coarse measure),
 * with a reserved chevron slot — the glyph is absolutely
 * positioned, pointer-events-none, over padding the
 * select reserves, so the value never runs under it.
 * The contract is commit-on-change: it is the native
 * select, the pick commits the moment it changes, with
 * no staging and no editor — the staged form is
 * PickerSelect's, not this one's. */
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
        <ChevronDown />
      </span>
    </span>
  );
}
