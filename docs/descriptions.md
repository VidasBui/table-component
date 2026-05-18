# react-table-lib — Class, Method & Package Descriptions

---

## Package

### `react-table-lib`

| Field                 | Value                                                                                                       |
| --------------------- | ----------------------------------------------------------------------------------------------------------- |
| **Version**           | `0.1.0`                                                                                                     |
| **License**           | MIT                                                                                                         |
| **Type**              | ES Module (also ships CJS)                                                                                  |
| **Description**       | A customizable, fully-typed React table component with built-in sorting, pagination, and dark-mode support. |
| **Main entry**        | `dist/index.js` (ESM) / `dist/index.cjs` (CommonJS)                                                         |
| **Types**             | `dist/index.d.ts`                                                                                           |
| **Styles**            | `dist/index.css`                                                                                            |
| **Peer dependencies** | `react ≥ 17.0.0`, `react-dom ≥ 17.0.0`                                                                      |

The library exposes a single public entry point (`src/index.ts`) that re-exports all components, hooks, utilities, and TypeScript types. Consumers import everything from the package root.

---

## Modules

### `src/index.ts`

The public API barrel file. Re-exports all components, hooks, utility functions, and types. Nothing should be imported directly from sub-paths in consuming code.

### `src/components/Table/`

Contains the core `Table` component, its TypeScript type definitions, React context, and the internal `useTableSort` hook.

### `src/components/Pagination/`

Contains the `Pagination` component and its TypeScript type definitions.

### `src/hooks/`

Standalone React hooks (`usePagination`, `useSorting`) that can be used independently of the visual components.

### `src/utils/`

Pure utility functions (`createColumns`, `sortData`, `variantStyle`, `VARIANT_TOKENS`) with zero React dependency.

### `src/styles/`

CSS design tokens and component styles. Includes a runtime injection helper (`injectStyles`) used by both `Table` and `Pagination` at mount time.

---

## Components

### `Table<TRow>`

**File:** `src/components/Table/Table.tsx`

A generic, fully-typed data table component. Renders a `<table>` with sortable column headers, optional sticky header, loading skeleton rows, an empty-state slot, clickable rows, and a slot for component overrides. The generic parameter `TRow` constrains all column definitions, row callbacks, and comparators to the same row shape.

#### Props

| Prop               | Type                                                                | Default                | Description                                                                        |
| ------------------ | ------------------------------------------------------------------- | ---------------------- | ---------------------------------------------------------------------------------- |
| `columns`          | `ColumnDef<TRow>[]`                                                 | —                      | **Required.** Column definitions that describe headers and cell rendering.         |
| `data`             | `TRow[]`                                                            | —                      | **Required.** Array of row data objects.                                           |
| `getRowKey`        | `(row: TRow, index: number) => string \| number`                    | Index                  | Factory function for stable React `key` values.                                    |
| `sortState`        | `SortState \| undefined`                                            | —                      | Controlled sort state. Pair with `onSortChange` for fully-controlled sorting.      |
| `onSortChange`     | `(sort: SortState) => void`                                         | —                      | Called when the user clicks a sortable header.                                     |
| `isLoading`        | `boolean`                                                           | `false`                | When `true`, renders `loadingRowCount` skeleton rows instead of `data`.            |
| `loadingRowCount`  | `number`                                                            | `5`                    | Number of skeleton placeholder rows shown during loading.                          |
| `loadingMessage`   | `string`                                                            | `'Loading data…'`      | ARIA live-region announcement read by screen readers during loading.               |
| `emptyMessage`     | `ReactNode`                                                         | `'No data available.'` | Content rendered in a full-width cell when `data` is empty and not loading.        |
| `onRowClick`       | `(row: TRow, index: number) => void`                                | —                      | Click handler for body rows. When provided, rows become keyboard-activatable.      |
| `rowClassName`     | `(row: TRow, index: number) => string \| undefined`                 | —                      | Returns an extra CSS class for a given row.                                        |
| `getRowProps`      | `(row: TRow, index: number) => HTMLAttributes<HTMLTableRowElement>` | —                      | Spreads arbitrary HTML attributes onto each `<tr>`.                                |
| `caption`          | `ReactNode`                                                         | —                      | Visible `<caption>` element placed above the table for accessibility.              |
| `stickyHeader`     | `boolean`                                                           | `false`                | Positions the `<thead>` with `position: sticky` so it stays visible during scroll. |
| `wrapperClassName` | `string`                                                            | —                      | CSS class applied to the outer wrapper `<div>`.                                    |
| `className`        | `string`                                                            | —                      | CSS class applied directly to the `<table>` element.                               |
| `style`            | `CSSProperties`                                                     | —                      | Inline styles applied to the `<table>` element.                                    |
| `ariaLabel`        | `string`                                                            | —                      | `aria-label` attribute on the `<table>` for screen reader identification.          |
| `components`       | `Partial<TableComponents<TRow>>`                                    | —                      | Override slot for `Wrapper`, `HeaderRow`, and `BodyRow` sub-components.            |

#### Behaviour

- Provides a `TableContext` (exposing `sortState`, `isLoading`, `columnCount`) to all descendants so that child components and extensions can read table state without prop drilling.
- When a sortable column header is clicked, `onSortChange` is called with the new `SortState`. If `onSortChange` is not provided the component uses internal state via `useTableSort`.
- Rows with `onRowClick` also respond to `Enter` and `Space` key presses and receive `role="button"` and `tabIndex={0}`.
- Context value is memoized to avoid unnecessary re-renders.

---

### `Pagination`

**File:** `src/components/Pagination/Pagination.tsx`

A navigation control for paginated data. Renders Previous/Next buttons, numbered page buttons with ellipsis for large page counts, an optional rows-per-page selector, and an optional item-count display. Works exclusively with the `UsePaginationResult` object returned by `usePagination`.

#### Props

| Prop                   | Type                  | Default     | Description                                                        |
| ---------------------- | --------------------- | ----------- | ------------------------------------------------------------------ |
| `pagination`           | `UsePaginationResult` | —           | **Required.** State and action object produced by `usePagination`. |
| `showPageSizeSelector` | `boolean`             | `false`     | Renders a `<select>` for changing rows per page.                   |
| `showItemCount`        | `boolean`             | `true`      | Renders an "X–Y of Z items" summary.                               |
| `children`             | `ReactNode`           | —           | Extra controls rendered alongside the navigation.                  |
| `labels`               | `PaginationLabels`    | (see below) | Overrides for all user-visible label strings.                      |
| `className`            | `string`              | —           | CSS class applied to the `<nav>` element.                          |
| `style`                | `CSSProperties`       | —           | Inline styles applied to the `<nav>` element.                      |

#### `PaginationLabels` Properties

| Key               | Default                   | Description                             |
| ----------------- | ------------------------- | --------------------------------------- |
| `previous`        | `'‹ Prev'`                | Label for the Previous button.          |
| `next`            | `'Next ›'`                | Label for the Next button.              |
| `rowsPerPage`     | `'Rows per page:'`        | Label preceding the page-size selector. |
| `navigationLabel` | `'Pagination navigation'` | `aria-label` for the `<nav>` element.   |
| `ellipsisLabel`   | `'More pages'`            | `aria-label` for ellipsis placeholders. |

---

## Hooks

### `usePagination(options)`

**File:** `src/hooks/usePagination.ts`

Manages all pagination state: current page, page size, and navigation capabilities. Supports both uncontrolled (internal state) and controlled (externally managed) modes. Can be used standalone or passed directly to the `Pagination` component.

#### `UsePaginationOptions`

| Option             | Type                     | Default        | Description                                                                                                                                            |
| ------------------ | ------------------------ | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `totalItems`       | `number`                 | —              | **Required.** Total number of items across all pages.                                                                                                  |
| `pageSizeOptions`  | `number[]`               | `[10, 25, 50]` | Available rows-per-page choices.                                                                                                                       |
| `initialPage`      | `number`                 | `1`            | Uncontrolled starting page. Ignored when `page` is provided.                                                                                           |
| `initialPageSize`  | `number`                 | First option   | Uncontrolled starting page size. Ignored when `pageSize` is provided.                                                                                  |
| `page`             | `number`                 | —              | Controlled current page. Requires `onPageChange`.                                                                                                      |
| `onPageChange`     | `(page: number) => void` | —              | Called when the page changes in controlled mode.                                                                                                       |
| `pageSize`         | `number`                 | —              | Controlled page size. Requires `onPageSizeChange`.                                                                                                     |
| `onPageSizeChange` | `(size: number) => void` | —              | Called when page size changes in controlled mode. In controlled mode the consumer is responsible for also resetting the page to 1 inside this handler. |

#### `UsePaginationResult` (returned value)

| Member                    | Type                 | Description                                                                             |
| ------------------------- | -------------------- | --------------------------------------------------------------------------------------- |
| `page`                    | `number`             | Current page, 1-based and clamped to valid range.                                       |
| `pageSize`                | `number`             | Current number of items per page.                                                       |
| `totalPages`              | `number`             | Total page count; always ≥ 1.                                                           |
| `totalItems`              | `number`             | Pass-through of the input `totalItems`.                                                 |
| `pageSizeOptions`         | `number[]`           | Pass-through of the input options.                                                      |
| `pageItems<T>(data: T[])` | `T[]`                | Slices any data array to the current page window.                                       |
| `goToPage(page)`          | `void`               | Navigates to the specified page number.                                                 |
| `nextPage()`              | `void`               | Increments the page by one.                                                             |
| `prevPage()`              | `void`               | Decrements the page by one.                                                             |
| `canPrevPage`             | `boolean`            | `true` when the current page is greater than 1.                                         |
| `canNextPage`             | `boolean`            | `true` when the current page is less than `totalPages`.                                 |
| `setPageSize(size)`       | `void`               | Changes the page size and resets to page 1.                                             |
| `pageRange`               | `(number \| null)[]` | Ordered array of page numbers and `null` (ellipsis) markers for rendering page buttons. |
| `firstItem`               | `number`             | 1-based index of the first item on the current page.                                    |
| `lastItem`                | `number`             | 1-based index of the last item on the current page.                                     |

#### Page-range algorithm

- ≤ 7 total pages: all page numbers are listed.
- > 7 total pages: always shows page 1, one page on either side of the current page, and the last page. Gaps are represented by `null` (rendered as `…`).

---

### `useSorting<TRow>(options)`

**File:** `src/hooks/useSorting.ts`

Manages sort state and applies it to a data array. Supports both uncontrolled and controlled modes. Cycling through sort directions for the same column follows the sequence: **unsorted → asc → desc → unsorted**.

#### `UseSortingOptions<TRow>`

| Option         | Type                                     | Description                                                      |
| -------------- | ---------------------------------------- | ---------------------------------------------------------------- |
| `initialSort`  | `SortState \| undefined`                 | Uncontrolled initial sort. Ignored when `sortState` is provided. |
| `sortState`    | `SortState \| undefined`                 | Controlled sort state.                                           |
| `onSortChange` | `(sort: SortState \| undefined) => void` | Called when sort state changes in controlled mode.               |
| `comparators`  | `ColumnComparators<TRow>`                | Map of column keys to custom comparator functions.               |

#### `UseSortingResult<TRow>` (returned value)

| Member               | Type                     | Description                                                                                      |
| -------------------- | ------------------------ | ------------------------------------------------------------------------------------------------ |
| `sortState`          | `SortState \| undefined` | Current sort configuration, or `undefined` when unsorted.                                        |
| `onSortChange(next)` | `void`                   | Handler to pass to `Table.onSortChange`. Cycles direction when the same column is clicked again. |
| `sortedData(data)`   | `TRow[]`                 | Returns a sorted copy of the array. Returns the original reference if `sortState` is undefined.  |
| `clearSort()`        | `void`                   | Resets sort state to `undefined`.                                                                |
| `isSorted`           | `boolean`                | Shorthand: `true` when `sortState` is not `undefined`.                                           |

---

### `useTableSort(initial?)`

**File:** `src/components/Table/useTableSort.ts`

Low-level internal hook that powers the `Table` component's uncontrolled sort state. Exported for advanced use cases where a lightweight alternative to `useSorting` is preferred.

| Parameter | Type                     | Description                          |
| --------- | ------------------------ | ------------------------------------ |
| `initial` | `SortState \| undefined` | Optional initial sort configuration. |

**Returns:**

| Member              | Type                     | Description                                                              |
| ------------------- | ------------------------ | ------------------------------------------------------------------------ |
| `sort`              | `SortState \| undefined` | Current sort state.                                                      |
| `toggle(columnKey)` | `void`                   | Cycles the sort direction for the given column key: `asc → desc → none`. |

---

### `useTableContext()`

**File:** `src/components/Table/TableContext.ts`

Reads the runtime state of the nearest enclosing `<Table>` component via React Context. Intended for building extension components (e.g., custom footers, toolbars) that need access to table state without receiving props.

**Throws** a descriptive error if called outside a `<Table>` tree.

**Returns `TableContextValue`:**

| Member        | Type                     | Description                                                 |
| ------------- | ------------------------ | ----------------------------------------------------------- |
| `sortState`   | `SortState \| undefined` | Current sort state of the parent `<Table>`.                 |
| `isLoading`   | `boolean`                | Whether the parent `<Table>` is in loading state.           |
| `columnCount` | `number`                 | Total number of columns; useful for `colSpan` calculations. |

---

## Utility Functions

### `createColumns<TRow>(columns)`

**File:** `src/utils/createColumns.ts`

An identity helper whose sole purpose is to guide TypeScript's generic inference. Wrapping column definitions in this call binds `TRow` to the array argument, surfacing type errors in cell renderers and comparators at the call site rather than at the point of use.

```ts
createColumns<TRow>(columns: ColumnDef<TRow>[]): ColumnDef<TRow>[]
```

Has zero runtime overhead — it returns the input array unchanged.

---

### `sortData<TRow>(data, sort, comparators?)`

**File:** `src/utils/sortData.ts`

Standalone sort function that applies a `SortState` to a data array. Used internally by `useSorting` but available for use in server-side-sorting patterns or outside of React.

| Parameter     | Type                      | Description                                                                                      |
| ------------- | ------------------------- | ------------------------------------------------------------------------------------------------ |
| `data`        | `TRow[]`                  | Source array to sort.                                                                            |
| `sort`        | `SortState \| undefined`  | Sort configuration. When `undefined`, the original array is returned unchanged (same reference). |
| `comparators` | `ColumnComparators<TRow>` | Optional map of column keys to custom `SortComparator<TRow>` functions.                          |

**Returns:** A sorted shallow copy (`[...data].sort(…)`), or the original array when `sort` is `undefined`.

**Default comparator:** Uses `String(a[key]).localeCompare(String(b[key]), undefined, { numeric: true, sensitivity: 'base' })` for natural, case-insensitive, numeric-aware ordering.

**`SortComparator<TRow>` signature:**

```ts
(a: TRow, b: TRow, direction: SortDirection) => number;
```

---

### `variantStyle(variant)`

**File:** `src/utils/colorVariants.ts`

Maps a `ColorVariant` name to an inline-style object containing `background` and `color` values. Useful for applying semantic color variants to cells or custom components.

```ts
variantStyle(variant: ColorVariant): { background: string; color: string }
```

#### Color mappings (`VARIANT_TOKENS`)

| Variant       | Background | Text Color | Theme  |
| ------------- | ---------- | ---------- | ------ |
| `'primary'`   | `#cfe2ff`  | `#084298`  | Blue   |
| `'secondary'` | `#e2d9f3`  | `#432874`  | Purple |
| `'tertiary'`  | `#d1ecf1`  | `#0c5460`  | Teal   |

`VARIANT_TOKENS` is the raw map exported for consumers who need to enumerate variants or build their own styled elements.

---

## Style System

### `injectStyles()`

**File:** `src/styles/inject.ts`

Injects the library's CSS into the document `<head>` at runtime by creating a `<style id="rtl-styles">` element. Both `Table` and `Pagination` call this on mount. The function is idempotent — subsequent calls are no-ops. Safe in SSR environments (guards against `document` being undefined).

#### CSS Custom Properties (design tokens)

All visual properties are controlled via CSS custom properties, allowing themes to be applied via a parent element attribute or CSS overrides.

**Light mode (default):**

| Property                    | Value     | Role                          |
| --------------------------- | --------- | ----------------------------- |
| `--rtl-color-bg-header`     | `#ffffff` | Header cell background        |
| `--rtl-color-bg-row-hover`  | `#f8f9fa` | Row hover background          |
| `--rtl-color-border`        | `#dee2e6` | Cell/table borders            |
| `--rtl-color-text`          | `#212529` | Primary text                  |
| `--rtl-color-text-muted`    | `#6c757d` | Secondary/muted text          |
| `--rtl-color-icon-active`   | `#212529` | Sort icon when active         |
| `--rtl-color-icon-inactive` | `#ced4da` | Sort icon when inactive       |
| `--rtl-color-accent`        | `#0d6efd` | Focus rings and active states |
| `--rtl-color-btn-bg`        | `#ffffff` | Pagination button background  |
| `--rtl-cell-px`             | `12px`    | Cell horizontal padding       |
| `--rtl-cell-py`             | `8px`     | Cell vertical padding         |
| `--rtl-radius`              | `4px`     | Border radius                 |

**Dark mode:** Activated by `[data-rtl-theme="dark"]` attribute on a parent element, or automatically via `@media (prefers-color-scheme: dark)`. Uses a Catppuccin-inspired dark palette.

#### CSS Classes

| Class               | Element    | Description                               |
| ------------------- | ---------- | ----------------------------------------- |
| `.rtl-table`        | `<table>`  | Root table element                        |
| `.rtl-th`           | `<th>`     | Header cell                               |
| `.rtl-td`           | `<td>`     | Body cell                                 |
| `.rtl-th--sortable` | `<th>`     | Header with sort interaction              |
| `.rtl-th--sticky`   | `<th>`     | Sticky-positioned header cell             |
| `.rtl-sort-btn`     | `<button>` | Sort toggle button inside a header        |
| `.rtl-tr-clickable` | `<tr>`     | Body row with `onRowClick`                |
| `.rtl-skeleton`     | `<td>`     | Skeleton loading cell                     |
| `.rtl-td--empty`    | `<td>`     | Empty-state cell                          |
| `.rtl-pg`           | `<nav>`    | Pagination container                      |
| `.rtl-pg-btn`       | `<button>` | Pagination page/nav button                |
| `.rtl-pg-ellipsis`  | `<span>`   | Ellipsis placeholder between page numbers |
| `.rtl-pg-size`      | `<select>` | Page-size selector                        |

**Animation:** `@keyframes rtl-shimmer` — a 1.5 s fade-pulse applied to skeleton rows.

---

## TypeScript Types Reference

### `ColumnDef<TRow>`

Defines a single table column.

| Property          | Type                                                                      | Description                                                                                                                                     |
| ----------------- | ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `key`             | `string`                                                                  | Unique identifier for the column; used as a sort key.                                                                                           |
| `header`          | `ReactNode`                                                               | Default header content.                                                                                                                         |
| `renderHeader`    | `(ctx: HeaderCellContext<TRow>) => ReactNode`                             | Override for the header cell render. Receives sort context.                                                                                     |
| `render`          | `(row: TRow, rowIndex: number) => ReactNode`                              | Custom cell renderer. Defaults to `String(row[key])`.                                                                                           |
| `getCellProps`    | `(row: TRow, rowIndex: number) => TdHTMLAttributes<HTMLTableCellElement>` | Spreads extra attributes onto the `<td>`.                                                                                                       |
| `sortable`        | `boolean`                                                                 | Enables click-to-sort for this column.                                                                                                          |
| `align`           | `'left' \| 'center' \| 'right'`                                           | Text alignment; default `'left'`.                                                                                                               |
| `width`           | `string`                                                                  | CSS width for the column.                                                                                                                       |
| `cellClassName`   | `string`                                                                  | Extra CSS class on body `<td>` cells.                                                                                                           |
| `headerClassName` | `string`                                                                  | Extra CSS class on `<th>` header cells.                                                                                                         |
| `cellStyle`       | `CSSProperties`                                                           | Inline styles merged onto **both** the header `<th>` and body `<td>` cells. Prefer `headerClassName` / `cellClassName` when targeting only one. |

### `SortState`

```ts
{
  columnKey: string;
  direction: 'asc' | 'desc';
}
```

Describes the active sort: which column and in which direction.

### `SortDirection`

```ts
type SortDirection = 'asc' | 'desc';
```

### `HeaderCellContext<TRow>`

Passed to `ColumnDef.renderHeader`. Provides sort state scoped to the column.

| Property    | Type                         | Description                                        |
| ----------- | ---------------------------- | -------------------------------------------------- |
| `column`    | `ColumnDef<TRow>`            | The column definition itself.                      |
| `sortState` | `SortState \| undefined`     | Global sort state of the table.                    |
| `isSorted`  | `boolean`                    | `true` when this column is the active sort column. |
| `direction` | `SortDirection \| undefined` | Current direction for this column, or `undefined`. |

### `TableContextValue`

Exposed through `useTableContext()`.

| Property      | Type                     | Description                                     |
| ------------- | ------------------------ | ----------------------------------------------- |
| `sortState`   | `SortState \| undefined` | Active sort state of the table.                 |
| `isLoading`   | `boolean`                | Whether the table is in loading state.          |
| `columnCount` | `number`                 | Number of columns (for `colSpan` calculations). |

### `TableComponents<TRow>`

Allows replacing default structural sub-components.

| Key         | Prop type            | Description              |
| ----------- | -------------------- | ------------------------ |
| `Wrapper`   | `WrapperProps`       | Outer container `<div>`. |
| `HeaderRow` | `HeaderRowProps`     | `<tr>` inside `<thead>`. |
| `BodyRow`   | `BodyRowProps<TRow>` | `<tr>` inside `<tbody>`. |

### `WrapperProps`

Props received by the `Wrapper` component override. The default implementation renders an `overflow-x: auto` `<div>`.

| Property    | Type                  | Description                                   |
| ----------- | --------------------- | --------------------------------------------- |
| `className` | `string \| undefined` | Forwarded from `TableProps.wrapperClassName`. |
| `children`  | `ReactNode`           | Table content.                                |

### `HeaderRowProps`

Props received by the `HeaderRow` component override. The default implementation renders a plain `<tr>`.

| Property   | Type        | Description   |
| ---------- | ----------- | ------------- |
| `children` | `ReactNode` | Header cells. |

### `BodyRowProps<TRow>`

Props received by the `BodyRow` component override. The `row` and `rowIndex` props give custom implementations access to source data — useful for tooltips, drag handles, row menus, or conditional rendering. The default implementation renders `<tr {...htmlProps}>{children}</tr>`.

| Property    | Type                                  | Description                                                                                                                                                                                                                                             |
| ----------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `row`       | `TRow`                                | The source data object for this row.                                                                                                                                                                                                                    |
| `rowIndex`  | `number`                              | Zero-based index of this row in the `data` array.                                                                                                                                                                                                       |
| `children`  | `ReactNode`                           | Cell elements.                                                                                                                                                                                                                                          |
| `htmlProps` | `HTMLAttributes<HTMLTableRowElement>` | Merged HTML attributes for the underlying `<tr>`. Combines Table's internal click handler, keyboard navigation, and `className` with any attributes returned by `TableProps.getRowProps`. Always spread this onto the `<tr>` in custom implementations. |

### `ColorVariant`

```ts
type ColorVariant = 'primary' | 'secondary' | 'tertiary';
```

### `SortComparator<TRow>`

```ts
type SortComparator<TRow> = (a: TRow, b: TRow, direction: SortDirection) => number;
```

Return a negative number if `a` should appear before `b`, positive if after, or `0` for equal rows. Receiving the `direction` argument enables direction-independent logic — for example, always placing `null` values last regardless of which direction is active.

### `ColumnComparators<TRow>`

```ts
type ColumnComparators<TRow> = Partial<Record<string, SortComparator<TRow>>>;
```

A map from column `key` to a custom comparator for that column.
