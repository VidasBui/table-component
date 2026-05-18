import { useState, useCallback, useMemo } from 'react';

export interface UsePaginationOptions {

  totalItems: number;

  pageSizeOptions?: number[];

  initialPage?: number;

  initialPageSize?: number;

  page?: number;

  onPageChange?: (page: number) => void;

  pageSize?: number;

  onPageSizeChange?: (size: number) => void;
}

export interface UsePaginationResult {

  page: number;

  pageSize: number;

  totalPages: number;

  totalItems: number;

  pageSizeOptions: number[];

  pageItems: <T>(data: T[]) => T[];

  goToPage: (page: number) => void;

  nextPage: () => void;

  prevPage: () => void;

  canPrevPage: boolean;

  canNextPage: boolean;

  setPageSize: (size: number) => void;

  pageRange: (number | null)[];

  firstItem: number;

  lastItem: number;
}

function computePageRange(page: number, totalPages: number): (number | null)[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const result: (number | null)[] = [1];

  if (page > 3) result.push(null);

  const start = Math.max(2, page - 1);
  const end = Math.min(totalPages - 1, page + 1);
  for (let p = start; p <= end; p++) result.push(p);

  if (page < totalPages - 2) result.push(null);

  result.push(totalPages);
  return result;
}

const DEFAULT_PAGE_SIZE_OPTIONS = [10, 25, 50];

export function usePagination(options: UsePaginationOptions): UsePaginationResult {
  const {
    totalItems,
    pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
    initialPage = 1,
    initialPageSize,
    page: controlledPage,
    onPageChange,
    pageSize: controlledPageSize,
    onPageSizeChange,
  } = options;

  const isPageControlled = controlledPage !== undefined || onPageChange !== undefined;
  const isSizeControlled = controlledPageSize !== undefined || onPageSizeChange !== undefined;

  const defaultSize = initialPageSize ?? pageSizeOptions[0] ?? 10;

  const [internalPage, setInternalPage] = useState(initialPage);
  const [internalPageSize, setInternalPageSize] = useState(defaultSize);

  const activePageSize = isSizeControlled ? (controlledPageSize ?? defaultSize) : internalPageSize;
  const totalPages = Math.max(1, Math.ceil(totalItems / activePageSize));

  const rawPage = isPageControlled ? (controlledPage ?? 1) : internalPage;
  const activePage = Math.min(Math.max(1, rawPage), totalPages);

  const goToPage = useCallback(
    (target: number) => {
      const clamped = Math.min(Math.max(1, target), totalPages);
      if (isPageControlled) {
        onPageChange?.(clamped);
      } else {
        setInternalPage(clamped);
      }
    },
    [totalPages, isPageControlled, onPageChange],
  );

  const nextPage = useCallback(() => goToPage(activePage + 1), [goToPage, activePage]);
  const prevPage = useCallback(() => goToPage(activePage - 1), [goToPage, activePage]);

  const setPageSize = useCallback(
    (size: number) => {
      if (isSizeControlled) {
        onPageSizeChange?.(size);

      } else {
        setInternalPageSize(size);
        setInternalPage(1);
      }
    },
    [isSizeControlled, onPageSizeChange],
  );

  const pageRange = useMemo(
    () => computePageRange(activePage, totalPages),
    [activePage, totalPages],
  );

  const firstItem = totalItems === 0 ? 0 : (activePage - 1) * activePageSize + 1;
  const lastItem = totalItems === 0 ? 0 : Math.min(activePage * activePageSize, totalItems);

  const pageItems = useCallback(
    <T>(data: T[]): T[] => {
      const start = (activePage - 1) * activePageSize;
      return data.slice(start, start + activePageSize);
    },
    [activePage, activePageSize],
  );

  return {
    page: activePage,
    pageSize: activePageSize,
    totalPages,
    totalItems,
    pageSizeOptions,
    pageItems,
    goToPage,
    nextPage,
    prevPage,
    canPrevPage: activePage > 1,
    canNextPage: activePage < totalPages,
    setPageSize,
    pageRange,
    firstItem,
    lastItem,
  };
}
