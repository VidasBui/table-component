# Provided Functions

## Components

---

### `<Table>`

Renders a data table with optional sorting, loading skeletons, row interaction, and slot-based component overrides.

**Import**

```ts
import { Table } from 'your-library';
```

**Props** (`TableProps<TRow>`)

| Prop               | Type                                                  | Default                | Description                                                                                 |
| ------------------ | ----------------------------------------------------- | ---------------------- | ------------------------------------------------------------------------------------------- |
| `columns`          | `ColumnDef<TRow>[]`                                   | —                      | Column definitions. Build with `createColumns` for full type inference.                     |
| `data`             | `TRow[]`                                              | —                      | Array of data rows to render.                                                               |
| `getRowKey`        | `(row, index) => string \| number`                    | row index              | Returns a stable React key for each row.                                                    |
| `sortState`        | `SortState \| undefined`                              | —                      | Controlled sort state. Pair with `onSortChange`.                                            |
| `onSortChange`     | `(sort: SortState) => void`                           | —                      | Called when a sortable column header is activated.                                          |
| `isLoading`        | `boolean`                                             | `false`                | Replaces data rows with animated skeleton placeholders.                                     |
| `loadingRowCount`  | `number`                                              | `5`                    | Number of skeleton rows shown while loading.                                                |
| `loadingMessage`   | `string`                                              | `'Loading data…'`      | Screen-reader text while loading.                                                           |
| `emptyMessage`     | `ReactNode`                                           | `'No data available.'` | Content shown when data is empty and not loading.                                           |
| `onRowClick`       | `(row, index) => void`                                | —                      | Click handler for data rows. Adds pointer cursor, hover highlight, and keyboard activation. |
| `rowClassName`     | `(row, index) => string \| undefined`                 | —                      | Returns an additional CSS class for each row.                                               |
| `getRowProps`      | `(row, index) => HTMLAttributes<HTMLTableRowElement>` | —                      | Returns additional HTML attributes for each data `<tr>`.                                    |
| `caption`          | `ReactNode`                                           | —                      | Visible `<caption>` element above the table; acts as accessible name.                       |
| `stickyHeader`     | `boolean`                                             | `false`                | Sticks the header row to the top of the scroll container.                                   |
| `wrapperClassName` | `string`                                              | —                      | CSS class on the outer wrapper `<div>`.                                                     |
| `className`        | `string`                                              | —                      | CSS class on the `<table>` element.                                                         |
| `style`            | `CSSProperties`                                       | —                      | Inline styles on the `<table>` element.                                                     |
| `ariaLabel`        | `string`                                              | —                      | `aria-label` for the table. Ignored when `caption` is provided.                             |
| `components`       | `Partial<TableComponents<TRow>>`                      | —                      | Swap structural sub-components (`Wrapper`, `HeaderRow`, `BodyRow`).                         |

---

### `<Pagination>`

Renders pagination controls driven by the result of `usePagination`.

**Import**

```ts
import { Pagination } from 'your-library';
```

**Props** (`PaginationProps`)

| Prop                   | Type                  | Default | Description                                                |
| ---------------------- | --------------------- | ------- | ---------------------------------------------------------- |
| `pagination`           | `UsePaginationResult` | —       | The result object returned by `usePagination`.             |
| `showPageSizeSelector` | `boolean`             | `false` | Renders a `<select>` for changing rows per page.           |
| `showItemCount`        | `boolean`             | `true`  | Renders an "X–Y of Z items" count.                         |
| `children`             | `ReactNode`           | —       | Slot rendered between the item count and the page buttons. |
| `labels`               | `PaginationLabels`    | —       | Override any user-visible label or accessible text.        |
| `className`            | `string`              | —       | CSS class applied to the outer `<nav>` element.            |

**`PaginationLabels`**

| Key               | Default                   |
| ----------------- | ------------------------- |
| `previous`        | `'‹ Prev'`                |
| `next`            | `'Next ›'`                |
| `rowsPerPage`     | `'Rows per page:'`        |
| `navigationLabel` | `'Pagination navigation'` |
| `ellipsisLabel`   | `'More pages'`            |

---

## Hooks

---

### `usePagination(options)`

Manages page and page-size state, and slices data to the current page. Supports controlled and uncontrolled modes independently for both `page` and `pageSize`.

**Import**

```ts
import { usePagination } from 'your-library';
```

**Options** (`UsePaginationOptions`)

| Option             | Type                     | Default                               | Description                                                  |
| ------------------ | ------------------------ | ------------------------------------- | ------------------------------------------------------------ |
| `totalItems`       | `number`                 | —                                     | Total number of items across all pages.                      |
| `pageSizeOptions`  | `number[]`               | `[10, 25, 50]`                        | Page-size choices rendered in the size selector.             |
| `initialPage`      | `number`                 | `1`                                   | Starting page in uncontrolled mode.                          |
| `initialPageSize`  | `number`                 | first `pageSizeOptions` entry or `10` | Starting page size in uncontrolled mode.                     |
| `page`             | `number`                 | —                                     | Controlled current page (1-based). Pair with `onPageChange`. |
| `onPageChange`     | `(page: number) => void` | —                                     | Called when the active page should change.                   |
| `pageSize`         | `number`                 | —                                     | Controlled page size. Pair with `onPageSizeChange`.          |
| `onPageSizeChange` | `(size: number) => void` | —                                     | Called when the page size should change.                     |

**Returns** (`UsePaginationResult`)

| Property          | Type                     | Description                                                      |
| ----------------- | ------------------------ | ---------------------------------------------------------------- |
| `page`            | `number`                 | Current page (1-based, clamped to `[1, totalPages]`).            |
| `pageSize`        | `number`                 | Current items per page.                                          |
| `totalPages`      | `number`                 | Total number of pages (always at least `1`).                     |
| `totalItems`      | `number`                 | Total items count (passed through).                              |
| `pageSizeOptions` | `number[]`               | Available page-size choices.                                     |
| `pageItems`       | `<T>(data: T[]) => T[]`  | Slices a data array to the current page.                         |
| `goToPage`        | `(page: number) => void` | Navigate to a specific page (clamped).                           |
| `canNextPage`     | `boolean`                | Whether a next page exists.                                      |
| `setPageSize`     | `(size: number) => void` | Change the page size (resets to page 1 in uncontrolled mode).    |
| `pageRange`       | `(number \| null)[]`     | Compact page-button sequence; `null` represents an ellipsis gap. |
| `firstItem`       | `number`                 | 1-based index of the first item on the current page.             |
| `lastItem`        | `number`                 | 1-based index of the last item on the current page.              |

**Example**

```tsx
const pagination = usePagination({ totalItems: employees.length });

<Table data={pagination.pageItems(employees)} columns={columns} />
<Pagination pagination={pagination} showPageSizeSelector />
```

---

### `useSorting(options?)`

Manages sort state and applies sorting to data arrays. Supports controlled and uncontrolled modes, custom per-column comparators, and plugs directly into `<Table>` props.

**Import**

```ts
import { useSorting } from 'your-library';
```

**Options** (`UseSortingOptions<TRow>`)

| Option         | Type                                     | Description                                                                                  |
| -------------- | ---------------------------------------- | -------------------------------------------------------------------------------------------- |
| `initialSort`  | `SortState`                              | Initial sort state in uncontrolled mode.                                                     |
| `sortState`    | `SortState \| undefined`                 | Controlled sort state. Pair with `onSortChange`.                                             |
| `onSortChange` | `(sort: SortState \| undefined) => void` | Called when sort state changes (controlled mode). Receives `undefined` when sort is cleared. |
| `comparators`  | `ColumnComparators<TRow>`                | Per-column comparator overrides keyed by `ColumnDef.key`.                                    |

**Returns** (`UseSortingResult<TRow>`)

| Property       | Type                        | Description                                                                                                     |
| -------------- | --------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `sortState`    | `SortState \| undefined`    | Active sort state, or `undefined` when unsorted.                                                                |
| `onSortChange` | `(next: SortState) => void` | Sort-change handler — pass directly to `<Table onSortChange={...}>`. Cycling: unsorted → asc → desc → unsorted. |
| `sortedData`   | `(data: TRow[]) => TRow[]`  | Returns a sorted copy of the data array. Returns same reference when unsorted.                                  |
| `clearSort`    | `() => void`                | Clears the active sort back to `undefined`.                                                                     |
| `isSorted`     | `boolean`                   | `true` when a sort column is currently active.                                                                  |

**Example**

```tsx
const sorting = useSorting<Employee>({
  comparators: {
    salary: (a, b, dir) => (a.salary - b.salary) * (dir === 'asc' ? 1 : -1),
  },
});

<Table
  data={sorting.sortedData(employees)}
  columns={columns}
  sortState={sorting.sortState}
  onSortChange={sorting.onSortChange}
/>;
```

---

### `useTableContext()`

Reads the nearest `<Table>`'s runtime state from any descendant component, without prop drilling. Primary extension point for building satellite/plugin components.

**Import**

```ts
import { useTableContext } from 'your-library';
```

**Returns** (`TableContextValue`)

| Property      | Type                     | Description                                        |
| ------------- | ------------------------ | -------------------------------------------------- |
| `sortState`   | `SortState \| undefined` | Active sort state, or `undefined` when unsorted.   |
| `isLoading`   | `boolean`                | Whether the table is currently in a loading state. |
| `columnCount` | `number`                 | Number of columns currently defined.               |

> Throws an `Error` when called outside a `<Table>` render subtree.

**Example**

```tsx
function StatusBar() {
  const { sortState, isLoading } = useTableContext();
  return (
    <div>
      {isLoading ? 'Loading…' : sortState ? `Sorted by ${sortState.columnKey}` : 'Unsorted'}
    </div>
  );
}

<Table columns={columns} data={data}>
  <StatusBar />
</Table>;
```

---

### `useTableSort()`

Lower-level hook for managing sort state internally within a table component. Prefer `useSorting` for most use cases.

**Import**

```ts
import { useTableSort } from 'your-library';
```

---

## Utilities

---

### `createColumns<TRow>(columns)`

A typed column-definition factory. Preserves the `TRow` generic so TypeScript infers the full row type without manual annotation. Zero runtime cost — compiles to an identity function.

**Import**

```ts
import { createColumns } from 'your-library';
```

**Signature**

```ts
function createColumns<TRow>(columns: ColumnDef<TRow>[]): ColumnDef<TRow>[];
```

**Example**

```ts
const columns = createColumns<Employee>([
  { key: 'name', header: 'Name', sortable: true },
  { key: 'salary', header: 'Salary', align: 'right', sortable: true },
]);
```

---

### `sortData<TRow>(data, sort, comparators?)`

Standalone sort utility. Returns a sorted copy of `data` based on `sort` state. When `sort` is `undefined`, returns the original array unchanged (no copy, no allocation). Useful outside `useSorting` — e.g. memoised selectors or server response processing.

**Import**

```ts
import { sortData } from 'your-library';
```

**Signature**

```ts
function sortData<TRow>(
  data: TRow[],
  sort: SortState | undefined,
  comparators?: ColumnComparators<TRow>,
): TRow[];
```

**Example**

```ts
const sorted = sortData(employees, { columnKey: 'salary', direction: 'desc' });

// With a custom comparator
const sorted = sortData(employees, sort, {
  salary: (a, b, dir) => {
    const cmp = a.salary - b.salary;
    return dir === 'asc' ? cmp : -cmp;
  },
});
```

---

## Types

The following types are exported for TypeScript consumers.

### Column & Sort Types

| Type                      | Description                                                                                  |
| ------------------------- | -------------------------------------------------------------------------------------------- |
| `ColumnDef<TRow>`         | Definition for a single table column.                                                        |
| `SortState`               | Active sort state: `{ columnKey: string; direction: SortDirection }`.                        |
| `SortDirection`           | `'asc' \| 'desc'`                                                                            |
| `HeaderCellContext<TRow>` | Passed to `ColumnDef.renderHeader`. Contains `column`, `sortState`, `isSorted`, `direction`. |
| `SortComparator<TRow>`    | `(a: TRow, b: TRow, direction: SortDirection) => number`                                     |
| `ColumnComparators<TRow>` | `Partial<Record<string, SortComparator<TRow>>>` — per-column comparator map.                 |

### Component Customization Types

| Type                    | Description                                                                                          |
| ----------------------- | ---------------------------------------------------------------------------------------------------- |
| `TableComponents<TRow>` | Map of replaceable sub-components: `Wrapper`, `HeaderRow`, `BodyRow`.                                |
| `WrapperProps`          | Props received by a custom `Wrapper` component.                                                      |
| `HeaderRowProps`        | Props received by a custom `HeaderRow` component.                                                    |
| `BodyRowProps<TRow>`    | Props received by a custom `BodyRow` component. Contains `row`, `rowIndex`, `children`, `htmlProps`. |

### Hook & Component Prop Types

| Type                      | Description                              |
| ------------------------- | ---------------------------------------- |
| `TableProps<TRow>`        | Full props interface for `<Table>`.      |
| `TableContextValue`       | Value returned by `useTableContext`.     |
| `PaginationProps`         | Full props interface for `<Pagination>`. |
| `PaginationLabels`        | Label overrides for `<Pagination>`.      |
| `UsePaginationOptions`    | Options for `usePagination`.             |
| `UsePaginationResult`     | Return value of `usePagination`.         |
| `UseSortingOptions<TRow>` | Options for `useSorting`.                |
| `UseSortingResult<TRow>`  | Return value of `useSorting`.            |

---

## Color Utilities

---

### `variantStyle(variant)`

Returns a `{ background, color }` style object for the given `ColorVariant`. Pass the result to `getCellProps`, `getRowProps`, or any inline `style` prop.

**Import**

```ts
import { variantStyle } from 'your-library';
```

**Signature**

```ts
function variantStyle(variant: ColorVariant): Pick<CSSProperties, 'background' | 'color'>;
```

**Example**

```tsx
<Table columns={columns} data={data} getRowProps={(row) => ({ style: variantStyle(row.tier) })} />
```

---

### `VARIANT_TOKENS`

Constant map of the built-in hex color values for all three variants. Use when you need the raw values directly (e.g. to build a legend or custom styling logic).

**Import**

```ts
import { VARIANT_TOKENS } from 'your-library';
```

**Shape**

```ts
const VARIANT_TOKENS: Record<ColorVariant, { background: string; color: string }> = {
  primary: { background: '#cfe2ff', color: '#084298' },
  secondary: { background: '#e2d9f3', color: '#432874' },
  tertiary: { background: '#d1ecf1', color: '#0c5460' },
};
```

---

### `ColorVariant` (type)

```ts
type ColorVariant = 'primary' | 'secondary' | 'tertiary';
```

**Import**

```ts
import type { ColorVariant } from 'your-library';
```
