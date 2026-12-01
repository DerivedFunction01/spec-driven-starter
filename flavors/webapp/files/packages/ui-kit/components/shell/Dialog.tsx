// Dialog — the centred dialog (overlay contracts). The
// Sheet's construction idiom — backdrop button, Escape
// listener, focus moves to the panel on open, the visible
// title is the accessible name — in the centred form: for
// dialog needs that are not the Sheet's side panel and
// not commit guards (guards route through Guard, which
// composes this dialog for its dialog rung).
// Header contract: the close act is THE close — an X at
// the header's top-right, absolutely positioned, and the
// title container carries a close reserve (padding-right
// at the px-10 measure) so a long title wraps inside its
// own measure and never runs under the close act. No
// second close renders anywhere: the backdrop dismisses,
// Escape dismisses, and neither is a second close act.
// The content region scrolls inside the panel's bound
// (max height net of the root's padding) and the footer
// wraps exactly as the Sheet's footer wraps.
// Contract: context/component-contracts.md#dialog.
import { type ReactNode, useEffect, useRef } from "react";

export type DialogProps = {
  open: boolean;
  title: string;
  description?: string;
  onClose: () => void;
  children?: ReactNode;
  footer?: ReactNode;
};

export function Dialog({ open, title, description, onClose, children, footer }: DialogProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);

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
    <div className="fixed inset-0 z-50 flex items-center justify-center">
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
        className="relative flex max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-[440px] flex-col focus-visible:outline-none"
        style={{
          backgroundColor: "var(--ui-surface-3)",
          borderColor: "var(--ui-border-default)",
          borderStyle: "solid",
          borderWidth: 1,
          borderRadius: "var(--ui-panel-radius)",
          boxShadow: "var(--ui-shadow-overlay)",
          padding: "var(--ui-panel-padding)",
          color: "var(--ui-content-primary)",
        }}
      >
        <div className="relative mb-4 pr-10">
          <h2 className="text-lg font-semibold">{title}</h2>
          {description ? (
            <p
              className="mt-1"
              style={{
                color: "var(--ui-content-secondary)",
                fontSize: "var(--ui-font-size-sm)",
                lineHeight: "var(--ui-line-height-sm)",
              }}
            >
              {description}
            </p>
          ) : null}
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="absolute top-0 right-0 flex h-[38px] w-[38px] cursor-pointer items-center justify-center text-lg select-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-(--ui-focus-ring) [@media(pointer:coarse)]:h-[44px] [@media(pointer:coarse)]:w-[44px]"
            style={{
              backgroundColor: "transparent",
              borderWidth: 0,
              borderRadius: "var(--ui-button-radius)",
              color: "var(--ui-content-secondary)",
            }}
          >
            ×
          </button>
        </div>
        <div className="min-h-0 overflow-y-auto">{children}</div>
        {footer ? (
          <div className="mt-6 flex flex-wrap justify-end gap-2 [&>*]:shrink-0">{footer}</div>
        ) : null}
      </div>
    </div>
  );
}
