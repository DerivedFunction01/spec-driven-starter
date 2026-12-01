// FileField — the kit's one file input (register Step 5):
// the hidden native <input type="file"> in this file is
// the only legal file input in the kit; every surface
// that takes a file rides one of the two forms here, and
// no app hand-rolls a picker of its own.
//
// Field form (FileField): single and multi are modes of
// the one component, never two inputs. The attach act is
// a designed row (paperclip + "Attach file") over the
// hidden input; in single mode the row retires while a
// file is held. A drag-drop zone joins on desktop only
// (the 480px seam, PHONE_MAX_WIDTH_PX in lib/responsive)
// as a pointer-only enhancement — the attach row remains
// the accessible act, and the zone is never the only way
// in. Held files are rows in the GroupedList row anatomy
// (name on the label line, meta on the details line) with
// per-item named icon acts — View <name>, Download
// <name>, Remove <name> — each rendered only when its
// callback is wired, and no other action icons sit on
// the row.
//
// The pick is read synchronously inside the change
// handler (the File list is copied out before anything
// else runs) and the input's value is cleared after, so
// re-picking the same file fires the handler again.
//
// The verb-outcome contract, scoped to the field's own
// acts: an async act (onRemove) resolving to a string is
// a REFUSAL — the string renders as an alert line
// (role="alert") under the field and the file stays (the
// held state is the consumer's served state; the field
// removes nothing itself). Success (a void resolution)
// clears any standing refusal. A rejecting callback
// never reads as success: its message renders the same
// way. The refusal contract for a follow-up DRAWER — the
// string rendering in the drawer's footer while the
// drawer stays open — binds the consuming surface's
// drawer, not this field: the served-record drawer mode
// is a workflow composition, held behind the pattern
// (plan Step 5), and no drawer is built here.
//
// Wiring form (FilePicker): exactly one hidden input and
// no chrome at all, for surfaces whose attach triggers
// are their own presentations (tiles, add rows, distant
// drawer acts). It registers its open act through
// onPickerReady on mount (null on unmount) so a distant
// act fires the same picker. Its onPick hands up File[]
// — the one signature for both forms — even when
// `multiple` is off and the array holds a single File.
//
// The label renders as a span in the Field label idiom,
// not as a <label>: a label element bound to the hidden
// input would forward clicks from the held rows' text to
// the picker, so the field's name is a statement beside
// the control, never a second trigger for it.
// Contract: context/component-contracts.md#file-field.

import {
  type ChangeEvent,
  type DragEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { Button } from "./Button";

/** One held file, as served: the consumer owns this
 *  state; the field renders it and reports acts against
 *  it, it never adds or removes entries itself. */
export type HeldFile = {
  id: string;
  name: string;
  meta?: string;
};

/** The synchronous pick read both forms share: copy the
 *  File list out inside the change handler, then clear
 *  the input's value so re-picking the same file fires
 *  again. Clearing before the copy would empty the list;
 *  not clearing would swallow the re-pick. */
function readPick(e: ChangeEvent<HTMLInputElement>, onPick: (files: File[]) => void) {
  const picked = e.target.files ? Array.from(e.target.files) : [];
  e.target.value = "";
  if (picked.length > 0) onPick(picked);
}

function Paperclip() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48" />
    </svg>
  );
}

function Eye() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function Download() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <path d="m7 10 5 5 5-5" />
      <path d="M12 15V3" />
    </svg>
  );
}

function RemoveMark() {
  return (
    <svg
      width="18"
      height="18"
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

export type FileFieldProps = {
  /** The field's name, in the kit label idiom. A
   *  statement of what the field IS; consequence and
   *  refusal text live under the field, never here. */
  label: string;
  /** Multi mode: the attach row stands while files are
   *  held and the input takes several files per pick.
   *  Single mode (default): the attach row retires while
   *  a file is held. */
  multiple?: boolean;
  accept?: string;
  /** The held files, served by the consumer. */
  files: HeldFile[];
  onPick: (files: File[]) => void;
  /** The remove act. Follows the verb-outcome contract:
   *  resolving to a string is a refusal (the string
   *  renders under the field, the file stays); resolving
   *  void is success. Absent ⇒ no remove act renders. */
  onRemove?: (id: string) => void | string | Promise<string | void>;
  /** Absent ⇒ no view act renders on the rows. */
  onView?: (file: HeldFile) => void;
  /** Absent ⇒ no download act renders on the rows. */
  onDownload?: (file: HeldFile) => void;
  disabled?: boolean;
};

export function FileField({
  label,
  multiple = false,
  accept,
  files,
  onPick,
  onRemove,
  onView,
  onDownload,
  disabled = false,
}: FileFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [refusal, setRefusal] = useState<string | null>(null);
  const [pendingRemoveId, setPendingRemoveId] = useState<string | null>(null);

  const canAttach = !disabled && (multiple || files.length === 0);

  const handleRemove = async (file: HeldFile) => {
    if (!onRemove || pendingRemoveId !== null) return;
    setPendingRemoveId(file.id);
    try {
      const result = await onRemove(file.id);
      setRefusal(typeof result === "string" ? result : null);
    } catch (err) {
      setRefusal(err instanceof Error ? err.message : "The file could not be removed.");
    } finally {
      setPendingRemoveId(null);
    }
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    if (!canAttach) return;
    const dropped = e.dataTransfer.files ? Array.from(e.dataTransfer.files) : [];
    if (dropped.length > 0) {
      setRefusal(null);
      onPick(multiple ? dropped : dropped.slice(0, 1));
    }
  };

  return (
    <div>
      <span
        style={{
          display: "block",
          color: "var(--ui-content-secondary)",
          fontSize: "var(--ui-font-size-xs)",
          lineHeight: "var(--ui-line-height-xs)",
          textTransform: "uppercase",
          letterSpacing: "0.06em",
          marginBottom: "var(--ui-space-4)",
        }}
      >
        {label}
      </span>
      <div
        className="overflow-hidden [&>*+*]:[border-top:1px_solid_var(--ui-border-default)]"
        style={{
          backgroundColor: "var(--ui-surface-2)",
          borderColor: "var(--ui-border-default)",
          borderStyle: "solid",
          borderWidth: 1,
          borderRadius: "var(--ui-radius-lg)",
        }}
      >
        {canAttach ? (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex min-h-[47px] w-full cursor-pointer flex-nowrap items-center gap-3 border-0 bg-transparent px-3.5 py-[11px] text-left hover:bg-(--ui-surface-1) focus-visible:outline-2 focus-visible:outline-(--ui-focus-ring)"
            style={{ color: "var(--ui-accent)" }}
          >
            <Paperclip />
            <span className="min-w-0 truncate text-[14.5px] font-medium">Attach file</span>
          </button>
        ) : null}
        {files.map((file) => (
          <div
            key={file.id}
            className="flex min-h-[47px] w-full flex-nowrap items-center gap-3 px-3.5 py-[11px]"
          >
            <div className="min-w-0 flex-1">
              <div
                className="truncate text-[14.5px] font-medium"
                style={{ color: "var(--ui-content-primary)" }}
              >
                {file.name}
              </div>
              {file.meta ? (
                <div
                  className="truncate text-[12.5px]"
                  style={{ color: "var(--ui-content-secondary)" }}
                >
                  {file.meta}
                </div>
              ) : null}
            </div>
            {onView || onDownload || onRemove ? (
              <div className="flex flex-none items-center gap-1">
                {onView ? (
                  <Button
                    variant="ghost"
                    iconOnly
                    ariaLabel={`View ${file.name}`}
                    disabled={disabled}
                    onClick={() => onView(file)}
                  >
                    <Eye />
                  </Button>
                ) : null}
                {onDownload ? (
                  <Button
                    variant="ghost"
                    iconOnly
                    ariaLabel={`Download ${file.name}`}
                    disabled={disabled}
                    onClick={() => onDownload(file)}
                  >
                    <Download />
                  </Button>
                ) : null}
                {onRemove ? (
                  <Button
                    variant="ghost"
                    iconOnly
                    ariaLabel={`Remove ${file.name}`}
                    disabled={disabled || pendingRemoveId !== null}
                    onClick={() => {
                      void handleRemove(file);
                    }}
                  >
                    <RemoveMark />
                  </Button>
                ) : null}
              </div>
            ) : null}
          </div>
        ))}
      </div>
      {canAttach ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className="mt-2 flex items-center justify-center px-3.5 py-4 text-sm max-[480px]:hidden"
          style={{
            backgroundColor: dragging ? "var(--ui-surface-1)" : "transparent",
            borderColor: dragging ? "var(--ui-accent)" : "var(--ui-border-default)",
            borderStyle: "dashed",
            borderWidth: 1,
            borderRadius: "var(--ui-radius-lg)",
            color: "var(--ui-content-secondary)",
          }}
        >
          {multiple ? "Drop files here" : "Drop a file here"}
        </div>
      ) : null}
      {refusal ? (
        <div
          role="alert"
          className="mt-2 rounded-xl px-3.5 py-3 text-sm [overflow-wrap:anywhere]"
          style={{
            backgroundColor:
              "color-mix(in srgb, var(--ui-status-hard-gate) 12%, var(--ui-surface-2))",
            borderColor: "var(--ui-status-hard-gate)",
            borderStyle: "solid",
            borderWidth: 1,
            color: "var(--ui-status-hard-gate-text)",
          }}
        >
          {refusal}
        </div>
      ) : null}
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        multiple={multiple}
        accept={accept}
        disabled={disabled}
        onChange={(e) => {
          setRefusal(null);
          readPick(e, onPick);
        }}
      />
    </div>
  );
}

export type FilePickerProps = {
  accept?: string;
  multiple?: boolean;
  /** Hands up the picked files as File[] — the one
   *  signature for both forms — read synchronously
   *  inside the change handler. */
  onPick: (files: File[]) => void;
  /** Registers the picker's open act on mount and null
   *  on unmount, so a distant act (a tile, an add row, a
   *  drawer's Replace) fires this same picker. */
  onPickerReady?: (open: (() => void) | null) => void;
};

/** The wiring form: exactly one hidden input, no field
 *  chrome, no trigger of its own — the surface's own
 *  presentations are the triggers, registered through
 *  onPickerReady or fired by the surface's own seat for
 *  this input. The pick is routed by the surface, never
 *  form-posted. */
export function FilePicker({ accept, multiple = false, onPick, onPickerReady }: FilePickerProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!onPickerReady) return;
    onPickerReady(() => inputRef.current?.click());
    return () => onPickerReady(null);
  }, [onPickerReady]);

  return (
    <input
      ref={inputRef}
      type="file"
      className="hidden"
      multiple={multiple}
      accept={accept}
      onChange={(e) => readPick(e, onPick)}
    />
  );
}
