// EditorShell — the record-editor shell: section rows with
// the open section's panel mounted under its row; exactly
// one section is mounted at a time. Summaries are SERVED —
// the shell derives nothing from a section's content.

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
