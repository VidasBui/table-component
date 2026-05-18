import { useEffect } from 'react';
import type { PaginationProps } from './Pagination.types';
import { injectStyles } from '../../styles/inject';

export function Pagination({
  pagination,
  showPageSizeSelector = false,
  showItemCount = true,
  children,
  labels,
  className,
  style,
}: PaginationProps) {
  useEffect(() => {
    injectStyles();
  }, []);

  const {
    page,
    pageSize,
    totalPages,
    totalItems,
    pageSizeOptions,
    pageRange,
    firstItem,
    lastItem,
    goToPage,
    nextPage,
    prevPage,
    canPrevPage,
    canNextPage,
    setPageSize,
  } = pagination;

  const prevLabel = labels?.previous ?? '‹ Prev';
  const nextLabel = labels?.next ?? 'Next ›';
  const rowsLabel = labels?.rowsPerPage ?? 'Rows per page:';
  const navLabel = labels?.navigationLabel ?? 'Pagination navigation';
  const ellipsisLabel = labels?.ellipsisLabel ?? 'More pages';

  return (
    <nav
      aria-label={navLabel}
      className={['rtl-pg', className].filter(Boolean).join(' ')}
      style={style}
    >
      {showItemCount && totalItems > 0 && (
        <span className="rtl-pg-info">
          {firstItem}–{lastItem} of {totalItems}
        </span>
      )}

      {children}

      <button
        type="button"
        className="rtl-pg-btn"
        onClick={prevPage}
        disabled={!canPrevPage}
        aria-label="Go to previous page"
      >
        {prevLabel}
      </button>

      {pageRange.map((entry, idx) =>
        entry === null ? (
          <span
            key={`ellipsis-${idx}`}
            className="rtl-pg-ellipsis"
            aria-hidden="true"
            title={ellipsisLabel}
          >
            …
          </span>
        ) : (
          <button
            key={entry}
            type="button"
            className="rtl-pg-btn"
            onClick={() => goToPage(entry)}
            aria-label={`Go to page ${entry}`}
            aria-current={entry === page ? 'page' : undefined}
          >
            {entry}
          </button>
        ),
      )}

      <button
        type="button"
        className="rtl-pg-btn"
        onClick={nextPage}
        disabled={!canNextPage}
        aria-label="Go to next page"
      >
        {nextLabel}
      </button>

      {showPageSizeSelector && (
        <label className="rtl-pg-size">
          {rowsLabel}
          <select
            value={pageSize}
            onChange={(e) => setPageSize(Number(e.target.value))}
            aria-label={rowsLabel}
          >
            {pageSizeOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </label>
      )}

      <span
        role="status"
        aria-live="polite"
        aria-atomic="true"
        style={{
          position: 'absolute',
          width: 1,
          height: 1,
          padding: 0,
          margin: -1,
          overflow: 'hidden',
          clip: 'rect(0,0,0,0)',
          whiteSpace: 'nowrap',
          border: 0,
        }}
      >
        {`Page ${page} of ${totalPages}`}
      </span>
    </nav>
  );
}
