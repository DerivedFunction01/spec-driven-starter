// Sheet — modal panel / confirm sheet: Escape and the backdrop close,
// focus moves to the panel on open, the visible title is the accessible
// name. Panel width is net of its own margins — its margin box never
// overflows the root — and content scrolls inside the panel's bound.
import { type ReactNode, useEffect, useRef } from "react";
import { useIsPhone } from "../../lib/responsive";

export type SheetProps = {
  open: boolean;
  title: string;
  onClose: () => void;
  /** Anchor id (`<section-or-exhibit>/<component>`, §14) — renders `data-anchor` on the root. */
  anchor?: string;
  /** Phone only: the panel fills the viewport height
   * (100dvh) with its foot pinned — the long-editor form.
   * No effect at desktop width. */
  fullHeight?: boolean;
  className?: string;
  children?: ReactNode;
  footer?: ReactNode;
};

export function Sheet({
  open,
  title,
  onClose,
  anchor,
  fullHeight = false,
  className,
  children,
  footer,
}: SheetProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const isPhone = useIsPhone();
  const fullPhone = fullHeight && isPhone;

  useEffect(() => {
    if (!open) return;
    panelRef.current?.focus();
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div data-anchor={anchor} className="fixed inset-0 z-50 flex items-stretch justify-end">
      <button
        type="button"
        aria-label="Dismiss"
        onClick={onClose}
        className="absolute inset-0 cursor-default"
        style={{
          backgroundColor: "color-mix(in srgb, var(--ui-content-primary) 45%, transparent)",
          transitionDuration: "var(--ui-motion-duration-sheet)",
          transitionTimingFunction: "var(--ui-motion-ease)",
        }}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={[
          fullPhone
            ? "relative m-0 flex w-full flex-col focus-visible:outline-none"
            : "relative m-2 flex w-[calc(100%-1rem)] max-w-[480px] flex-col focus-visible:outline-none",
          className ?? "",
        ]
          .filter(Boolean)
          .join(" ")}
        style={{
          backgroundColor: "var(--ui-surface-3)",
          borderColor: "var(--ui-border-default)",
          borderStyle: "solid",
          borderWidth: 1,
          borderRadius: "var(--ui-panel-radius)",
          boxShadow: "var(--ui-shadow-overlay)",
          padding: "var(--ui-panel-padding)",
          color: "var(--ui-content-primary)",
          ...(fullPhone ? { height: "100dvh" } : {}),
        }}
      >
        <h2 className="mb-4 text-lg font-semibold">{title}</h2>
        <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
        {footer ? (
          <div className="mt-6 flex flex-wrap justify-end gap-2 [&>*]:shrink-0">{footer}</div>
        ) : null}
      </div>
    </div>
  );
}
