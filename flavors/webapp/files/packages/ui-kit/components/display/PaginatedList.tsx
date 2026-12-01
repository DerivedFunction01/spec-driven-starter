// PaginatedList — the served-pagination wrapper, in two
// postures: `more` (the position line + a Show more act)
// and `pages` (the range line, a per-page select, and
// prev/next). The position text arrives served, as a
// string, and renders verbatim — the component derives
// nothing and formats nothing: it never counts children,
// never computes a range, never formats a total. The
// current page likewise arrives as a prop; the component
// holds no page state over served data — a page change
// is a callback carrying the requested page, and the
// per-page select commits on change through its callback.
// The page's rows are the caller's, rendered as given.
import type { ReactNode } from "react";
import { Button } from "../controls/Button";
import { Select } from "../controls/Fields";

export type PaginatedListProps = {
  posture: "more" | "pages";
  /** The page's rows, rendered as given. */
  children: ReactNode;
  /** The served position text, rendered verbatim
   * (e.g. "1–25 of 1.3k" arrives already formatted). */
  rangeLabel: string;
  /** `more` posture: whether a further page exists. The
   * Show more act renders only when this is true. */
  hasMore?: boolean;
  onShowMore?: () => void;
  /** `pages` posture: the current page, served (1-based). */
  page?: number;
  /** `pages` posture: the served page count. Next is
   * disabled at or beyond it. */
  pageCount?: number;
  onPageChange?: (page: number) => void;
  /** The served per-page size, as the select's value. */
  perPage?: number;
  /** The per-page sizes offered; the select renders only
   * when this is given and non-empty. */
  perPageOptions?: number[];
  onPerPageChange?: (n: number) => void;
  className?: string;
};

export function PaginatedList({
  posture,
  children,
  rangeLabel,
  hasMore = false,
  onShowMore,
  page,
  pageCount,
  onPageChange,
  perPage,
  perPageOptions,
  onPerPageChange,
  className,
}: PaginatedListProps) {
  const position = (
    <span className="text-sm" style={{ color: "var(--ui-content-secondary)" }}>
      {rangeLabel}
    </span>
  );

  return (
    <div className={className}>
      <div>{children}</div>
      {posture === "more" ? (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          {position}
          {hasMore ? (
            <span style={{ marginLeft: "auto" }}>
              <Button variant="secondary" onClick={() => onShowMore?.()}>
                Show more
              </Button>
            </span>
          ) : null}
        </div>
      ) : (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          {position}
          <span className="flex flex-wrap items-center gap-3" style={{ marginLeft: "auto" }}>
            {perPageOptions && perPageOptions.length > 0 ? (
              <span className="block w-[76px]">
                <Select
                  ariaLabel="Rows per page"
                  options={perPageOptions.map((n) => ({ value: String(n), label: String(n) }))}
                  value={perPage !== undefined ? String(perPage) : undefined}
                  onChange={(e) => onPerPageChange?.(Number(e.target.value))}
                />
              </span>
            ) : null}
            <span className="flex items-center gap-2">
              <Button
                variant="secondary"
                disabled={page === undefined || page <= 1}
                onClick={() => {
                  if (page !== undefined && page > 1) onPageChange?.(page - 1);
                }}
              >
                Prev
              </Button>
              <Button
                variant="secondary"
                disabled={
                  page === undefined || pageCount === undefined || page >= pageCount
                }
                onClick={() => {
                  if (page !== undefined && pageCount !== undefined && page < pageCount)
                    onPageChange?.(page + 1);
                }}
              >
                Next
              </Button>
            </span>
          </span>
        </div>
      )}
    </div>
  );
}
