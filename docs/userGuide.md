# react-table-lib — User Guide

> A practical, task-oriented guide to integrating `react-table-lib` into your React application.

---

## Table of Contents

1. [Introduction](#introduction)
2. [Installation](#installation)
3. [Quick Start](#quick-start)
4. [Core Concepts](#core-concepts)
5. [Defining Columns](#defining-columns)
6. [Rendering a Basic Table](#rendering-a-basic-table)
7. [Sorting](#sorting)
   - [Uncontrolled Sorting](#uncontrolled-sorting)
   - [Controlled Sorting (URL / Server-Side)](#controlled-sorting-url--server-side)
   - [Custom Comparators](#custom-comparators)
8. [Pagination](#pagination)
   - [Uncontrolled Pagination](#uncontrolled-pagination)
   - [Controlled Pagination (URL / Server-Side)](#controlled-pagination-url--server-side)
9. [Sorting and Pagination Together](#sorting-and-pagination-together)
10. [Loading and Empty States](#loading-and-empty-states)
11. [Row Interactions](#row-interactions)
12. [Custom Cell and Header Rendering](#custom-cell-and-header-rendering)
13. [Component Overrides](#component-overrides)
14. [Reading Table State from Descendants](#reading-table-state-from-descendants)
15. [Theming and Dark Mode](#theming-and-dark-mode)
16. [Color Variants](#color-variants)
17. [Accessibility](#accessibility)
18. [Troubleshooting](#troubleshooting)

---

## Introduction

`react-table-lib` is a fully-typed React table library with built-in sorting, pagination, and dark-mode support. It is designed for applications that display structured business data — dashboards, admin panels, CRMs, and data-exploration tools.

**Key capabilities:**

- Click-to-sort column headers with a three-state cycle (ascending → descending → cleared)
- Controlled and uncontrolled modes for both sort and pagination state
- Animated skeleton-row loading placeholders
- Configurable empty-state rendering
- Row click handlers with full keyboard accessibility (Enter / Space)
- Sticky header support
- Dark-mode theming via CSS custom properties
- Component-override API for `Wrapper`, `HeaderRow`, and `BodyRow`
- Full TypeScript inference — mismatches between column definitions and row shapes are caught at build time

**What it does not do:** virtual/windowed rendering, in-cell editing, or data fetching.

---

## Installation

```bash
# npm
npm install react-table-lib

# pnpm
pnpm add react-table-lib

# yarn
yarn add react-table-lib
```

**Peer dependencies:** React 18 and ReactDOM 18 must be installed in your project.

### Import styles

Add the following import **once** at your application entry point (e.g. `main.tsx` or `index.ts`). Omitting it produces an unstyled table.

```ts
import 'react-table-lib/style';
```

---

## Quick Start

A complete, working table with uncontrolled sorting in under 30 lines:

```tsx
import 'react-table-lib/style';
import { Table, createColumns, useSorting } from 'react-table-lib';

interface Product {
  id: number;
  name: string;
  price: number;
}

const columns = createColumns<Product>([
  { key: 'id', header: 'ID', sortable: true, width: '60px' },
  { key: 'name', header: 'Name', sortable: true },
  {
    key: 'price',
    header: 'Price',
    sortable: true,
    align: 'right',
    render: (row) => `$${row.price.toFixed(2)}`,
  },
]);

const PRODUCTS: Product[] = [
  { id: 1, name: 'Widget A', price: 9.99 },
  { id: 2, name: 'Widget B', price: 4.49 },
  { id: 3, name: 'Widget C', price: 14.99 },
];

export function ProductTable() {
  const sorting = useSorting<Product>();

  return (
    <Table
      columns={columns}
      data={sorting.sortedData(PRODUCTS)}
      getRowKey={(row) => row.id}
      sortState={sorting.sortState}
      onSortChange={sorting.onSortChange}
      caption="Product list"
    />
  );
}
```

---

## Core Concepts

### Data flow

The library separates **state** (hooks) from **rendering** (components). The recommended data flow is:

```
Your data source (fetch / useState)
        │
        ▼
useSorting.sortedData(rows)       ← sorts the full dataset in memory
        │
        ▼
usePagination.pageItems(sorted)   ← slices to the current page
        │
        ▼
<Table data={pageSlice} … />      ← renders the visible rows
        │
        ▼
<Pagination pagination={…} />     ← renders navigation controls
```

### Controlled vs. uncontrolled modes

Both `useSorting` and `usePagination` support two modes:

| Mode             | When to use                                                | How                                                            |
| ---------------- | ---------------------------------------------------------- | -------------------------------------------------------------- |
| **Uncontrolled** | State lives inside the hook; no external `useState` needed | Pass no `sortState` / `page` option                            |
| **Controlled**   | State lives outside (URL params, Redux, etc.)              | Pass `sortState` + `onSortChange` (or `page` + `onPageChange`) |

---

## Defining Columns

Use `createColumns<TRow>()` to define columns with full TypeScript inference. It is a zero-runtime-cost identity function whose only purpose is to bind the generic `TRow` type to all column callbacks.

```tsx
import { createColumns } from 'react-table-lib';

interface Employee {
  id: number;
  name: string;
  department: string;
  salary: number;
  active: boolean;
}

const columns = createColumns<Employee>([
  // Simple column — renders String(row.id)
  { key: 'id', header: '#', sortable: true, width: '60px' },

  // Sortable column
  { key: 'name', header: 'Name', sortable: true },

  // Custom cell renderer
  {
    key: 'salary',
    header: 'Salary',
    sortable: true,
    align: 'right',
    render: (row) =>
      new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(row.salary),
  },

  // Computed / JSX cell (does not need to map to a data key)
  {
    key: 'active',
    header: 'Status',
    render: (row) => (
      <span style={{ color: row.active ? 'green' : 'red' }}>
        {row.active ? 'Active' : 'Inactive'}
      </span>
    ),
  },

  // Column-level styling
  {
    key: 'department',
    header: 'Department',
    cellStyle: { fontStyle: 'italic' },
    cellClassName: 'col-dept',
    headerClassName: 'col-dept col-dept--hdr',
  },
]);
```

### `ColumnDef<TRow>` reference

| Field             | Type                                                     | Default            | Description                                                                              |
| ----------------- | -------------------------------------------------------- | ------------------ | ---------------------------------------------------------------------------------------- |
| `key`             | `string`                                                 | **required**       | Unique column identifier. Should match a `TRow` property key for sortable columns.       |
| `header`          | `ReactNode`                                              | **required**       | Content rendered in `<th>`.                                                              |
| `renderHeader`    | `(ctx: HeaderCellContext<TRow>) => ReactNode`            | —                  | Custom header renderer — overrides `header`. Receives sort context.                      |
| `render`          | `(row: TRow, index: number) => ReactNode`                | `String(row[key])` | Custom cell renderer.                                                                    |
| `getCellProps`    | `(row, index) => TdHTMLAttributes<HTMLTableCellElement>` | —                  | Extra HTML attributes on `<td>`. `className` is concatenated; `style` is shallow-merged. |
| `sortable`        | `boolean`                                                | `false`            | Enables click-to-sort.                                                                   |
| `align`           | `'left' \| 'center' \| 'right'`                          | `'left'`           | Text alignment for header and body cells.                                                |
| `width`           | `string`                                                 | —                  | Fixed column width (any valid CSS width, e.g. `'120px'`).                                |
| `cellClassName`   | `string`                                                 | —                  | CSS class on body `<td>` cells.                                                          |
| `headerClassName` | `string`                                                 | —                  | CSS class on `<th>`. Falls back to `cellClassName` when omitted.                         |
| `cellStyle`       | `CSSProperties`                                          | —                  | Inline styles merged onto both `<th>` and `<td>`.                                        |

---

## Rendering a Basic Table

`columns` and `data` are the only required props. Always provide `getRowKey` to give React stable keys.

```tsx
import { Table } from 'react-table-lib';

function BasicTable() {
  return (
    <Table
      columns={columns} // ColumnDef<Employee>[]
      data={EMPLOYEES} // Employee[]
      getRowKey={(row) => row.id}
      caption="Employee list"
    />
  );
}
```

### `Table` props reference

| Prop               | Type                                                  | Default                | Description                                                             |
| ------------------ | ----------------------------------------------------- | ---------------------- | ----------------------------------------------------------------------- |
| `columns`          | `ColumnDef<TRow>[]`                                   | **required**           | Column definitions.                                                     |
| `data`             | `TRow[]`                                              | **required**           | Rows to render.                                                         |
| `getRowKey`        | `(row, index) => string \| number`                    | row index              | Stable React key per row. Strongly recommended.                         |
| `sortState`        | `SortState \| undefined`                              | —                      | Controlled sort state. Pair with `onSortChange`.                        |
| `onSortChange`     | `(sort: SortState) => void`                           | —                      | Called when a sortable column header is activated.                      |
| `isLoading`        | `boolean`                                             | `false`                | Shows animated skeleton rows instead of data.                           |
| `loadingRowCount`  | `number`                                              | `5`                    | Number of skeleton rows while loading.                                  |
| `loadingMessage`   | `string`                                              | `'Loading data…'`      | Screen-reader announcement while loading.                               |
| `emptyMessage`     | `ReactNode`                                           | `'No data available.'` | Shown when `data` is empty and not loading.                             |
| `onRowClick`       | `(row, index) => void`                                | —                      | Row click handler; enables pointer cursor and keyboard activation.      |
| `rowClassName`     | `(row, index) => string \| undefined`                 | —                      | Additional CSS class per row.                                           |
| `getRowProps`      | `(row, index) => HTMLAttributes<HTMLTableRowElement>` | —                      | Extra HTML attributes merged onto each `<tr>`.                          |
| `caption`          | `ReactNode`                                           | —                      | Visible `<caption>` element; becomes the accessible table name.         |
| `stickyHeader`     | `boolean`                                             | `false`                | Sticks the header row while scrolling.                                  |
| `wrapperClassName` | `string`                                              | —                      | CSS class on the outer scroll wrapper `<div>`.                          |
| `className`        | `string`                                              | —                      | CSS class on the `<table>` element.                                     |
| `style`            | `CSSProperties`                                       | —                      | Inline styles on the `<table>` element.                                 |
| `ariaLabel`        | `string`                                              | —                      | `aria-label` on the table (ignored when `caption` is set).              |
| `components`       | `Partial<TableComponents<TRow>>`                      | —                      | Override structural sub-components (`Wrapper`, `HeaderRow`, `BodyRow`). |

---

## Sorting

### Uncontrolled Sorting

Sort state is managed inside `useSorting`. No external `useState` is required. Best for client-side-only tables.

```tsx
import { useSorting, Table, createColumns } from 'react-table-lib';

function UncontrolledSortTable() {
  const sorting = useSorting<Employee>();

  return (
    <Table
      columns={columns}
      data={sorting.sortedData(EMPLOYEES)} // pass the sorted array
      getRowKey={(row) => row.id}
      sortState={sorting.sortState} // drives sort icons in headers
      onSortChange={sorting.onSortChange} // called on header click
    />
  );
  // Clicking a sortable header cycles: unsorted → asc → desc → unsorted
}
```

### Controlled Sorting (URL / Server-Side)

Pass `sortState` and `onSortChange` to own the state externally — useful when syncing to URL parameters or a global store.

```tsx
import { useState } from 'react';
import { useSorting, Table } from 'react-table-lib';
import type { SortState } from 'react-table-lib';

function ControlledSortTable() {
  const [sortState, setSortState] = useState<SortState | undefined>(undefined);

  const sorting = useSorting<Employee>({
    sortState,
    onSortChange: setSortState,
  });

  return (
    <>
      {sortState && (
        <button onClick={sorting.clearSort}>
          Clear sort: {sortState.columnKey} ({sortState.direction})
        </button>
      )}
      <Table
        columns={columns}
        data={sorting.sortedData(EMPLOYEES)}
        getRowKey={(row) => row.id}
        sortState={sorting.sortState}
        onSortChange={sorting.onSortChange}
      />
    </>
  );
}
```

### Custom Comparators

Override the default locale string comparator for specific columns. Define comparators outside the component to avoid re-creating them on every render.

```tsx
import type { SortComparator } from 'react-table-lib';

// Numeric comparator — null/undefined values always sink to the bottom
const salaryComparator: SortComparator<Employee> = (a, b, dir) => {
  if (a.salary == null) return 1;
  if (b.salary == null) return -1;
  const cmp = a.salary - b.salary;
  return dir === 'asc' ? cmp : -cmp;
};

function TableWithCustomSort() {
  const sorting = useSorting<Employee>({
    comparators: {
      salary: salaryComparator, // key must match ColumnDef.key exactly
    },
  });

  return (
    <Table
      columns={columns}
      data={sorting.sortedData(EMPLOYEES)}
      getRowKey={(row) => row.id}
      sortState={sorting.sortState}
      onSortChange={sorting.onSortChange}
    />
  );
}
```

### `useSorting` reference

**Options (`UseSortingOptions<TRow>`):**

| Option         | Type                                     | Description                                                                                |
| -------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------ |
| `initialSort`  | `SortState`                              | Initial sort in uncontrolled mode. Ignored when `sortState` is provided.                   |
| `sortState`    | `SortState \| undefined`                 | Controlled sort state.                                                                     |
| `onSortChange` | `(sort: SortState \| undefined) => void` | Called on every sort change in controlled mode. Receives `undefined` when sort is cleared. |
| `comparators`  | `ColumnComparators<TRow>`                | Per-column comparator overrides.                                                           |

**Return value (`UseSortingResult<TRow>`):**

| Field          | Type                        | Description                                                          |
| -------------- | --------------------------- | -------------------------------------------------------------------- |
| `sortState`    | `SortState \| undefined`    | Active sort state.                                                   |
| `onSortChange` | `(next: SortState) => void` | Pass to `<Table onSortChange={…}>`.                                  |
| `sortedData`   | `(data: TRow[]) => TRow[]`  | Returns a sorted copy; returns the original reference when unsorted. |
| `clearSort`    | `() => void`                | Resets sort to `undefined`.                                          |
| `isSorted`     | `boolean`                   | `true` when a sort column is active.                                 |

---

## Pagination

### Uncontrolled Pagination

State is managed inside `usePagination`. Pass the result directly to `<Pagination>`.

```tsx
import { usePagination, Pagination, Table } from 'react-table-lib';

function PaginatedTable() {
  const pagination = usePagination({
    totalItems: EMPLOYEES.length,
    pageSizeOptions: [5, 10, 25],
    initialPageSize: 5,
  });

  return (
    <>
      <Table
        columns={columns}
        data={pagination.pageItems(EMPLOYEES)} // only the current page's rows
        getRowKey={(row) => row.id}
      />
      <Pagination
        pagination={pagination}
        showPageSizeSelector // renders the rows-per-page <select>
        showItemCount // renders "1–5 of 15 items"
        labels={{ rowsPerPage: 'Per page:' }}
      />
    </>
  );
}
```

### Controlled Pagination (URL / Server-Side)

Own `page` and `pageSize` externally. In controlled mode you are responsible for resetting the page to 1 when the page size changes.

```tsx
import { useState } from 'react';
import { usePagination, Pagination, Table } from 'react-table-lib';

function ControlledPaginationTable() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const pagination = usePagination({
    totalItems: EMPLOYEES.length,
    pageSizeOptions: [5, 10, 25],
    page,
    onPageChange: setPage,
    pageSize,
    onPageSizeChange: (size) => {
      setPageSize(size);
      setPage(1); // reset page — your responsibility in controlled mode
    },
  });

  return (
    <>
      <Table columns={columns} data={pagination.pageItems(EMPLOYEES)} getRowKey={(row) => row.id} />
      <Pagination pagination={pagination} showPageSizeSelector />
    </>
  );
}
```

### `usePagination` reference

**Options (`UsePaginationOptions`):**

| Option             | Type                     | Default              | Description                                                  |
| ------------------ | ------------------------ | -------------------- | ------------------------------------------------------------ |
| `totalItems`       | `number`                 | **required**         | Total number of items across all pages.                      |
| `pageSizeOptions`  | `number[]`               | `[10, 25, 50]`       | Page-size choices for the selector.                          |
| `initialPage`      | `number`                 | `1`                  | Starting page in uncontrolled mode.                          |
| `initialPageSize`  | `number`                 | `pageSizeOptions[0]` | Starting page size in uncontrolled mode.                     |
| `page`             | `number`                 | —                    | Controlled current page (1-based). Pair with `onPageChange`. |
| `onPageChange`     | `(page: number) => void` | —                    | Called when the page should change.                          |
| `pageSize`         | `number`                 | —                    | Controlled page size. Pair with `onPageSizeChange`.          |
| `onPageSizeChange` | `(size: number) => void` | —                    | Called when the page size should change.                     |

**Return value (`UsePaginationResult`):**

| Field             | Type                     | Description                                     |
| ----------------- | ------------------------ | ----------------------------------------------- |
| `page`            | `number`                 | Current page (1-based, clamped to valid range). |
| `pageSize`        | `number`                 | Current items per page.                         |
| `totalPages`      | `number`                 | Total pages; always at least 1.                 |
| `totalItems`      | `number`                 | Passed through from options.                    |
| `pageSizeOptions` | `number[]`               | Passed through from options.                    |
| `pageItems`       | `<T>(data: T[]) => T[]`  | Slices a data array to the current page.        |
| `goToPage`        | `(page: number) => void` | Navigate to a specific page (clamped).          |
| `nextPage`        | `() => void`             | Go to next page. No-op on the last page.        |
| `prevPage`        | `() => void`             | Go to previous page. No-op on the first page.   |
| `setPageSize`     | `(size: number) => void` | Change page size and reset to page 1.           |

### `<Pagination>` props reference

| Prop                   | Type                  | Default      | Description                                                  |
| ---------------------- | --------------------- | ------------ | ------------------------------------------------------------ |
| `pagination`           | `UsePaginationResult` | **required** | State and actions from `usePagination`.                      |
| `showPageSizeSelector` | `boolean`             | `false`      | Renders a rows-per-page `<select>`.                          |
| `showItemCount`        | `boolean`             | `true`       | Renders an "X–Y of Z items" summary.                         |
| `children`             | `ReactNode`           | —            | Extra controls rendered between item count and page buttons. |
| `labels`               | `PaginationLabels`    | (see below)  | Overrides for all user-visible strings.                      |
| `className`            | `string`              | —            | CSS class on the `<nav>` element.                            |
| `style`                | `CSSProperties`       | —            | Inline styles on the `<nav>` element.                        |

**`PaginationLabels` defaults:**

| Key               | Default                   |
| ----------------- | ------------------------- |
| `previous`        | `'‹ Prev'`                |
| `next`            | `'Next ›'`                |
| `rowsPerPage`     | `'Rows per page:'`        |
| `navigationLabel` | `'Pagination navigation'` |
| `ellipsisLabel`   | `'More pages'`            |

---

## Sorting and Pagination Together

Always **sort first, then paginate**. Paginating first causes each page to sort independently instead of sorting the full dataset before slicing.

```tsx
import { useSorting, usePagination, Pagination, Table } from 'react-table-lib';

function SortedPaginatedTable() {
  const sorting = useSorting<Employee>();

  const pagination = usePagination({
    totalItems: EMPLOYEES.length, // always the full dataset length
    initialPageSize: 5,
  });

  const sortedAll = sorting.sortedData(EMPLOYEES); // step 1: sort
  const pageData = pagination.pageItems(sortedAll); // step 2: slice

  return (
    <>
      <Table
        columns={columns}
        data={pageData}
        getRowKey={(row) => row.id}
        sortState={sorting.sortState}
        onSortChange={(next) => {
          sorting.onSortChange(next);
          pagination.goToPage(1); // reset to page 1 on sort change
        }}
      />
      <Pagination pagination={pagination} showPageSizeSelector />
    </>
  );
}
```

---

## Loading and Empty States

### Loading skeleton

Set `isLoading={true}` to show animated placeholder rows while data is being fetched. The column structure remains visible during loading.

```tsx
import { useState, useEffect } from 'react';
import { Table } from 'react-table-lib';

function LoadingTable() {
  const [data, setData] = useState<Employee[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchEmployees().then((rows) => {
      setData(rows);
      setIsLoading(false);
    });
  }, []);

  return (
    <Table
      columns={columns}
      data={data}
      getRowKey={(row) => row.id}
      isLoading={isLoading}
      loadingRowCount={5}
      loadingMessage="Loading employees…" // announced to screen readers via aria-live
      emptyMessage={
        <span>
          No employees found. <a href="/add">Add one</a>
        </span>
      }
    />
  );
}
```

- While `isLoading` is `true`, `loadingRowCount` shimmer rows are displayed.
- Once `isLoading` is `false` and `data` is empty, `emptyMessage` is shown in a full-width cell.
- `emptyMessage` accepts any `ReactNode` — use it for icons, links, or call-to-action UI.

---

## Row Interactions

Providing `onRowClick` makes rows interactive. The library automatically applies a pointer cursor, hover-highlight styles, and keyboard activation (Enter / Space).

```tsx
import { useNavigate } from 'react-router-dom';
import { Table } from 'react-table-lib';

function ClickableTable() {
  const navigate = useNavigate();

  return (
    <Table
      columns={columns}
      data={EMPLOYEES}
      getRowKey={(row) => row.id}
      onRowClick={(row) => navigate(`/employees/${row.id}`)}
      rowClassName={(row) => (!row.active ? 'row--inactive' : undefined)}
      getRowProps={(row) => ({
        title: `View ${row.name}'s profile`,
        'data-testid': `row-${row.id}`,
      })}
    />
  );
}
```

- `rowClassName` — return a CSS class string per row (simpler than `getRowProps` for class-only changes).
- `getRowProps` — merge arbitrary HTML attributes onto the `<tr>` (`data-*`, `title`, `aria-*`, etc.).

---

## Custom Cell and Header Rendering

### Custom cell renderer

The `render` callback receives the full typed row and returns any `ReactNode`.

```tsx
const columns = createColumns<Employee>([
  {
    key: 'salary',
    header: 'Salary',
    sortable: true,
    align: 'right',
    render: (row) =>
      new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(row.salary),
    getCellProps: (row) => ({
      style: { color: row.salary > 100_000 ? '#155724' : 'inherit' },
      'data-value': row.salary,
    }),
  },
]);
```

### Custom header renderer

`renderHeader` receives `HeaderCellContext<TRow>` with the column's live sort state. Use it for dynamic headers, custom sort icons, or filter inputs.

```tsx
const columns = createColumns<Employee>([
  {
    key: 'name',
    header: 'Name',
    sortable: true,
    renderHeader: ({ isSorted, direction }) => (
      <span style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
        Name
        {isSorted && (
          <span style={{ fontSize: '0.7rem', opacity: 0.6 }}>
            {direction === 'asc' ? '↑' : '↓'}
          </span>
        )}
      </span>
    ),
  },
]);
```

**`HeaderCellContext<TRow>` fields:**

| Field       | Type                         | Description                                    |
| ----------- | ---------------------------- | ---------------------------------------------- |
| `column`    | `ColumnDef<TRow>`            | The full column definition.                    |
| `sortState` | `SortState \| undefined`     | Table's current sort state.                    |
| `isSorted`  | `boolean`                    | Whether this column is the active sort column. |
| `direction` | `SortDirection \| undefined` | Active sort direction for this column.         |

---

## Component Overrides

Replace structural sub-components without rebuilding the entire table. Only the keys you provide are replaced; unspecified ones use the defaults.

| Key         | Default output                  | Common override use-case                     |
| ----------- | ------------------------------- | -------------------------------------------- |
| `Wrapper`   | `<div style="overflow-x:auto">` | Custom scroll container, drag-scroll wrapper |
| `HeaderRow` | `<tr>`                          | Column reordering drag handles               |
| `BodyRow`   | `<tr {...htmlProps}>`           | Row tooltips, context menus, drag-and-drop   |

```tsx
import { Table } from 'react-table-lib';
import type { WrapperProps, BodyRowProps } from 'react-table-lib';

function ScrollWrapper({ className, children }: WrapperProps) {
  return (
    <div className={['my-scroll-wrapper', className].filter(Boolean).join(' ')}>{children}</div>
  );
}

function HighlightRow({ row, htmlProps, children }: BodyRowProps<Employee>) {
  // Always spread htmlProps — it carries Table's internal onClick, onKeyDown, and aria-* attributes
  return (
    <tr {...htmlProps} style={{ background: row.active ? '#f0fff4' : 'inherit' }}>
      {children}
    </tr>
  );
}

function CustomTable() {
  return (
    <Table
      columns={columns}
      data={EMPLOYEES}
      getRowKey={(row) => row.id}
      components={{
        Wrapper: ScrollWrapper,
        BodyRow: HighlightRow,
        // HeaderRow not overridden — falls back to default
      }}
    />
  );
}
```

> **Important:** Always spread `htmlProps` onto your custom `BodyRow`. It contains Table's internal click, keyboard, and ARIA attributes. Dropping it breaks accessibility and row interaction.

---

## Reading Table State from Descendants

Any component rendered inside a `<Table>`'s subtree can call `useTableContext()` to read the table's runtime state without prop drilling.

```tsx
import { useTableContext, Table } from 'react-table-lib';

function SortStatusBar() {
  const { sortState, isLoading, columnCount } = useTableContext();

  if (isLoading) return <p>Loading…</p>;
  if (!sortState) return <p>Table not sorted — {columnCount} columns</p>;

  return (
    <p>
      Sorted by <strong>{sortState.columnKey}</strong> ({sortState.direction})
    </p>
  );
}

function TableWithStatusBar() {
  return (
    <Table columns={columns} data={EMPLOYEES} getRowKey={(r) => r.id}>
      {/* Children are rendered inside the Table's context provider */}
      <SortStatusBar />
    </Table>
  );
}
```

**`TableContextValue` fields:**

| Field         | Type                     | Description                              |
| ------------- | ------------------------ | ---------------------------------------- |
| `sortState`   | `SortState \| undefined` | Active sort state.                       |
| `isLoading`   | `boolean`                | Whether the table is in a loading state. |
| `columnCount` | `number`                 | Number of columns currently defined.     |

> `useTableContext()` throws if called outside a `<Table>` subtree.

---

## Theming and Dark Mode

All visual values are CSS custom properties. Override them on `:root` or any ancestor element to retheme without modifying source files.

```css
:root {
  --rtl-color-accent: #7c3aed;
  --rtl-color-accent-fg: #ffffff;
  --rtl-cell-px: 16px;
  --rtl-cell-py: 12px;
}
```

### Dark mode

Dark mode activates through one of three mechanisms:

| Mechanism            | How                                                                                                                   |
| -------------------- | --------------------------------------------------------------------------------------------------------------------- |
| **Explicit opt-in**  | Add `data-rtl-theme="dark"` to any ancestor (including `<html>`).                                                     |
| **Automatic**        | The stylesheet's `@media (prefers-color-scheme: dark)` block activates dark tokens based on the user's OS preference. |
| **Explicit opt-out** | Add `data-rtl-theme="light"` to suppress automatic dark mode on a specific subtree.                                   |

---

## Color Variants

Use `variantStyle()` to apply built-in semantic color variants to rows or cells via `getCellProps`, `cellStyle`, or `getRowProps`.

```tsx
import { variantStyle } from 'react-table-lib';
import type { ColorVariant } from 'react-table-lib';

const columns = createColumns<Employee>([
  {
    key: 'department',
    header: 'Department',
    getCellProps: (row) => ({
      style: variantStyle(row.department === 'Engineering' ? 'primary' : 'secondary'),
    }),
  },
]);

// Or apply a variant to entire rows:
<Table
  columns={columns}
  data={EMPLOYEES}
  getRowKey={(row) => row.id}
  getRowProps={(row) => ({
    style: row.active ? undefined : variantStyle('tertiary'),
  })}
/>;
```

**Available variants:**

| Variant     | Background | Text      |
| ----------- | ---------- | --------- |
| `primary`   | `#cfe2ff`  | `#084298` |
| `secondary` | `#e2d9f3`  | `#432874` |
| `tertiary`  | `#d1ecf1`  | `#0c5460` |

---

## Accessibility

`react-table-lib` follows WCAG 2.1 AA practices out of the box:

- `aria-sort` attributes on sortable column headers reflect the active sort direction.
- An `aria-live` region announces loading state changes to screen readers via `loadingMessage`.
- Clickable rows receive `role="button"` and `tabIndex={0}`, enabling keyboard activation with Enter / Space.
- Use `caption` (preferred) or `ariaLabel` to give the table an accessible name.
- Ellipsis pagination controls have `aria-label` set via `labels.ellipsisLabel`.
- The `<nav>` element wrapping pagination controls has `aria-label` set via `labels.navigationLabel`.

```tsx
<Table
  columns={columns}
  data={EMPLOYEES}
  getRowKey={(row) => row.id}
  caption="Employee directory" // accessible table name
  loadingMessage="Loading employees, please wait"
/>
```

---

## Troubleshooting

### Table renders with no styles

You are missing the style import. Add this **once** at your application entry point:

```ts
import 'react-table-lib/style';
```

### TypeScript error: property does not exist on row type

Ensure the `key` in your `ColumnDef` matches the exact property name on your row interface. If the key does not correspond to a real property (e.g. a computed column), you do not need `sortable: true` — sorting only works on actual data keys.

### Sorting changes do not reset the page to 1

When combining sorting and pagination, wire the reset manually inside `onSortChange`:

```tsx
onSortChange={(next) => {
  sorting.onSortChange(next);
  pagination.goToPage(1);
}}
```

### Page size change does not reset to page 1 in controlled mode

In controlled mode, the library calls your `onPageSizeChange` handler and leaves page management to you. Reset the page explicitly:

```tsx
onPageSizeChange: (size) => {
  setPageSize(size);
  setPage(1);
},
```

### `useTableContext` throws "must be used inside a Table"

`useTableContext` must be called from a component that is rendered inside the `<Table>` subtree. Either pass the component as children to `<Table>` or restructure so the hook caller is a descendant.

### Custom `BodyRow` breaks row click / keyboard navigation

Always spread the `htmlProps` argument onto your `<tr>`:

```tsx
function MyRow({ htmlProps, children }: BodyRowProps<Employee>) {
  return <tr {...htmlProps}>{children}</tr>; // do NOT omit htmlProps
}
```

`htmlProps` carries `onClick`, `onKeyDown`, `role`, `tabIndex`, and `aria-*` attributes injected by the Table.
