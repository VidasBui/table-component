import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { usePagination } from './usePagination';

describe('usePagination', () => {


  it('starts on page 1 by default', () => {
    const { result } = renderHook(() => usePagination({ totalItems: 100 }));
    expect(result.current.page).toBe(1);
  });

  it('respects initialPage', () => {
    const { result } = renderHook(() =>
      usePagination({ totalItems: 100, initialPage: 3 }),
    );
    expect(result.current.page).toBe(3);
  });

  it('uses initialPageSize when provided', () => {
    const { result } = renderHook(() =>
      usePagination({ totalItems: 100, initialPageSize: 25 }),
    );
    expect(result.current.pageSize).toBe(25);
  });

  it('defaults pageSize to 10 when no options are given', () => {
    const { result } = renderHook(() => usePagination({ totalItems: 50 }));
    expect(result.current.pageSize).toBe(10);
  });

  it('computes totalPages correctly', () => {
    const { result } = renderHook(() =>
      usePagination({ totalItems: 55, initialPageSize: 10 }),
    );
    expect(result.current.totalPages).toBe(6);
  });

  it('returns totalPages = 1 for zero items', () => {
    const { result } = renderHook(() => usePagination({ totalItems: 0 }));
    expect(result.current.totalPages).toBe(1);
  });



  it('goToPage changes the page', () => {
    const { result } = renderHook(() => usePagination({ totalItems: 100 }));
    act(() => result.current.goToPage(4));
    expect(result.current.page).toBe(4);
  });

  it('goToPage clamps to totalPages', () => {
    const { result } = renderHook(() =>
      usePagination({ totalItems: 30, initialPageSize: 10 }),
    );
    act(() => result.current.goToPage(99));
    expect(result.current.page).toBe(3);
  });

  it('goToPage clamps minimum to 1', () => {
    const { result } = renderHook(() => usePagination({ totalItems: 30 }));
    act(() => result.current.goToPage(-5));
    expect(result.current.page).toBe(1);
  });

  it('nextPage advances to next page', () => {
    const { result } = renderHook(() => usePagination({ totalItems: 30, initialPageSize: 10 }));
    act(() => result.current.nextPage());
    expect(result.current.page).toBe(2);
  });

  it('nextPage is a no-op on the last page', () => {
    const { result } = renderHook(() =>
      usePagination({ totalItems: 20, initialPageSize: 10 }),
    );
    act(() => result.current.goToPage(2));
    act(() => result.current.nextPage());
    expect(result.current.page).toBe(2);
  });

  it('prevPage goes back one page', () => {
    const { result } = renderHook(() =>
      usePagination({ totalItems: 30, initialPageSize: 10, initialPage: 3 }),
    );
    act(() => result.current.prevPage());
    expect(result.current.page).toBe(2);
  });

  it('prevPage is a no-op on the first page', () => {
    const { result } = renderHook(() => usePagination({ totalItems: 30 }));
    act(() => result.current.prevPage());
    expect(result.current.page).toBe(1);
  });

  it('canPrevPage is false on page 1', () => {
    const { result } = renderHook(() => usePagination({ totalItems: 50 }));
    expect(result.current.canPrevPage).toBe(false);
  });

  it('canNextPage is false on the last page', () => {
    const { result } = renderHook(() =>
      usePagination({ totalItems: 10, initialPageSize: 10 }),
    );
    expect(result.current.canNextPage).toBe(false);
  });



  it('setPageSize updates pageSize', () => {
    const { result } = renderHook(() => usePagination({ totalItems: 100 }));
    act(() => result.current.setPageSize(25));
    expect(result.current.pageSize).toBe(25);
  });

  it('pageSizeOptions defaults to [10, 25, 50]', () => {
    const { result } = renderHook(() => usePagination({ totalItems: 100 }));
    expect(result.current.pageSizeOptions).toEqual([10, 25, 50]);
  });

  it('pageSizeOptions reflects custom options', () => {
    const { result } = renderHook(() =>
      usePagination({ totalItems: 100, pageSizeOptions: [5, 15, 30] }),
    );
    expect(result.current.pageSizeOptions).toEqual([5, 15, 30]);
  });



  it('pageItems returns the correct slice for page 1', () => {
    const data = Array.from({ length: 25 }, (_, i) => i + 1);
    const { result } = renderHook(() =>
      usePagination({ totalItems: data.length, initialPageSize: 10 }),
    );
    expect(result.current.pageItems(data)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it('pageItems returns the last (partial) page slice', () => {
    const data = Array.from({ length: 25 }, (_, i) => i + 1);
    const { result } = renderHook(() =>
      usePagination({ totalItems: data.length, initialPageSize: 10, initialPage: 3 }),
    );
    expect(result.current.pageItems(data)).toEqual([21, 22, 23, 24, 25]);
  });



  it('firstItem and lastItem are 0 when totalItems is 0', () => {
    const { result } = renderHook(() => usePagination({ totalItems: 0 }));
    expect(result.current.firstItem).toBe(0);
    expect(result.current.lastItem).toBe(0);
  });

  it('firstItem is 1 on the first page', () => {
    const { result } = renderHook(() =>
      usePagination({ totalItems: 30, initialPageSize: 10 }),
    );
    expect(result.current.firstItem).toBe(1);
    expect(result.current.lastItem).toBe(10);
  });

  it('lastItem is capped at totalItems on the last page', () => {
    const { result } = renderHook(() =>
      usePagination({ totalItems: 25, initialPageSize: 10, initialPage: 3 }),
    );
    expect(result.current.lastItem).toBe(25);
  });



  it('calls onPageChange when goToPage is called in controlled mode', () => {
    const onPageChange = vi.fn();
    const { result } = renderHook(() =>
      usePagination({ totalItems: 100, page: 1, onPageChange }),
    );
    act(() => result.current.goToPage(3));
    expect(onPageChange).toHaveBeenCalledWith(3);
  });

  it('calls onPageSizeChange when setPageSize is called in controlled mode', () => {
    const onPageSizeChange = vi.fn();
    const { result } = renderHook(() =>
      usePagination({ totalItems: 100, pageSize: 10, onPageSizeChange }),
    );
    act(() => result.current.setPageSize(25));
    expect(onPageSizeChange).toHaveBeenCalledWith(25);
  });



  it('pageRange shows all pages when totalPages ≤ 7', () => {
    const { result } = renderHook(() =>
      usePagination({ totalItems: 50, initialPageSize: 10 }),
    );
    expect(result.current.pageRange).toEqual([1, 2, 3, 4, 5]);
  });

  it('pageRange contains null sentinels for ellipsis on large page counts', () => {
    const { result } = renderHook(() =>
      usePagination({ totalItems: 200, initialPageSize: 10, initialPage: 5 }),
    );
    expect(result.current.pageRange).toContain(null);
    expect(result.current.pageRange[0]).toBe(1);
    expect(result.current.pageRange[result.current.pageRange.length - 1]).toBe(20);
  });
});
