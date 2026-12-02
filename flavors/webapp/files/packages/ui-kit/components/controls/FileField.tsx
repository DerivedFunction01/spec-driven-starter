// FileField — the kit's one file input, in field and wiring (FilePicker) forms.
// The label is a span, not a <label>: a label bound to the hidden input
// would forward clicks from the held rows' text to the picker.
// Contract: context/component-contracts.md#file-field.

import {
  type ChangeEvent,
  type DragEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { Download, Eye, Paperclip, X } from "lucide-react";
import { Button } from "./Button";

/** One held file, as served: the consumer owns this
 *  state; the field renders it and reports acts against
 *  it, it never adds or removes entries itself. */
export type HeldFile = {
  id: string;
  name: string;
  meta?: string;
};

/** Copy the File list out inside the change handler before
 *  clearing the input's value: clearing first would empty
 *  the list; not clearing would swallow a re-pick. */
function readPick(e: ChangeEvent<HTMLInputElement>, onPick: (files: File[]) => void) {
  const picked = e.target.files ? Array.from(e.target.files) : [];
  e.target.value = "";
  if (picked.length > 0) onPick(picked);
}

export type FileFieldProps = {
  /** The field's name, in the kit label idiom. A
   *  statement of what the field IS; consequence and
   *  refusal text live under the field, never here. */
  label: string;
  /** Multi: the attach row stands while files are held;
   *  single (default): it retires while a file is held. */
  multiple?: boolean;
  accept?: string;
  /** The held files, served by the consumer. */
  files: HeldFile[];
  onPick: (files: File[]) => void;
  /** Resolving to a string is a refusal: the string renders
   *  under the field and the file stays; void is success.
   *  Absent ⇒ no remove act renders. */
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
            <Paperclip size={18} strokeWidth={2} aria-hidden="true" className="shrink-0" />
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
                    <Eye size={18} strokeWidth={2} aria-hidden="true" />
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
                    <Download size={18} strokeWidth={2} aria-hidden="true" />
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
                    <X size={18} strokeWidth={2} aria-hidden="true" />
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

/** Wiring form: one hidden input, no chrome or trigger of
 *  its own; the surface's presentations fire it via
 *  onPickerReady. The pick is never form-posted. */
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
