// EditorShell — the record-editor shell: an identity
// block over a grouped list of section rows, where the
// open section's content panel mounts in the list flow
// directly under its row. Exactly one section is
// mounted at a time: selecting another row moves the
// open section, and the previously open section's
// content leaves the tree — the page never grows by
// accumulation, and a closed section costs nothing.
// Each section row is the kit's Row: the section's
// label, its summary carried as the row's value, and
// the push chevron in its fixed slot. The summaries
// are SERVED — they arrive as props in their display
// form, and the shell derives nothing: it does not
// compute a summary from a section's content, count
// its fields, or judge its state. What a summary says
// is the backend's statement about the record, and
// the shell renders it beside the row it describes.
// Controlled (`openId` / `onOpenChange`) or
// uncontrolled (`defaultOpenId`, defaulting to the
// first section), the Disclosure pattern: the shell
// owns only which section is open — the sections'
// content, state, and saving are the consumer's.
// Contract: README, "Additions from the empkit register".

import { type ReactNode, useState } from "react";
import { GroupedList, Row } from "../display/GroupedList";

export type EditorSection = {
  id: string;
  label: string;
  /** The section's served summary, rendered as the
   *  row's value. Absent ⇒ the row renders no value
   *  (honest absence, no placeholder). */
  summary?: ReactNode;
  /** The section's editor, mounted only while the
   *  section is open. */
  content: ReactNode;
};

export type EditorShellProps = {
  /** The record's identity block, rendered above the
   *  section list in the consumer's own form. */
  identity: ReactNode;
  sections: EditorSection[];
  /** Controlled open section id; pair with
   *  `onOpenChange`. */
  openId?: string;
  /** Uncontrolled initial open section. Defaults to
   *  the first section. Ignored when `openId` is
   *  supplied. */
  defaultOpenId?: string;
  onOpenChange?: (openId: string) => void;
  className?: string;
};

export function EditorShell({
  identity,
  sections,
  openId: openIdProp,
  defaultOpenId,
  onOpenChange,
  className,
}: EditorShellProps) {
  const [uncontrolledOpenId, setUncontrolledOpenId] = useState<string | undefined>(
    defaultOpenId ?? sections[0]?.id,
  );
  const openId = openIdProp !== undefined ? openIdProp : uncontrolledOpenId;

  const select = (id: string) => {
    if (id === openId) return;
    if (openIdProp === undefined) setUncontrolledOpenId(id);
    onOpenChange?.(id);
  };

  return (
    <div className={className}>
      <div className="mb-5">{identity}</div>
      <GroupedList>
        {sections.map((section) => {
          const open = section.id === openId;
          return [
            <Row
              key={section.id}
              label={section.label}
              value={section.summary}
              chevron
              onClick={() => select(section.id)}
            />,
            open ? (
              <div
                key={`${section.id}-panel`}
                role="region"
                aria-label={section.label}
                style={{
                  padding: "var(--ui-space-16)",
                  backgroundColor: "var(--ui-surface-1)",
                }}
              >
                {section.content}
              </div>
            ) : null,
          ];
        })}
      </GroupedList>
    </div>
  );
}
