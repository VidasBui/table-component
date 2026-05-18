# Code Examples with Comments

Annotated examples covering the main features of `react-table-lib`.
Each block explains **setup**, **execution flow**, and **expected result**.

---

## 1. Defining Columns with `createColumns`

```tsx
import { createColumns } from 'react-table-lib';

// ── SETUP ───────────────────────────────────────────────────────────────────
// Define the shape of a data row as a TypeScript interface.
// All column definitions will be typed against this interface.
interface Employee {
  id: number;
  name: string;
  department: string;
  salary: number;
  active: boolean;
}

// createColumns<Employee>([...]) is a zero-runtime-cost identity function.
// Its only purpose is to let TypeScript infer `TRow = Employee` automatically,
// so you do NOT need to annotate the array as `ColumnDef<Employee>[]` manually.
const columns = createColumns<Employee>([
  // Simplest column — renders String(row.id) in every cell.
  { key: 'id', header: '#', sortable: true },

  // sortable: true adds a click handler and a sort-direction icon to the header.
  { key: 'name', header: 'Name', sortable: true },

  // render() receives the full row and returns any ReactNode.
  // Used here to format the number as a USD currency string.
  {
    key: 'salary',
    header: 'Salary',
    sortable: true,
    align: 'right', // ← right-aligns <th> and <td>
    render: (row) =>
      new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(row.salary), // RESULT: "$95,000.00" in the cell
  },

  // Columns don't have to map to a data key — render can return arbitrary JSX.
  {
    key: 'active',
    header: 'Status',
    render: (row) => (
      <span style={{ color: row.active ? 'green' : 'red' }}>
        {row.active ? 'Active' : 'Inactive'}
      </span>
    ),
  },

  // ── Static column styling ─────────────────────────────────────────────────
  // cellStyle       → inline styles merged onto both <th> and <td>
  // cellClassName   → CSS class applied to every body <td> in this column
  // headerClassName → CSS class on the <th>; falls back to cellClassName if omitted
  {
    key: 'department',
    header: 'Department',
    cellStyle: { fontStyle: 'italic' }, // applied to both header and body cells
    cellClassName: 'col-dept', // target for column-level CSS rules
    headerClassName: 'col-dept col-dept--hdr', // separate class on the <th> only
  },
]);
// RESULT: `columns` is ColumnDef<Employee>[] — fully type-safe, zero overhead.
```

---

## 2. Minimal Table

```tsx
import { Table } from 'react-table-lib';

// ── SETUP ───────────────────────────────────────────────────────────────────
// `columns` and `data` are the only required props.
// `getRowKey` is strongly recommended to give React stable keys for diffing.

function MinimalTable() {
  return (
    <Table
      columns={columns} // ColumnDef<Employee>[] defined above
      data={EMPLOYEES} // Employee[] — the full dataset
      getRowKey={(row) => row.id} // unique key per row; avoids index-as-key
      caption="Employee list" // rendered as <caption> (screen-reader friendly)
    />
  );
  // RESULT: an unsorted, unpaginated table with a header row and one <tr> per employee.
}
```

---

## 3. Uncontrolled Sorting with `useSorting`

```tsx
import { useSorting, Table, createColumns } from 'react-table-lib';
import type { SortComparator } from 'react-table-lib';

// ── SETUP ───────────────────────────────────────────────────────────────────
// useSorting manages sort state internally — no useState needed in the parent.
// Best for pure client-side tables that don't share sort state with other components.

// Comparators are plain functions — define them outside the component so they
// are not re-created on every render. The explicit SortComparator<Employee>
// type documents intent and makes the function unit-testable in isolation.
// Null guards run before the direction flip so nulls always sink to the bottom
// regardless of sort direction. The same pattern applies to date columns
// (compare timestamps numerically instead of converting to strings).
const salaryComparator: SortComparator<Employee> = (a, b, dir) => {
  if (a.salary == null) return 1; // null/undefined → push to end
  if (b.salary == null) return -1;
  const cmp = a.salary - b.salary; // numeric diff, not string comparison
  return dir === 'asc' ? cmp : -cmp; // flip sign for descending
};

function UncontrolledSortDemo() {
  const sorting = useSorting<Employee>({
    // Per-column overrides; unlisted columns use the default locale comparator.
    comparators: {
      salary: salaryComparator, // key must match ColumnDef.key exactly
    },
  });

  // ── EXECUTION FLOW ────────────────────────────────────────────────────────
  // 1. `sorting.sortedData(EMPLOYEES)` returns a sorted copy of the array
  //    (or the original reference when unsorted — zero allocation).
  // 2. `sorting.sortState` holds { columnKey, direction } or undefined.
  // 3. `sorting.onSortChange` is the handler wired to <Table onSortChange>.
  //    Clicking a sortable header cycles: unsorted → asc → desc → unsorted.

  return (
    <Table
      columns={columns}
      data={sorting.sortedData(EMPLOYEES)} // pass the sorted slice to Table
      getRowKey={(row) => row.id}
      sortState={sorting.sortState} // drives the active sort icon in headers
      onSortChange={sorting.onSortChange} // Table calls this on header click
    />
  );
  // RESULT: clicking "Salary" sorts employees cheapest-first (asc), clicking again
  // sorts most-expensive-first (desc), a third click clears the sort.
}
```

---

## 4. Controlled Sorting (URL / Server-side)

```tsx
import { useState } from 'react';
import { useSorting, Table } from 'react-table-lib';
import type { SortState } from 'react-table-lib';

// ── SETUP ───────────────────────────────────────────────────────────────────
// Controlled mode — you own the sort state (e.g. synced to URL search params).
// useSorting calls your onSortChange instead of updating internal state.

function ControlledSortDemo() {
  // External state source; could be URL params, Redux, Zustand, etc.
  const [sortState, setSortState] = useState<SortState | undefined>(undefined);

  const sorting = useSorting<Employee>({
    sortState, // ← hand your state IN to make it controlled
    onSortChange: setSortState, // ← useSorting calls this when the user clicks
  });

  // ── EXECUTION FLOW ────────────────────────────────────────────────────────
  // User clicks a header → Table fires onSortChange(next) → useSorting calls
  // your onSortChange(next) → setSortState(next) → React re-renders →
  // sorting.sortedData(EMPLOYEES) returns a freshly sorted copy.

  return (
    <>
      {/* Optional UI to inspect or reset sort */}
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
  // RESULT: sort state is externally owned — refreshing the page can restore it
  // if you serialize sortState into the URL (e.g. ?sort=salary&dir=asc).
}
```

---

## 5. Pagination with `usePagination` and `<Pagination>`

```tsx
import { usePagination, Pagination, Table } from 'react-table-lib';

// ── SETUP ───────────────────────────────────────────────────────────────────
// usePagination is the state engine; <Pagination> is the UI renderer.
// They are deliberately separate so you can use the hook without the component.

function PaginatedTable() {
  const pagination = usePagination({
    totalItems: EMPLOYEES.length, // total count drives totalPages calculation
    pageSizeOptions: [5, 10, 25], // choices offered in the page-size selector
    initialPage: 1, // start on page 1 (default; explicit here for clarity)
    initialPageSize: 5, // show 5 rows per page initially
  });

  // ── EXECUTION FLOW ────────────────────────────────────────────────────────
  // 1. `pagination.pageItems(EMPLOYEES)` slices the full array:
  //    page 1 → [0..4], page 2 → [5..9], etc.
  // 2. <Pagination> renders Prev/Next buttons and the page-size selector.
  // 3. Clicking Next calls pagination.nextPage() → internal page increments →
  //    React re-renders → pageItems returns the next slice.

  return (
    <>
      <Table
        columns={columns}
        data={pagination.pageItems(EMPLOYEES)} // only the current page's rows
        getRowKey={(row) => row.id}
      />

      <Pagination
        pagination={pagination} // pass the whole hook result
        showPageSizeSelector // renders the rows-per-page <select>
        showItemCount // renders "1–5 of 15"
        labels={{ rowsPerPage: 'Per page:' }} // override any label text
      />
    </>
  );
  // RESULT: table shows 5 rows; navigation controls appear below it.
  // Changing page size resets to page 1 automatically.
}
```

---

## 6. Controlled Pagination (URL / Server-side)

```tsx
import { useState } from 'react';
import { usePagination, Pagination, Table } from 'react-table-lib';

// ── SETUP ───────────────────────────────────────────────────────────────────
// Controlled mode — you own page and pageSize state externally.
// Required when syncing to URL params, a store, or server-side queries
// so that back-navigation restores the exact same page and page size.

function ControlledPaginationDemo() {
  // External state — could live in URL search params, Redux, Zustand, etc.
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const pagination = usePagination({
    totalItems: EMPLOYEES.length,
    pageSizeOptions: [5, 10, 25],

    // ── Controlled page ──────────────────────────────────────────────────
    page, // hand your state IN → makes this field controlled
    onPageChange: setPage, // usePagination calls this instead of updating internally

    // ── Controlled page size ─────────────────────────────────────────────
    pageSize,
    onPageSizeChange: (size) => {
      setPageSize(size);
      setPage(1); // your responsibility in controlled mode — reset page on size change
    },
  });

  // ── EXECUTION FLOW ────────────────────────────────────────────────────────
  // User clicks Next → <Pagination> calls pagination.nextPage() →
  // usePagination fires onPageChange(2) → setPage(2) → React re-renders →
  // pageItems slices EMPLOYEES starting at index 5.

  return (
    <>
      <Table columns={columns} data={pagination.pageItems(EMPLOYEES)} getRowKey={(row) => row.id} />
      <Pagination pagination={pagination} showPageSizeSelector />
    </>
  );
  // RESULT: page and pageSize live in your state — serialise them to the URL
  // (?page=2&size=10) and restore on mount for bookmarkable list views.
}
```

---

## 7. Sorting + Pagination Combined

```tsx
import { useSorting, usePagination, Pagination, Table } from 'react-table-lib';

// ── SETUP ───────────────────────────────────────────────────────────────────
// Critical ordering rule:
//   SORT first → PAGINATE second
// If you paginate first and then sort, each page sorts independently
// instead of the full dataset sorting before slicing.

function SortedPaginatedTable() {
  const sorting = useSorting<Employee>();

  const pagination = usePagination({
    totalItems: EMPLOYEES.length, // always the full dataset length, not page length
    initialPageSize: 5,
  });

  // ── EXECUTION FLOW ────────────────────────────────────────────────────────
  // sortedData(EMPLOYEES)        → full sorted array (or original ref if unsorted)
  // pageItems(sortedArray)       → slice [0..4] for page 1
  // Table renders only that slice
  const sortedAll = sorting.sortedData(EMPLOYEES); // step 1: sort entire dataset
  const pageData = pagination.pageItems(sortedAll); // step 2: slice to current page

  return (
    <>
      <Table
        columns={columns}
        data={pageData}
        getRowKey={(row) => row.id}
        sortState={sorting.sortState}
        onSortChange={(next) => {
          sorting.onSortChange(next);
          pagination.goToPage(1); // reset to page 1 whenever sort changes
        }}
      />
      <Pagination pagination={pagination} showPageSizeSelector />
    </>
  );
  // RESULT: sorting re-ranks the full 15-row dataset; pagination then shows
  // the first 5 of the newly sorted order.
}
```

---

## 8. Loading State and Empty State

```tsx
import { useState, useEffect } from 'react';
import { Table } from 'react-table-lib';

// ── SETUP ───────────────────────────────────────────────────────────────────
// isLoading replaces data rows with animated placeholder cells.
// The table keeps its column structure visible during the fetch.

function LoadingDemo() {
  const [data, setData] = useState<Employee[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate an async fetch
    fetchEmployees().then((rows) => {
      setData(rows);
      setIsLoading(false); // flip flag once data arrives
    });
  }, []);

  return (
    <Table
      columns={columns}
      data={data}
      getRowKey={(row) => row.id}
      isLoading={isLoading} // true  → render skeleton rows instead of data
      skeletonRowCount={5} // how many placeholder rows to show
      loadingMessage="Loading employees…" // announced to screen readers via aria-live
      // emptyMessage: shown when data is [] and isLoading is false.
      // Accepts any ReactNode — use it for icons, links, or call-to-action UI.
      emptyMessage={
        <span style={{ color: '#6c757d' }}>
          No employees found. <a href="/add">Add one</a>
        </span>
      }
    />
  );
  // RESULT: while isLoading is true, 5 shimmering placeholder rows appear.
  // Once isLoading is false, real rows render — or emptyMessage if data is [].
}
```

---

## 9. Row Click Handler

```tsx
import { Table } from 'react-table-lib';

// ── SETUP ───────────────────────────────────────────────────────────────────
// onRowClick makes rows interactive. The Table automatically applies:
//   - pointer cursor
//   - hover highlight styles
//   - keyboard activation (Enter / Space) for accessibility

function ClickableRows() {
  return (
    <Table
      columns={columns}
      data={EMPLOYEES}
      getRowKey={(row) => row.id}
      onRowClick={(row) => {
        // `row` is typed as Employee — full type safety here
        console.log('Selected:', row.name); // RESULT: logs the clicked employee's name
        // navigate() is from useNavigate() (React Router) or any router of your choice
        navigate(`/employees/${row.id}`);
      }}
      // rowClassName: returns a CSS class string for the <tr>.
      // Simpler than getRowProps when you only need a class (no data-* or event handlers).
      rowClassName={(row) => (!row.active ? 'row--inactive' : undefined)}
      // getRowProps merges extra HTML attributes onto every <tr>
      getRowProps={(row) => ({
        title: `View ${row.name}'s profile`, // tooltip on hover
        'data-testid': `row-${row.id}`, // useful in tests
      })}
    />
  );
  // RESULT: inactive employees get the 'row--inactive' CSS class for styling;
  // every row is focusable and activatable with keyboard — Enter/Space fires onRowClick.
}
```

---

## 10. Custom Cell and Header Rendering

```tsx
import { createColumns } from 'react-table-lib';

// ── SETUP ───────────────────────────────────────────────────────────────────
// renderHeader receives HeaderCellContext with the column's live sort state.
// Use it for dynamic headers: badges, filter inputs, custom sort icons.

const richColumns = createColumns<Employee>([
  {
    key: 'name',
    header: 'Name', // fallback plain text (used in screen-reader caption)
    sortable: true,
    // renderHeader overrides `header` in the DOM when provided
    renderHeader: ({ isSorted, direction }) => (
      <span style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
        Name
        {/* Only render the badge when this column is the active sort column */}
        {isSorted && (
          <span style={{ fontSize: '0.7rem', opacity: 0.6 }}>
            {direction === 'asc' ? '↑' : '↓'}
          </span>
        )}
      </span>
    ),
  },
  {
    key: 'salary',
    header: 'Salary',
    sortable: true,
    align: 'right',
    render: (row) =>
      // `render` receives the full typed row — access any field freely
      new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(row.salary),
    // getCellProps adds per-cell HTML attributes derived from the row data
    getCellProps: (row) => ({
      style: { color: row.salary > 100_000 ? '#155724' : 'inherit' }, // green for high earners
      'data-value': row.salary, // raw value for tests or tooltips
    }),
  },
]);
// RESULT: Name header shows a small arrow only when that column is being sorted;
// Salary cells are colored green for employees earning over $100 000.
```

---

## 11. Component Overrides (`components` prop)

```tsx
import { Table } from 'react-table-lib';
import type { WrapperProps, BodyRowProps } from 'react-table-lib';

// ── SETUP ───────────────────────────────────────────────────────────────────
// Replace any structural sub-component without re-implementing the whole Table.
// Common use-cases: custom scroll containers, drag-and-drop rows, virtual lists.

// Custom wrapper adds a named CSS class for styling the scroll container
function ScrollWrapper({ className, children }: WrapperProps) {
  return (
    // The Table's internal `position: relative; overflow-x: auto` is provided
    // by this wrapper — your replacement must maintain overflow behaviour.
    <div className={['my-table-wrapper', className].filter(Boolean).join(' ')}>{children}</div>
  );
}

// Custom body row highlights the active (selected) row
function SelectableRow<TRow extends Employee>({ row, htmlProps, children }: BodyRowProps<TRow>) {
  // htmlProps carries internal Table attributes (onClick, onKeyDown, aria-*)
  // Spread it last so Table's handlers are never accidentally dropped.
  return (
    <tr {...htmlProps} style={{ background: row.active ? '#f0fff4' : 'inherit' }}>
      {children}
    </tr>
  );
}

function CustomComponentsDemo() {
  return (
    <Table
      columns={columns}
      data={EMPLOYEES}
      getRowKey={(row) => row.id}
      components={{
        Wrapper: ScrollWrapper, // replaces the outer <div>
        BodyRow: SelectableRow, // replaces every data <tr>
        // HeaderRow is not overridden — falls back to the default
      }}
    />
  );
  // RESULT: active employees get a green row background; the wrapper uses
  // your custom CSS class. All sorting, keyboard nav, and ARIA remain intact.
}
```

---

## 12. `useTableContext` — Satellite Components

```tsx
import { useTableContext, Table } from 'react-table-lib';

// ── SETUP ───────────────────────────────────────────────────────────────────
// useTableContext reads a parent <Table>'s runtime state from anywhere in the
// render tree — no prop drilling required.
// Throws if called outside a <Table> subtree.

function SortStatusBar() {
  // ── EXECUTION FLOW ──────────────────────────────────────────────────────
  // 1. useTableContext() reads from TableContext (provided by the nearest <Table>).
  // 2. Every time the sort state changes, this component re-renders automatically.
  const { sortState, isLoading } = useTableContext();

  if (isLoading) return <p>Loading…</p>;
  if (!sortState) return <p>Not sorted</p>;

  // RESULT: renders "Sorted by name (asc)" while that column is active.
  return (
    <p>
      Sorted by <strong>{sortState.columnKey}</strong> ({sortState.direction})
    </p>
  );
}

function TableWithStatusBar() {
  return (
    // SortStatusBar must be a descendant of (or placed inside) a <Table>.
    <Table columns={columns} data={EMPLOYEES} getRowKey={(r) => r.id}>
      {/* children are rendered inside the Table's context provider */}
      <SortStatusBar />
    </Table>
  );
}
```

---

## 13. Standalone `sortData` Utility

```tsx
import { sortData } from 'react-table-lib';

// ── SETUP ───────────────────────────────────────────────────────────────────
// sortData is the pure sort function used internally by useSorting.
// Use it directly when you need sorting outside a React component:
// memoised selectors, server-response post-processing, test helpers, etc.

const employees: Employee[] = [
  { id: 1, name: 'Carol White', department: 'Engineering', salary: 102000, active: false },
  { id: 2, name: 'Alice Johnson', department: 'Engineering', salary: 95000, active: true },
  { id: 3, name: 'Bob Smith', department: 'Design', salary: 82000, active: true },
];

// ── EXECUTION FLOW ────────────────────────────────────────────────────────
// Pass the array, a SortState, and optional per-column comparators.
// Returns a SORTED COPY — the original array is never mutated.
const sorted = sortData(
  employees,
  { columnKey: 'name', direction: 'asc' }, // sort by name ascending
  {
    // Optional: numeric comparator for salary column
    salary: (a, b, dir) => {
      const cmp = a.salary - b.salary;
      return dir === 'asc' ? cmp : -cmp;
    },
  },
);
// RESULT: sorted = [Alice Johnson, Bob Smith, Carol White]
// (alphabetical ascending; the salary comparator is registered but not active here)

// When sort is undefined, the original array reference is returned unchanged:
const unchanged = sortData(employees, undefined);
// RESULT: unchanged === employees  (no copy, no allocation)
```
