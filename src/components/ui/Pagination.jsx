import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

export function Pagination({
  currentPage,
  totalItems,
  pageSize = 100,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [50, 100],
}) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const start = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const end = Math.min(totalItems, safePage * pageSize);

  if (totalItems === 0) return null;

  const pages = [];
  const maxButtons = 5;
  let from = Math.max(1, safePage - 2);
  let to = Math.min(totalPages, from + maxButtons - 1);
  if (to - from + 1 < maxButtons) from = Math.max(1, to - maxButtons + 1);
  for (let p = from; p <= to; p++) pages.push(p);

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-line bg-surface px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-3 text-xs text-ink-secondary">
        <span className="tabular-nums">
          Showing <strong className="font-medium text-ink">{start.toLocaleString()}–{end.toLocaleString()}</strong> of{' '}
          <strong className="font-medium text-ink">{totalItems.toLocaleString()}</strong>
        </span>
        {onPageSizeChange && (
          <label className="inline-flex items-center gap-1.5">
            <span className="text-ink-muted">Per page</span>
            <select
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="rounded-md border border-line bg-surface-sunken px-2 py-1 text-xs text-ink hover:border-line-strong"
            >
              {pageSizeOptions.map((sz) => (
                <option key={sz} value={sz}>
                  {sz}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex flex-wrap items-center gap-1" role="navigation" aria-label="Pagination">
          <button
            type="button"
            onClick={() => onPageChange(1)}
            disabled={safePage === 1}
            aria-label="First page"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-line bg-surface-sunken text-ink-secondary transition-colors hover:border-line-strong hover:text-ink disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ChevronsLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onPageChange(safePage - 1)}
            disabled={safePage === 1}
            aria-label="Previous page"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-line bg-surface-sunken text-ink-secondary transition-colors hover:border-line-strong hover:text-ink disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>

          {from > 1 && <span className="px-1 text-xs text-ink-muted">…</span>}
          {pages.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => onPageChange(p)}
              aria-current={p === safePage ? 'page' : undefined}
              className={`inline-flex h-8 min-w-[32px] items-center justify-center rounded-md border px-2 text-xs font-medium tabular-nums transition-colors ${
                p === safePage
                  ? 'border-accent-line bg-accent-soft text-accent'
                  : 'border-line bg-surface-sunken text-ink-secondary hover:border-line-strong hover:text-ink'
              }`}
            >
              {p}
            </button>
          ))}
          {to < totalPages && <span className="px-1 text-xs text-ink-muted">…</span>}

          <button
            type="button"
            onClick={() => onPageChange(safePage + 1)}
            disabled={safePage === totalPages}
            aria-label="Next page"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-line bg-surface-sunken text-ink-secondary transition-colors hover:border-line-strong hover:text-ink disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onPageChange(totalPages)}
            disabled={safePage === totalPages}
            aria-label="Last page"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-line bg-surface-sunken text-ink-secondary transition-colors hover:border-line-strong hover:text-ink disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ChevronsRight className="h-3.5 w-3.5" />
          </button>

          <span className="ml-2 text-xs text-ink-secondary tabular-nums">
            Page {safePage} / {totalPages}
          </span>
        </div>
      )}
    </div>
  );
}
