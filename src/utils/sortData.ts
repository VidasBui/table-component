import type { SortDirection, SortState } from '../components/Table/Table.types';

export type SortComparator<TRow> = (a: TRow, b: TRow, direction: SortDirection) => number;

export type ColumnComparators<TRow> = Partial<Record<string, SortComparator<TRow>>>;

function defaultComparator<TRow>(
  a: TRow,
  b: TRow,
  direction: SortDirection,
  columnKey: string,
): number {
  const aVal = (a as Record<string, unknown>)[columnKey];
  const bVal = (b as Record<string, unknown>)[columnKey];
  const cmp = String(aVal ?? '').localeCompare(
    String(bVal ?? ''),
    undefined,
    { numeric: true, sensitivity: 'base' },
  );
  return direction === 'asc' ? cmp : -cmp;
}

export function sortData<TRow>(
  data: TRow[],
  sort: SortState | undefined,
  comparators?: ColumnComparators<TRow>,
): TRow[] {
  if (!sort) return data;

  const { columnKey, direction } = sort;
  const customCmp = comparators?.[columnKey];

  return [...data].sort((a, b) =>
    customCmp
      ? customCmp(a, b, direction)
      : defaultComparator(a, b, direction, columnKey),
  );
}
