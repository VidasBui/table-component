import { useState, useCallback } from 'react';
import type { SortState } from '../components/Table/Table.types';
import { sortData } from '../utils/sortData';
import type { ColumnComparators } from '../utils/sortData';

export interface UseSortingOptions<TRow = Record<string, unknown>> {

  initialSort?: SortState;

  sortState?: SortState;

  onSortChange?: (sort: SortState | undefined) => void;

  comparators?: ColumnComparators<TRow>;
}

export interface UseSortingResult<TRow = Record<string, unknown>> {

  sortState: SortState | undefined;

  onSortChange: (next: SortState) => void;

  sortedData: (data: TRow[]) => TRow[];

  clearSort: () => void;

  isSorted: boolean;
}

export function useSorting<TRow = Record<string, unknown>>(
  options: UseSortingOptions<TRow> = {},
): UseSortingResult<TRow> {
  const {
    initialSort,
    sortState: controlledSort,
    onSortChange: externalOnSortChange,
    comparators,
  } = options;

  const isControlled = controlledSort !== undefined || externalOnSortChange !== undefined;

  const [internalSort, setInternalSort] = useState<SortState | undefined>(initialSort);

  const activeSort = isControlled ? controlledSort : internalSort;

  const onSortChange = useCallback(
    (next: SortState) => {
      const isSameColumn = activeSort?.columnKey === next.columnKey;
      const wasDesc = activeSort?.direction === 'desc';

      const resolved: SortState | undefined = isSameColumn && wasDesc ? undefined : next;

      if (isControlled) {
        externalOnSortChange?.(resolved);
      } else {
        setInternalSort(resolved);
      }
    },
    [activeSort, isControlled, externalOnSortChange],
  );

  const clearSort = useCallback(() => {
    if (isControlled) {
      externalOnSortChange?.(undefined);
    } else {
      setInternalSort(undefined);
    }
  }, [isControlled, externalOnSortChange]);

  const sortedData = useCallback(
    (data: TRow[]) => sortData(data, activeSort, comparators),

    [activeSort, comparators],
  );

  return {
    sortState: activeSort,
    onSortChange,
    sortedData,
    clearSort,
    isSorted: activeSort !== undefined,
  };
}
