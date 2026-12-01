// KitSpecimenAdditions — the additions half of the kit
// specimen harness (NOT a section component; sections never
// import it). Renders the kit primitives added after the
// original harness — search, counter, date picking,
// disclosure, file fields, the overlay contracts, pagination,
// the picker select, the input chip, the editor shell, and
// the row and field upgrades — in their contracted variants
// with local fixture state, so the contracts matrix is
// reviewable in one render. Split from Specimen.tsx along
// the additions seam to keep each harness file under the
// line cap; the original sections stay in Specimen.tsx.
import { type ReactNode, useRef, useState } from "react";
import { Button } from "../controls/Button";
import { Counter } from "../display/Counter";
import { DatePicker } from "../controls/DatePicker";
import { Disclosure } from "../display/Disclosure";
import { Dialog } from "./Dialog";
import { EditorShell } from "./EditorShell";
import { Guard, GuardForm } from "./Guard";
import { GroupedList, Row } from "../display/GroupedList";
import { InputChip } from "../controls/InputChip";
import { PaginatedList } from "../display/PaginatedList";
import { PickerSelect } from "../controls/PickerSelect";
import { SearchField } from "../controls/SearchField";
import { Sheet } from "./Sheet";
import { StatusChip } from "../display/StatusChip";
import { FileField, FilePicker, type HeldFile } from "../controls/FileField";
import { CellField, Field, Input, ToolbarSelect } from "../controls/Fields";

const PICKER_OPTIONS = [
  "Alpha",
  "Bravo",
  "Charlie",
  "Delta",
  "Echo",
  "Foxtrot",
  "Golf",
  "Hotel",
  "India",
  "Juliett",
  "Kilo",
  "Lima",
  "Mike",
  "November",
].map((label) => ({ value: label.toLowerCase(), label }));

/** Served range labels for the PaginatedList pages
 *  fixture, keyed by page — literal strings, as served. */
const PAGE_LABELS: Record<number, string> = {
  1: "1–25 of 100",
  2: "26–50 of 100",
  3: "51–75 of 100",
  4: "76–100 of 100",
};

const MONTH_LABELS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** The fixture's served date label for a committed ISO
 *  day, so a pick updates the DatePicker face. */
function fixtureDateLabel(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  return `${MONTH_LABELS[month - 1]} ${day}, ${year}`;
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-6">
      <h2
        className="mb-3 text-xs font-semibold tracking-[0.06em] uppercase"
        style={{ color: "var(--ui-content-secondary)" }}
      >
        {title}
      </h2>
      <div className="flex flex-wrap items-start gap-3">{children}</div>
    </section>
  );
}

export function KitSpecimenAdditions() {
  const [query, setQuery] = useState("rug");
  const [dateISO, setDateISO] = useState<string | null>("2026-12-12");
  const [heldFiles, setHeldFiles] = useState<HeldFile[]>([
    { id: "f1", name: "intake-photo.jpg", meta: "1.2 MB · image" },
    { id: "f2", name: "signed-estimate.pdf", meta: "84 KB · PDF" },
  ]);
  const fileSeq = useRef(0);
  const [pickerOpenFn, setPickerOpenFn] = useState<(() => void) | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [fullSheetOpen, setFullSheetOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(25);
  const [pickerValue, setPickerValue] = useState<string | null>("foxtrot");
  const [pickerUnset, setPickerUnset] = useState<string | null>(null);
  const [enteredChips, setEnteredChips] = useState(["wool", "pet odor", "fringe"]);
  const [cellEmail, setCellEmail] = useState("crew@example.com");
  const [toolbarSort, setToolbarSort] = useState("name");

  const appendFiles = (picked: File[]) => {
    setHeldFiles((prev) => [
      ...prev,
      ...picked.map((f) => {
        fileSeq.current += 1;
        return { id: `picked-${fileSeq.current}`, name: f.name };
      }),
    ]);
  };

  return (
    <div style={{ backgroundColor: "var(--ui-surface-canvas)", padding: "var(--ui-space-24)" }}>
      <Section title="SearchField — inset icon, clear act, results line">
        <div style={{ width: 360, maxWidth: "100%" }}>
          <SearchField
            value={query}
            onChange={setQuery}
            placeholder="Search jobs"
            ariaLabel="Search jobs"
            resultsCount={1250}
          />
          <div className="mt-3">
            <SearchField
              value="paused query"
              onChange={() => undefined}
              ariaLabel="Search (disabled)"
              disabled
            />
          </div>
        </div>
      </Section>

      <Section title="Counter — zero is absence">
        <Counter count={0} />
        <Counter count={3} />
        <Counter count={999} />
        <Counter count={1250} unit="jobs" />
        <Counter count={999950} />
        <Counter count={7} tone="attention" />
        <Counter count={12} size="compact" />
      </Section>

      <Section title="DatePicker — served day states, staged on phone">
        <div style={{ width: 360, maxWidth: "100%" }}>
          <DatePicker
            label="Service date"
            valueISO={dateISO}
            valueLabel={dateISO ? fixtureDateLabel(dateISO) : undefined}
            onCommit={setDateISO}
            todayISO="2026-12-01"
            minISO="2026-11-01"
            maxISO="2027-01-31"
            dayState={(iso) =>
              iso === "2026-12-25" ? { closed: true, reason: "holiday" } : undefined
            }
          />
        </div>
      </Section>

      <Section title="Disclosure — closed header is label + summary alone">
        <div className="flex flex-col gap-3" style={{ width: 360, maxWidth: "100%" }}>
          <Disclosure label="Travel" summary="A 30-minute buffer rides between jobs.">
            <p className="text-sm">The buffer applies in both directions around a job.</p>
          </Disclosure>
          <Disclosure label="Pricing" summary="The minimum charge applies per visit." defaultOpen dirty>
            <p className="text-sm">Edits here are unsaved — the dirty marker rides the header.</p>
          </Disclosure>
        </div>
      </Section>

      <Section title="FileField / FilePicker — one file input, two forms">
        <div style={{ width: 360, maxWidth: "100%" }}>
          <FileField
            label="Attachments"
            multiple
            files={heldFiles}
            onPick={appendFiles}
            onRemove={(id) => setHeldFiles((prev) => prev.filter((f) => f.id !== id))}
            onView={() => undefined}
            onDownload={() => undefined}
          />
          <div className="mt-3">
            <Button variant="secondary" onClick={() => pickerOpenFn?.()}>
              Attach via wiring picker
            </Button>
            <FilePicker
              multiple
              onPick={appendFiles}
              onPickerReady={(open) => setPickerOpenFn(() => open)}
            />
          </div>
        </div>
      </Section>

      <Section title="Dialog / Guard / Sheet fullHeight — overlay contracts">
        <Button variant="secondary" onClick={() => setDialogOpen(true)}>
          Open dialog
        </Button>
        <Dialog
          open={dialogOpen}
          title="Approve the quarterly reconciliation export for the north region service ledger"
          description="The export covers every closed job in the quarter."
          onClose={() => setDialogOpen(false)}
          footer={
            <>
              <Button variant="ghost" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" onClick={() => setDialogOpen(false)}>
                Approve
              </Button>
            </>
          }
        >
          <p className="text-sm">The long title wraps inside its close reserve.</p>
        </Dialog>
        <Guard
          severity="arm"
          actionLabel="Archive job"
          confirmLabel="Archive"
          statement="Archive this job and its photos. It leaves the active board."
          onCommit={() => undefined}
        />
        <Guard
          severity="dialog"
          actionLabel="Delete entry"
          confirmTitle="Delete this entry?"
          confirmDescription="The entry is removed and cannot be restored."
          confirmLabel="Delete"
          variant="danger"
          onCommit={() => undefined}
        />
        <div style={{ width: 360, maxWidth: "100%" }}>
          <GuardForm
            triggerLabel="Save route"
            confirmTitle="Save this route?"
            confirmDescription="The route applies to every future booking."
            onCommit={() => undefined}
          >
            <Field label="Route name">
              {(id, binding) => (
                <Input
                  id={id}
                  defaultValue="North loop"
                  aria-describedby={binding.describedBy}
                  aria-invalid={binding.invalid}
                />
              )}
            </Field>
          </GuardForm>
        </div>
        <Button variant="secondary" onClick={() => setFullSheetOpen(true)}>
          Open full-height sheet
        </Button>
        <Sheet
          open={fullSheetOpen}
          title="Visit notes"
          fullHeight
          onClose={() => setFullSheetOpen(false)}
          footer={
            <>
              <Button variant="ghost" onClick={() => setFullSheetOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" onClick={() => setFullSheetOpen(false)}>
                Done
              </Button>
            </>
          }
        >
          <p className="mb-3 text-sm">The full-height form: the body grows and scrolls.</p>
          <p className="mb-3 text-sm">The foot stays pinned below it at phone width.</p>
          <p className="mb-3 text-sm">Arrival: gate code confirmed with the customer.</p>
          <p className="mb-3 text-sm">Treatment: pre-treated the traffic lanes.</p>
          <p className="mb-3 text-sm">Drying: two air movers left on site.</p>
          <p className="mb-3 text-sm">Return visit: scheduled with the office.</p>
          <p className="text-sm">Notes close with the Done act in the pinned foot.</p>
        </Sheet>
      </Section>

      <Section title="PaginatedList — more and pages postures">
        <div style={{ width: 360, maxWidth: "100%" }}>
          <PaginatedList posture="more" rangeLabel="1–3 of 9" hasMore onShowMore={() => undefined}>
            <GroupedList>
              <Row label="Foundations" value="4 steps" />
              <Row label="Component kit" value="3 steps" />
              <Row label="Closeout" value="2 steps" />
            </GroupedList>
          </PaginatedList>
        </div>
        <div style={{ width: 360, maxWidth: "100%" }}>
          <PaginatedList
            posture="pages"
            rangeLabel={PAGE_LABELS[page]}
            page={page}
            pageCount={4}
            onPageChange={setPage}
            perPage={perPage}
            perPageOptions={[25, 50]}
            onPerPageChange={setPerPage}
          >
            <GroupedList>
              <Row label="Foundations" value="4 steps" />
              <Row label="Component kit" value="3 steps" />
              <Row label="Closeout" value="2 steps" />
            </GroupedList>
          </PaginatedList>
        </div>
      </Section>

      <Section title="PickerSelect — the picker form, beside the native Select">
        <div className="flex flex-col gap-3" style={{ width: 360, maxWidth: "100%" }}>
          <PickerSelect
            label="Depot"
            options={PICKER_OPTIONS}
            value={pickerValue}
            onCommit={setPickerValue}
          />
          <PickerSelect
            label="Crew lead"
            options={PICKER_OPTIONS}
            value={pickerUnset}
            onCommit={setPickerUnset}
          />
        </div>
      </Section>

      <Section title="InputChip — entered values, remove act required">
        {enteredChips.map((chip) => (
          <InputChip
            key={chip}
            label={chip}
            onRemove={() => setEnteredChips((prev) => prev.filter((c) => c !== chip))}
          />
        ))}
      </Section>

      <Section title="EditorShell — identity over sections, one open">
        <div style={{ width: 420, maxWidth: "100%" }}>
          <EditorShell
            identity={
              <div>
                <div className="text-base font-semibold">M. Alvarez</div>
                <div
                  className="text-sm"
                  style={{ color: "var(--ui-content-secondary)" }}
                >
                  Crew lead · North region
                </div>
              </div>
            }
            sections={[
              {
                id: "profile",
                label: "Profile",
                summary: "Name, phone, role",
                content: (
                  <Field label="Display name">
                    {(id) => <Input id={id} defaultValue="M. Alvarez" />}
                  </Field>
                ),
              },
              {
                id: "schedule",
                label: "Schedule",
                summary: "Mon–Fri · 8:00–16:00",
                content: <p className="text-sm">The standing week, closed on holidays.</p>,
              },
              {
                id: "access",
                label: "Access",
                summary: "2 keys held",
                content: <p className="text-sm">Depot key and van key, both signed out.</p>,
              },
            ]}
          />
        </div>
      </Section>

      <Section title="GroupedList Row — value, not-set, own-row chip">
        <div style={{ width: 360, maxWidth: "100%" }}>
          <GroupedList>
            <Row label="Gate code" showNotSet />
            <Row label="Buffer" value="30 minutes" />
            <Row
              label="Storm Compass 26"
              sub="High-RAM · held by pay-monitor"
              chip={<StatusChip tone="warn" label="Renewal due" />}
              chipPlacement="own-row"
            />
          </GroupedList>
        </div>
      </Section>

      <Section title="Fields — help, error, cell and toolbar postures">
        <div className="flex flex-col gap-3" style={{ width: 360, maxWidth: "100%" }}>
          <Field label="Contact email" help="Used for the booking confirmation.">
            {(id, binding) => (
              <Input
                id={id}
                type="email"
                defaultValue="crew@example.com"
                aria-describedby={binding.describedBy}
                aria-invalid={binding.invalid}
              />
            )}
          </Field>
          <Field label="Access code" error="The code must be four digits.">
            {(id, binding) => (
              <Input
                id={id}
                defaultValue="12"
                aria-describedby={binding.describedBy}
                aria-invalid={binding.invalid}
              />
            )}
          </Field>
          <div className="flex items-center gap-3">
            <span className="text-sm" style={{ color: "var(--ui-content-secondary)" }}>
              Notify
            </span>
            <CellField label="Notification email">
              <Input value={cellEmail} onChange={(e) => setCellEmail(e.target.value)} />
            </CellField>
          </div>
          <ToolbarSelect
            ariaLabel="Sort order"
            options={[
              { value: "name", label: "Name" },
              { value: "date", label: "Date" },
              { value: "status", label: "Status" },
            ]}
            value={toolbarSort}
            onChange={(e) => setToolbarSort(e.target.value)}
          />
        </div>
      </Section>
    </div>
  );
}
