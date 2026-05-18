# react-table-lib

> A customizable, fully-typed React table component with sorting, pagination, and dark-mode support.

---

## Table of Contents

1. [Component Purpose](#component-purpose)
2. [Solved Business Problems](#solved-business-problems)
3. [Intended Usage](#intended-usage)
4. [Technical Restrictions](#technical-restrictions)
5. [Architecture Overview](#architecture-overview)
6. [API Documentation](#api-documentation)
   - [Table](#table)
   - [Pagination](#pagination)
   - [useSorting](#usesorting)
   - [usePagination](#usepagination)
   - [useTableContext](#usetablecontext)
   - [useTableSort](#usetablesort)
   - [createColumns](#createcolumns)
   - [sortData](#sortdata)
   - [variantStyle / VARIANT_TOKENS](#variantstyle--variant_tokens)
7. [Installation](#installation)
8. [Deployment Requirements](#deployment-requirements)
9. [Usage Examples](#usage-examples)
10. [Changelog](#changelog)
11. [License](#license)

---

## Component Purpose

`react-table-lib` is a headless-first, production-ready React data table library. It provides a `<Table>` component and a `<Pagination>` component backed by a set of companion hooks and utilities. Every piece of the library is written in TypeScript with full generic inference so the compiler catches mismatches between column definitions and row shapes at build time.

The library is intentionally scope-limited: it handles **display, interaction, and style** for tabular data. It does not perform data fetching, caching, or global state management, making it easy to drop into any stack without introducing additional runtime dependencies.

Key capabilities:

- Click-to-sort column headers with a three-state cycle (asc → desc → cleared)
- Controlled **and** uncontrolled modes for both sort and pagination state
- Animated skeleton-row loading placeholders
- Configurable empty-state rendering
- Row click handlers with full keyboard accessibility (Enter / Space)
- Sticky header support
- Dark-mode theming via CSS custom properties (explicit `data-rtl-theme="dark"` or automatic `prefers-color-scheme`)
- Component-override API (swap `Wrapper`, `HeaderRow`, or `BodyRow` without rebuilding the whole table)
- Three built-in color-variant tokens for row / cell highlight patterns

---

## Solved Business Problems

| Problem                                                  | How the library addresses it                                                                                               |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Repetitive table boilerplate across projects             | Single installable component with a declarative column definition API                                                      |
| Type-safety gaps between data shape and column renderers | Generic `ColumnDef<TRow>` propagates the row type to every `render`, `getCellProps`, and `getRowProps` callback            |
| Inconsistent loading UX                                  | Built-in `isLoading` prop renders staggered shimmer skeleton rows automatically                                            |
| Difficulty coordinating sort + pagination page resets    | `useSorting` and `usePagination` both expose controlled modes so sort changes can trigger page resets through shared state |
| Inaccessible tables                                      | Built-in `aria-label`, `aria-sort`, caption support, keyboard row activation, and screen-reader-only loading announcements |
| Theming friction across light / dark products            | All visual values live in CSS custom properties; override a single token on `:root` to retheme the entire library          |
| Server-side sorting and pagination                       | Controlled modes delegate state management to the caller, enabling URL-synced or server-driven sort and page parameters    |

---

## Intended Usage

This library targets **React applications that display structured, tabular business data** — dashboards, admin panels, CRMs, data-exploration tools — where:

- Rows map to a **well-defined TypeScript interface** (e.g. `Employee`, `Order`, `Product`)
- The dataset fits in memory **or** is paginated server-side and delivered as a pre-sliced array
- Consumers want **styling control** without rebuilding interaction logic from scratch
- Accessibility and keyboard support are non-negotiable requirements

It is **not intended** for:

- Virtual / windowed rendering of hundreds-of-thousands of rows (no built-in virtualization; replace `Wrapper` with a virtual list for that use case)
- Fully server-driven column schemas discovered at runtime with no TypeScript types
- Excel-style in-cell editing

---

## Technical Restrictions

### Peer Dependencies

| Dependency  | Required version |
| ----------- | ---------------- |
| `react`     | `^18.0.0`        |
| `react-dom` | `^18.0.0`        |

### CSS Import

Styles are **not injected automatically**. You must import them once at the application entry point:

```ts
import 'react-table-lib/style';
```

Omitting this import will produce an unstyled table with no layout.

### Module Format

The package ships both an **ESM** bundle (`dist/index.js`) and a **CommonJS** bundle (`dist/index.cjs`). Bundlers that read the `exports` field in `package.json` (Vite, webpack 5, Rollup) will automatically select the correct format. Older toolchains that only read `main` will receive the CJS build.

### TypeScript

The package requires **TypeScript 4.7+** (the version that introduced `moduleResolution: "bundler"` compatibility). Type declarations ship with the package — no `@types/*` package is needed.

### Browser Targets

The compiled output targets **ES2020**. Internet Explorer is not supported.

---

## Architecture Overview

```
react-table-lib
├── Components
│   ├── Table            — Main table component; orchestrates rendering, sorting, and context
│   └── Pagination       — Pagination nav bar; consumes a UsePaginationResult object
│
├── Hooks
│   ├── useSorting       — Public: sort state + sortedData(); controlled + uncontrolled
│   ├── usePagination    — Public: page state + pageItems(); controlled + uncontrolled
│   ├── useTableSort     — Internal: column-header click → SortState transitions
│   └── useTableContext  — Public: reads Table's runtime context from any descendant
│
├── Utilities
│   ├── createColumns    — Zero-cost TypeScript helper; preserves TRow generic
│   ├── sortData         — Standalone sort; used by useSorting internally, also exportable
│   └── colorVariants    — variantStyle() + VARIANT_TOKENS for row/cell color variants
│
└── Styles
    ├── vars.css         — CSS custom properties (design tokens, dark-mode overrides)
    ├── components.css   — Component class rules that consume the tokens
    └── inject.ts        — Runtime style-injection guard (idempotent, SSR-safe)
```

### Data Flow

```
Data source (fetch / useState)
        │
        ▼
   useSorting.sortedData(rows)       ← full dataset sorted in-memory
        │
        ▼
   usePagination.pageItems(sorted)   ← sliced to the current page
        │
        ▼
   <Table data={pageSlice} … />      ← renders the visible rows
        │
        ▼
   <Pagination pagination={…} />     ← renders page controls below the table
```

### Component Override Pattern

`<Table>` exposes a `components` prop that accepts partial replacements for three structural sub-components:

| Key         | Default output                  | Override use-case                           |
| ----------- | ------------------------------- | ------------------------------------------- |
| `Wrapper`   | `<div style="overflow-x:auto">` | Virtual list container, drag-scroll wrapper |
| `HeaderRow` | `<tr>`                          | Column reordering drag handles              |
| `BodyRow`   | `<tr {...htmlProps}>`           | Row tooltips, context menus, drag-and-drop  |

Unspecified keys retain their default implementation.

### Context

`<Table>` publishes a `TableContextValue` on React context. Any descendant component can call `useTableContext()` to read:

- `sortState` — active sort column and direction
- `isLoading` — whether skeleton rows are currently shown
- `columnCount` — number of rendered columns

This is the primary extension point for satellite components (e.g. a column-visibility toggle or an export button that needs to know the current sort before it builds a request).

---

## API Documentation

### `Table`

```tsx
import { Table } from 'react-table-lib';
```

The main data-table component.

#### Props

| Prop               | Type                                                  | Default                | Description                                                                                            |
| ------------------ | ----------------------------------------------------- | ---------------------- | ------------------------------------------------------------------------------------------------------ |
| `columns`          | `ColumnDef<TRow>[]`                                   | **required**           | Column definitions. Use `createColumns<TRow>()` for full type inference.                               |
| `data`             | `TRow[]`                                              | **required**           | Array of data rows to render.                                                                          |
| `getRowKey`        | `(row, index) => string \| number`                    | row index              | Stable React key per row. Strongly recommended.                                                        |
| `sortState`        | `SortState \| undefined`                              | —                      | Controlled sort state. Pair with `onSortChange`.                                                       |
| `onSortChange`     | `(sort: SortState) => void`                           | —                      | Called when a sortable column header is activated.                                                     |
| `isLoading`        | `boolean`                                             | `false`                | Replaces data rows with animated skeleton placeholders.                                                |
| `loadingRowCount`  | `number`                                              | `5`                    | Number of skeleton rows shown while `isLoading` is `true`.                                             |
| `loadingMessage`   | `string`                                              | `'Loading data…'`      | Screen-reader announcement while loading.                                                              |
| `emptyMessage`     | `ReactNode`                                           | `'No data available.'` | Content shown when `data` is empty and not loading.                                                    |
| `onRowClick`       | `(row, index) => void`                                | —                      | Enables pointer cursor, hover highlight, and keyboard activation (Enter / Space).                      |
| `rowClassName`     | `(row, index) => string \| undefined`                 | —                      | Additional CSS class per row.                                                                          |
| `getRowProps`      | `(row, index) => HTMLAttributes<HTMLTableRowElement>` | —                      | Merges extra HTML attributes onto each `<tr>`. `className` is concatenated; `style` is shallow-merged. |
| `caption`          | `ReactNode`                                           | —                      | Visible `<caption>` element; becomes the accessible table name (overrides `ariaLabel`).                |
| `stickyHeader`     | `boolean`                                             | `false`                | Sticks the header row to the top of the scroll container.                                              |
| `wrapperClassName` | `string`                                              | —                      | CSS class on the outer scroll wrapper `<div>`.                                                         |
| `className`        | `string`                                              | —                      | CSS class on the `<table>` element.                                                                    |
| `style`            | `CSSProperties`                                       | —                      | Inline styles on the `<table>` element.                                                                |
| `ariaLabel`        | `string`                                              | —                      | `aria-label` on the table. Ignored when `caption` is set.                                              |
| `components`       | `Partial<TableComponents<TRow>>`                      | —                      | Swap structural sub-components (`Wrapper`, `HeaderRow`, `BodyRow`).                                    |

#### `ColumnDef<TRow>`

| Field             | Type                                                        | Default            | Description                                                                                       |
| ----------------- | ----------------------------------------------------------- | ------------------ | ------------------------------------------------------------------------------------------------- |
| `key`             | `string`                                                    | **required**       | Unique column identifier. Should match a `TRow` key for sortable data columns.                    |
| `header`          | `ReactNode`                                                 | **required**       | Content rendered in the `<th>`.                                                                   |
| `renderHeader`    | `(ctx: HeaderCellContext<TRow>) => ReactNode`               | —                  | Custom header renderer. Overrides `header` when provided. Receives sort state context.            |
| `render`          | `(row: TRow, rowIndex: number) => ReactNode`                | `String(row[key])` | Custom cell renderer.                                                                             |
| `getCellProps`    | `(row, rowIndex) => TdHTMLAttributes<HTMLTableCellElement>` | —                  | Extra HTML attributes on the body `<td>`. `className` is concatenated; `style` is shallow-merged. |
| `sortable`        | `boolean`                                                   | `false`            | Enables click-to-sort on the column header.                                                       |
| `align`           | `'left' \| 'center' \| 'right'`                             | `'left'`           | Text alignment for header and body cells.                                                         |
| `width`           | `string`                                                    | —                  | Fixed column width (any valid CSS width, e.g. `'120px'`).                                         |
| `cellClassName`   | `string`                                                    | —                  | CSS class on body `<td>` cells.                                                                   |
| `headerClassName` | `string`                                                    | —                  | CSS class on `<th>` cells. Falls back to `cellClassName`.                                         |
| `cellStyle`       | `CSSProperties`                                             | —                  | Inline styles merged onto both `<th>` and `<td>` cells.                                           |

#### `HeaderCellContext<TRow>`

Passed to `renderHeader`:

| Field       | Type                         | Description                                    |
| ----------- | ---------------------------- | ---------------------------------------------- |
| `column`    | `ColumnDef<TRow>`            | The full column definition.                    |
| `sortState` | `SortState \| undefined`     | Table's current sort state.                    |
| `isSorted`  | `boolean`                    | Whether this column is the active sort column. |
| `direction` | `SortDirection \| undefined` | Active sort direction for this column.         |

---

### `Pagination`

```tsx
import { Pagination } from 'react-table-lib';
```

A navigation bar that pairs with `usePagination`.

#### Props

| Prop                   | Type                  | Default      | Description                                                                     |
| ---------------------- | --------------------- | ------------ | ------------------------------------------------------------------------------- |
| `pagination`           | `UsePaginationResult` | **required** | Result object from `usePagination`.                                             |
| `showPageSizeSelector` | `boolean`             | `false`      | Renders a `<select>` for changing rows per page.                                |
| `showItemCount`        | `boolean`             | `true`       | Renders an "X–Y of Z items" count.                                              |
| `children`             | `ReactNode`           | —            | Slot between the item count and the page buttons (e.g. a "jump to page" input). |
| `labels`               | `PaginationLabels`    | —            | Override any user-visible or accessible label.                                  |
| `className`            | `string`              | —            | CSS class on the outer `<nav>` element.                                         |
| `style`                | `CSSProperties`       | —            | Inline styles on the outer `<nav>` element.                                     |

#### `PaginationLabels`

| Field             | Default                   |
| ----------------- | ------------------------- |
| `previous`        | `'‹ Prev'`                |
| `next`            | `'Next ›'`                |
| `rowsPerPage`     | `'Rows per page:'`        |
| `navigationLabel` | `'Pagination navigation'` |
| `ellipsisLabel`   | `'More pages'`            |

---

### `useSorting`

```tsx
import { useSorting } from 'react-table-lib';
```

Manages sort state and applies client-side sorting to data arrays. Supports both controlled and uncontrolled modes.

#### Options (`UseSortingOptions<TRow>`)

| Option         | Type                                     | Description                                                                                    |
| -------------- | ---------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `initialSort`  | `SortState`                              | Initial sort in uncontrolled mode. Ignored when `sortState` is provided.                       |
| `sortState`    | `SortState \| undefined`                 | Controlled sort state. Pair with `onSortChange`.                                               |
| `onSortChange` | `(sort: SortState \| undefined) => void` | Called on every sort change in controlled mode. Receives `undefined` when the sort is cleared. |
| `comparators`  | `ColumnComparators<TRow>`                | Per-column comparator overrides keyed by `ColumnDef.key`.                                      |

#### Return Value (`UseSortingResult<TRow>`)

| Field          | Type                        | Description                                                                                     |
| -------------- | --------------------------- | ----------------------------------------------------------------------------------------------- |
| `sortState`    | `SortState \| undefined`    | Active sort state.                                                                              |
| `onSortChange` | `(next: SortState) => void` | Pass directly to `<Table onSortChange={…}>`. Cycles: unsorted → asc → desc → unsorted.          |
| `sortedData`   | `(data: TRow[]) => TRow[]`  | Returns a sorted copy of the array. Returns the same reference when unsorted (zero allocation). |
| `clearSort`    | `() => void`                | Clears the active sort back to `undefined`.                                                     |
| `isSorted`     | `boolean`                   | `true` when a sort column is active.                                                            |

---

### `usePagination`

```tsx
import { usePagination } from 'react-table-lib';
```

Manages pagination state and slices data arrays to the current page. Supports controlled and uncontrolled modes for both `page` and `pageSize` independently.

#### Options (`UsePaginationOptions`)

| Option             | Type                     | Default              | Description                                                  |
| ------------------ | ------------------------ | -------------------- | ------------------------------------------------------------ |
| `totalItems`       | `number`                 | **required**         | Total number of items across all pages.                      |
| `pageSizeOptions`  | `number[]`               | `[10, 25, 50]`       | Page-size choices for the size selector.                     |
| `initialPage`      | `number`                 | `1`                  | Starting page in uncontrolled mode.                          |
| `initialPageSize`  | `number`                 | `pageSizeOptions[0]` | Starting page size in uncontrolled mode.                     |
| `page`             | `number`                 | —                    | Controlled current page (1-based). Pair with `onPageChange`. |
| `onPageChange`     | `(page: number) => void` | —                    | Called when the active page should change.                   |
| `pageSize`         | `number`                 | —                    | Controlled page size. Pair with `onPageSizeChange`.          |
| `onPageSizeChange` | `(size: number) => void` | —                    | Called when the page size should change.                     |

#### Return Value (`UsePaginationResult`)

| Field             | Type                     | Description                                             |
| ----------------- | ------------------------ | ------------------------------------------------------- |
| `page`            | `number`                 | Current page (1-based, clamped to `[1, totalPages]`).   |
| `pageSize`        | `number`                 | Current items per page.                                 |
| `totalPages`      | `number`                 | Total number of pages. Always at least `1`.             |
| `totalItems`      | `number`                 | Passed through from options.                            |
| `pageSizeOptions` | `number[]`               | Passed through from options.                            |
| `pageItems`       | `<T>(data: T[]) => T[]`  | Slices a data array to the items on the current page.   |
| `goToPage`        | `(page: number) => void` | Navigate to an arbitrary page (clamped).                |
| `nextPage`        | `() => void`             | Navigate to the next page. No-op on the last page.      |
| `prevPage`        | `() => void`             | Navigate to the previous page. No-op on the first page. |
| `setPageSize`     | `(size: number) => void` | Change the page size and reset to page 1.               |

---

### `useTableContext`

```tsx
import { useTableContext } from 'react-table-lib';
```

Reads a `<Table>`'s runtime state from any descendant component. Must be called from within the React subtree rendered by `<Table>`.

#### Return Value (`TableContextValue`)

| Field         | Type                     | Description                              |
| ------------- | ------------------------ | ---------------------------------------- |
| `sortState`   | `SortState \| undefined` | Active sort state.                       |
| `isLoading`   | `boolean`                | Whether the table is in a loading state. |
| `columnCount` | `number`                 | Number of columns currently defined.     |

---

### `useTableSort`

```tsx
import { useTableSort } from 'react-table-lib';
```

Lower-level internal hook that manages the column-header click → `SortState` transition logic. Prefer `useSorting` for new code. Exported for advanced use cases where only the transition logic is needed without the `sortedData` helper.

---

### `createColumns`

```tsx
import { createColumns } from 'react-table-lib';
```

A zero-runtime-cost TypeScript identity function that preserves the `TRow` generic across a column definition array.

```ts
// Without helper — must annotate manually
const cols: ColumnDef<Employee>[] = [...];

// With helper — TRow inferred from the argument
const cols = createColumns<Employee>([...]);
```

**Returns**: `ColumnDef<TRow>[]`

---

### `sortData`

```tsx
import { sortData } from 'react-table-lib';
import type { SortComparator, ColumnComparators } from 'react-table-lib';
```

Standalone sort utility. Returns a sorted copy of the given array, or the original reference when `sort` is `undefined` (no allocation).

```ts
function sortData<TRow>(
  data: TRow[],
  sort: SortState | undefined,
  comparators?: ColumnComparators<TRow>,
): TRow[];
```

Use this outside of `useSorting` — for example in memoised selectors, server response processing, or test helpers.

#### `SortComparator<TRow>`

```ts
type SortComparator<TRow> = (a: TRow, b: TRow, direction: SortDirection) => number;
```

Return a negative number if `a` should appear before `b`, positive if after, or `0` for equal. The `direction` argument is passed so you can implement direction-independent logic (e.g. always placing `null` values last regardless of sort direction).

---

### `variantStyle` / `VARIANT_TOKENS`

```tsx
import { variantStyle, VARIANT_TOKENS } from 'react-table-lib';
import type { ColorVariant } from 'react-table-lib';
```

A lightweight style helper for applying semantic color variants to rows or cells.

```ts
type ColorVariant = 'primary' | 'secondary' | 'tertiary';

function variantStyle(variant: ColorVariant): { background: string; color: string };
```

| Variant     | Background | Text      |
| ----------- | ---------- | --------- |
| `primary`   | `#cfe2ff`  | `#084298` |
| `secondary` | `#e2d9f3`  | `#432874` |
| `tertiary`  | `#d1ecf1`  | `#0c5460` |

Pass the result to `cellStyle`, `getCellProps`, or `getRowProps` on a column or table.

---

## Installation

### npm

```bash
npm install react-table-lib
```

### pnpm

```bash
pnpm add react-table-lib
```

### yarn

```bash
yarn add react-table-lib
```

### Import styles

Add the following import once at your application entry point (e.g. `main.tsx` or `index.ts`):

```ts
import 'react-table-lib/style';
```

---

## Deployment Requirements

### Runtime Environment

| Requirement           | Details                                                                       |
| --------------------- | ----------------------------------------------------------------------------- |
| JavaScript runtime    | Browser with ES2020 support (Chrome 80+, Firefox 72+, Safari 13.1+, Edge 80+) |
| React                 | 18.x as a peer dependency (must be installed by the consuming application)    |
| CSS custom properties | Required for theming; all modern browsers support them                        |

### Build Toolchain

The library ships pre-built. No special build configuration is required in the consuming project. The package's `exports` field is compatible with:

- **Vite** (2+)
- **webpack** (5+)
- **Rollup** (2+)
- **Next.js** (13+ App Router and Pages Router)
- **Create React App** (5+ with `react-scripts` that reads `exports`)

### CSS Handling

`react-table-lib/style` is a plain CSS file. Most bundlers handle it automatically when imported. If your build pipeline processes CSS separately (e.g. a Next.js `_app.tsx`), ensure the CSS import is permitted inside JavaScript modules.

### Server-Side Rendering

The library is SSR-compatible. Style injection is guarded by a `typeof document` check to prevent errors in Node.js environments.

### Dark Mode

Dark mode activates by one of two mechanisms:

1. **Explicit**: add `data-rtl-theme="dark"` to any ancestor element (including `<html>`).
2. **Automatic**: the stylesheet includes a `@media (prefers-color-scheme: dark)` block that activates dark tokens based on the user's OS preference.
3. **Override**: add `data-rtl-theme="light"` to suppress automatic dark mode on a specific subtree.

### Theming

Override any CSS custom property on `:root` or a narrower ancestor to retheme without modifying source files:

```css
:root {
  --rtl-color-accent: #7c3aed;
  --rtl-color-accent-fg: #ffffff;
  --rtl-cell-px: 16px;
  --rtl-cell-py: 12px;
}
```

---

## Usage Examples

### Basic table (uncontrolled sorting)

```tsx
import 'react-table-lib/style';
import { Table, createColumns, useSorting } from 'react-table-lib';

interface Product {
  id: number;
  name: string;
  price: number;
  stock: number;
}

const columns = createColumns<Product>([
  { key: 'id', header: 'ID', width: '60px', sortable: true },
  { key: 'name', header: 'Name', sortable: true },
  {
    key: 'price',
    header: 'Price',
    sortable: true,
    align: 'right',
    render: (row) => `$${row.price.toFixed(2)}`,
  },
  { key: 'stock', header: 'Stock', sortable: true, align: 'right' },
]);

function ProductTable({ products }: { products: Product[] }) {
  const sorting = useSorting<Product>();

  return (
    <Table
      columns={columns}
      data={sorting.sortedData(products)}
      getRowKey={(row) => row.id}
      sortState={sorting.sortState}
      onSortChange={sorting.onSortChange}
      ariaLabel="Products"
    />
  );
}
```

---

### Sorting with a custom numeric comparator

```tsx
import { useSorting } from 'react-table-lib';
import type { SortComparator } from 'react-table-lib';

const priceComparator: SortComparator<Product> = (a, b, dir) => {
  const cmp = a.price - b.price;
  return dir === 'asc' ? cmp : -cmp;
};

const sorting = useSorting<Product>({
  comparators: { price: priceComparator },
});
```

---

### Pagination (uncontrolled)

```tsx
import { Table, Pagination, usePagination, createColumns } from 'react-table-lib';

function PaginatedTable({ rows }: { rows: Employee[] }) {
  const pagination = usePagination({
    totalItems: rows.length,
    initialPageSize: 10,
    pageSizeOptions: [10, 25, 50],
  });

  return (
    <>
      <Table
        columns={columns}
        data={pagination.pageItems(rows)}
        getRowKey={(row) => row.id}
        ariaLabel="Employees"
      />
      <Pagination pagination={pagination} showPageSizeSelector showItemCount />
    </>
  );
}
```

---

### Sorting + pagination combined (page resets on sort change)

```tsx
import { useState } from 'react';
import { Table, Pagination, useSorting, usePagination } from 'react-table-lib';

function EmployeeTable({ employees }: { employees: Employee[] }) {
  const [page, setPage] = useState(1);

  const sorting = useSorting<Employee>({
    onSortChange: () => setPage(1), // reset to page 1 when sort changes
  });

  const pagination = usePagination({
    totalItems: employees.length,
    page,
    onPageChange: setPage,
  });

  const sorted = sorting.sortedData(employees);

  return (
    <>
      <Table
        columns={columns}
        data={pagination.pageItems(sorted)}
        getRowKey={(row) => row.id}
        sortState={sorting.sortState}
        onSortChange={sorting.onSortChange}
        ariaLabel="Employees"
      />
      <Pagination pagination={pagination} showItemCount showPageSizeSelector />
    </>
  );
}
```

---

### Server-side sorting and pagination (controlled)

```tsx
import { useState } from 'react';
import { Table, Pagination, useSorting, usePagination } from 'react-table-lib';
import type { SortState } from 'react-table-lib';

function ServerTable() {
  const [sort, setSort] = useState<SortState | undefined>();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const { data, total, isLoading } = useServerData({ sort, page, pageSize });

  const sorting = useSorting({
    sortState: sort,
    onSortChange: (next) => {
      setSort(next);
      setPage(1);
    },
  });

  const pagination = usePagination({
    totalItems: total,
    page,
    onPageChange: setPage,
    pageSize,
    onPageSizeChange: (size) => {
      setPageSize(size);
      setPage(1);
    },
  });

  return (
    <>
      <Table
        columns={columns}
        data={data}
        getRowKey={(row) => row.id}
        sortState={sorting.sortState}
        onSortChange={sorting.onSortChange}
        isLoading={isLoading}
        ariaLabel="Server data"
      />
      <Pagination pagination={pagination} showItemCount showPageSizeSelector />
    </>
  );
}
```

---

### Loading state

```tsx
<Table
  columns={columns}
  data={[]}
  isLoading={true}
  loadingRowCount={8}
  loadingMessage="Fetching employees…"
  ariaLabel="Employees"
/>
```

---

### Row click handler

```tsx
<Table
  columns={columns}
  data={employees}
  getRowKey={(row) => row.id}
  onRowClick={(row) => navigate(`/employees/${row.id}`)}
  ariaLabel="Employees"
/>
```

---

### Conditional row / cell coloring with `variantStyle`

```tsx
import { variantStyle } from 'react-table-lib';
import type { ColorVariant } from 'react-table-lib';

function getDeptVariant(dept: string): ColorVariant {
  if (dept === 'Engineering') return 'primary';
  if (dept === 'Design') return 'secondary';
  return 'tertiary';
}

// Color entire rows by department
<Table
  columns={columns}
  data={employees}
  getRowKey={(row) => row.id}
  getRowProps={(row) => ({ style: variantStyle(getDeptVariant(row.department)) })}
  ariaLabel="Employees by department"
/>;

// Or color a single column
const columns = createColumns<Employee>([
  {
    key: 'department',
    header: 'Department',
    getCellProps: (row) => ({ style: variantStyle(getDeptVariant(row.department)) }),
  },
]);
```

---

### Custom `BodyRow` override (tooltip per row)

```tsx
import { Table } from 'react-table-lib';
import type { BodyRowProps } from 'react-table-lib';
import { Tooltip } from './Tooltip';

function TooltipRow({ row, htmlProps, children }: BodyRowProps<Employee>) {
  return (
    <Tooltip content={`ID: ${row.id}`}>
      <tr {...htmlProps}>{children}</tr>
    </Tooltip>
  );
}

<Table
  columns={columns}
  data={employees}
  components={{ BodyRow: TooltipRow }}
  ariaLabel="Employees"
/>;
```

---

### Custom header cell with sort indicator

```tsx
const columns = createColumns<Employee>([
  {
    key: 'name',
    header: 'Name',
    sortable: true,
    renderHeader: ({ isSorted, direction }) => (
      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        Name
        {isSorted && <span aria-hidden="true">{direction === 'asc' ? '▲' : '▼'}</span>}
      </span>
    ),
  },
]);
```

---

### Reading table context from a satellite component

```tsx
import { useTableContext } from 'react-table-lib';

function ExportButton() {
  const { sortState, isLoading } = useTableContext();

  return (
    <button disabled={isLoading} onClick={() => exportData(sortState)}>
      Export
    </button>
  );
}

// Must be rendered inside a <Table>:
<Table columns={columns} data={employees} ariaLabel="Employees">
  <ExportButton />
</Table>;
```

---

### Standalone `sortData` utility

```ts
import { sortData } from 'react-table-lib';

const sorted = sortData(
  employees,
  { columnKey: 'salary', direction: 'desc' },
  {
    salary: (a, b, dir) => {
      const cmp = a.salary - b.salary;
      return dir === 'asc' ? cmp : -cmp;
    },
  },
);
```

---

## Changelog

### 0.1.0 — Initial release

- **`<Table>`** component with column definitions, sort, loading skeleton, empty state, row click, sticky header, accessible markup, and component-override API
- **`<Pagination>`** component with page buttons, ellipsis, page-size selector, item count, and localizable labels
- **`useSorting`** hook — controlled and uncontrolled sort state, custom per-column comparators, `sortedData` helper
- **`usePagination`** hook — controlled and uncontrolled page and page-size state, `pageItems` slicer
- **`useTableContext`** hook — reads sort state, loading state, and column count from any descendant
- **`useTableSort`** hook — exported for advanced consumers needing only transition logic
- **`createColumns<TRow>`** utility — zero-cost TypeScript generic inference helper
- **`sortData`** utility — standalone sort function with custom comparator support
- **`variantStyle`** / **`VARIANT_TOKENS`** utility — `primary`, `secondary`, `tertiary` color variants
- Full CSS custom property theming system with explicit and automatic dark-mode support
- Dual ESM + CJS build with TypeScript declaration files

---

## License

MIT © react-table-lib contributors

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
