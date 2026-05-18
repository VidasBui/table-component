import { useState, useCallback } from 'react';
import type { SortState, SortDirection } from './Table.types';

export function useTableSort(initial?: SortState) {
  const [sort, setSort] = useState<SortState | undefined>(initial);

  const toggle = useCallback(
    (columnKey: string) => {
      setSort((prev) => {
        if (prev?.columnKey !== columnKey) {
          return { columnKey, direction: 'asc' as SortDirection };
        }
        if (prev.direction === 'asc') {
          return { columnKey, direction: 'desc' as SortDirection };
        }
        return undefined;
      });
    },
    [],
  );

  return { sort, toggle };
}
