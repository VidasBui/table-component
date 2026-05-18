# Decision Samples — Is This Library Right for Your Project?

This document provides concrete, runnable-style examples for each major feature of the library. Use them to evaluate whether the components and hooks fit your use case before adopting the library.

---

## What the library provides

| Export                            | Category  | Purpose                                         |
| --------------------------------- | --------- | ----------------------------------------------- |
| `<Table>`                         | Component | Sortable, customisable data table               |
| `<Pagination>`                    | Component | Page-navigation bar                             |
| `usePagination`                   | Hook      | Pagination state management                     |
| `useSorting`                      | Hook      | Column sort state + data sorting                |
| `useTableSort`                    | Hook      | Low-level toggle helper used by `<Table>`       |
| `useTableContext`                 | Hook      | Access table context from custom sub-components |
| `createColumns`                   | Utility   | Type-safe column definition helper              |
| `sortData`                        | Utility   | Standalone data-sorting function                |
| `variantStyle` / `VARIANT_TOKENS` | Utility   | CSS-in-JS colour helpers                        |

---

## 1. Basic Table

**When to choose this:** You have an array of objects and need a rendered HTML table with minimal setup.

```tsx
import { Table, createColumns } from 'your-lib';

type User = { id: number; name: string; email: string };

const columns = createColumns<User>([
  { key: 'id', header: 'ID' },
  { key: 'name', header: 'Name' },
  { key: 'email', header: 'Email' },
]);

const data: User[] = [
  { id: 1, name: 'Alice', email: 'alice@example.com' },
  { id: 2, name: 'Bob', email: 'bob@example.com' },
];

export function BasicTable() {
  return <Table columns={columns} data={data} />;
}
```

**What you get out of the box:** semantic `<table>` markup, `key` handling, empty-state message, loading skeleton.

---

## 2. Sortable Table (uncontrolled)

**When to choose this:** Sorting state lives inside the component — no external state management needed.

```tsx
import { Table, createColumns } from 'your-lib';

type Product = { sku: string; name: string; price: number; stock: number };

const columns = createColumns<Product>([
  { key: 'sku', header: 'SKU' },
  { key: 'name', header: 'Name', sortable: true },
  { key: 'price', header: 'Price', sortable: true, align: 'right' },
  { key: 'stock', header: 'Stock', sortable: true, align: 'right' },
]);

export function SortableTable({ products }: { products: Product[] }) {
  return <Table columns={columns} data={products} getRowKey={(row) => row.sku} />;
}
```

Clicking a sortable column header cycles: `asc → desc → unsorted`.

---

## 3. Sortable Table (controlled, server-side)

**When to choose this:** Sort changes must trigger an API call or be stored in a URL / global state.

```tsx
import { useState } from 'react';
import { Table, createColumns } from 'your-lib';
import type { SortState } from 'your-lib';

const columns = createColumns<Product>([
  { key: 'name', header: 'Name', sortable: true },
  { key: 'price', header: 'Price', sortable: true, align: 'right' },
]);

export function ServerSortTable() {
  const [sortState, setSortState] = useState<SortState | undefined>();

  function handleSortChange(next: SortState) {
    setSortState(next);
    // fetch('/api/products?sort=' + next.columnKey + '&dir=' + next.direction)
  }

  return (
    <Table
      columns={columns}
      data={products} // data already sorted by server
      sortState={sortState}
      onSortChange={handleSortChange}
    />
  );
}
```

---

## 4. Table with Loading & Empty States

**When to choose this:** You need visual feedback while data is fetching, or a friendly empty message.

```tsx
<Table
  columns={columns}
  data={[]}
  isLoading={isFetching}
  loadingRowCount={5}
  loadingMessage="Loading products…"
  emptyMessage={<span>No products match your filter.</span>}
/>
```

---

## 5. Table with Row Click and Custom Row Styling

**When to choose this:** You need interactive rows (navigation, selection highlight, conditional colours).

```tsx
<Table
  columns={columns}
  data={orders}
  onRowClick={(row) => navigate(`/orders/${row.id}`)}
  rowClassName={(row) => (row.status === 'overdue' ? 'row--danger' : undefined)}
  getRowProps={(row) => ({ 'aria-label': `Order ${row.id}` })}
/>
```

---

## 6. Table with Custom Cell Rendering

**When to choose this:** A column needs more than plain text — badges, links, icons, etc.

```tsx
const columns = createColumns<Order>([
  { key: 'id', header: 'Order #' },
  {
    key: 'status',
    header: 'Status',
    render: (row) => <span className={`badge badge--${row.status}`}>{row.status}</span>,
  },
  {
    key: 'total',
    header: 'Total',
    align: 'right',
    render: (row) => `$${row.total.toFixed(2)}`,
    cellStyle: { fontVariantNumeric: 'tabular-nums' },
  },
]);
```

---

## 7. Table with Fully Custom Sub-Components

**When to choose this:** Your design system requires specific wrappers, row elements, or accessibility roles that the default HTML elements cannot provide.

```tsx
import { Table, createColumns } from 'your-lib';
import type { TableComponents } from 'your-lib';

const components: TableComponents<User> = {
  Wrapper: ({ children, className }) => <div className={`card ${className}`}>{children}</div>,
  HeaderRow: ({ children }) => <tr className="thead-row">{children}</tr>,
  BodyRow: ({ children, htmlProps }) => (
    <tr className="tbody-row" {...htmlProps}>
      {children}
    </tr>
  ),
};

export function CustomTable({ data }: { data: User[] }) {
  return <Table columns={columns} data={data} components={components} />;
}
```

---

## 8. Pagination — standalone component

**When to choose this:** You already have paged data and only need the navigation UI.

```tsx
import { Pagination, usePagination } from 'your-lib';

export function UserList({ users }: { users: User[] }) {
  const pagination = usePagination({ totalItems: users.length, initialPageSize: 10 });
  const pageData = pagination.pageItems(users);

  return (
    <>
      <ul>
        {pageData.map((u) => (
          <li key={u.id}>{u.name}</li>
        ))}
      </ul>

      <Pagination pagination={pagination} showPageSizeSelector showItemCount />
    </>
  );
}
```

The `<Pagination>` component renders: previous / next buttons, page-number range with ellipsis, optional rows-per-page selector, and an item-count summary — all configurable via the `labels` prop.

---

## 9. Table + Pagination together

**When to choose this:** The most common scenario — a sortable, paged table.

```tsx
import { Table, Pagination, createColumns, usePagination, useSorting } from 'your-lib';

const columns = createColumns<Employee>([
  { key: 'name', header: 'Name', sortable: true },
  { key: 'department', header: 'Department', sortable: true },
  { key: 'salary', header: 'Salary', sortable: true, align: 'right' },
]);

export function EmployeeTable({ employees }: { employees: Employee[] }) {
  const { sortState, onSortChange, sortedData } = useSorting<Employee>();
  const sorted = sortedData(employees);

  const pagination = usePagination({ totalItems: sorted.length, initialPageSize: 25 });
  const pageData = pagination.pageItems(sorted);

  return (
    <>
      <Table
        columns={columns}
        data={pageData}
        sortState={sortState}
        onSortChange={onSortChange}
        getRowKey={(r) => r.id}
      />
      <Pagination pagination={pagination} showPageSizeSelector showItemCount />
    </>
  );
}
```

---

## 10. `useSorting` hook — standalone (no `<Table>`)

**When to choose this:** You manage your own table markup but want sort-state logic and data sorting handled for you.

```tsx
import { useSorting } from 'your-lib';

export function MyCustomTable({ rows }: { rows: Product[] }) {
  const { sortState, onSortChange, sortedData, clearSort } = useSorting<Product>();
  const displayed = sortedData(rows);

  return (
    <table>
      <thead>
        <tr>
          {['name', 'price', 'stock'].map((key) => (
            <th key={key} onClick={() => onSortChange({ columnKey: key, direction: 'asc' })}>
              {key}{' '}
              {sortState?.columnKey === key ? (sortState.direction === 'asc' ? '▲' : '▼') : ''}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {displayed.map((row, i) => (
          <tr key={i}>
            <td>{row.name}</td>
            <td>{row.price}</td>
            <td>{row.stock}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
```

---

## 11. `useSorting` with custom comparators

**When to choose this:** Default string/numeric comparison is not enough — e.g. enum priority fields, date strings, locale-specific text.

```tsx
import { useSorting } from 'your-lib';
import type { ColumnComparators } from 'your-lib';

const STATUS_ORDER = { active: 0, pending: 1, inactive: 2 };

const comparators: ColumnComparators<User> = {
  status: (a, b, dir) => {
    const diff = STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
    return dir === 'asc' ? diff : -diff;
  },
  createdAt: (a, b, dir) => {
    const diff = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    return dir === 'asc' ? diff : -diff;
  },
};

const { sortedData } = useSorting<User>({ comparators });
```

---

## 12. `sortData` utility — outside React

**When to choose this:** You need to sort data in a non-React context (Node.js scripts, unit tests, Storybook args).

```ts
import { sortData } from 'your-lib';

const sorted = sortData(products, { columnKey: 'price', direction: 'desc' });
```

---

## 13. `usePagination` — controlled mode (URL-driven)

**When to choose this:** Page and page-size must be synchronised with URL query params or an external store.

```tsx
import { useSearchParams } from 'react-router-dom';
import { usePagination } from 'your-lib';

export function SearchResults({ totalItems }: { totalItems: number }) {
  const [params, setParams] = useSearchParams();
  const page = Number(params.get('page') ?? 1);
  const pageSize = Number(params.get('size') ?? 25);

  const pagination = usePagination({
    totalItems,
    page,
    pageSize,
    onPageChange: (p) =>
      setParams((prev) => {
        prev.set('page', String(p));
        return prev;
      }),
    onPageSizeChange: (s) =>
      setParams((prev) => {
        prev.set('size', String(s));
        return prev;
      }),
  });

  // …
}
```

---

## 14. Colour variants

**When to choose this:** You want consistent badge/chip colours that follow the library's token system.

```tsx
import { variantStyle, VARIANT_TOKENS } from 'your-lib';
import type { ColorVariant } from 'your-lib';

function Badge({ variant, label }: { variant: ColorVariant; label: string }) {
  return (
    <span style={{ ...variantStyle(variant), padding: '2px 8px', borderRadius: 4 }}>{label}</span>
  );
}

// Available variants: 'primary' | 'secondary' | 'tertiary'
// Tokens: VARIANT_TOKENS.primary  → { background: '#cfe2ff', color: '#084298' }
//         VARIANT_TOKENS.secondary → { background: '#e2d9f3', color: '#432874' }
//         VARIANT_TOKENS.tertiary  → { background: '#d1ecf1', color: '#0c5460' }
```

---

## 15. Accessing table state from a child component

**When to choose this:** A custom cell or toolbar inside the table tree needs to know the current sort state or loading status without prop drilling.

```tsx
import { useTableContext } from 'your-lib';

function SortIndicator() {
  const { sortState, isLoading, columnCount } = useTableContext();
  if (isLoading) return <span>Loading…</span>;
  if (!sortState) return null;
  return (
    <small>
      Sorted by {sortState.columnKey} ({sortState.direction})
    </small>
  );
}
```

---

## Decision checklist

| Requirement                                     | Supported                                            |
| ----------------------------------------------- | ---------------------------------------------------- |
| Render a typed data table with custom columns   | ✅                                                   |
| Client-side column sorting (uncontrolled)       | ✅                                                   |
| Server-side / controlled sorting                | ✅                                                   |
| Custom sort comparators per column              | ✅                                                   |
| Loading skeleton rows                           | ✅                                                   |
| Empty-state message                             | ✅                                                   |
| Row click handler                               | ✅                                                   |
| Conditional row class names                     | ✅                                                   |
| Custom cell rendering (JSX)                     | ✅                                                   |
| Fully replaceable sub-components (Wrapper, Row) | ✅                                                   |
| Pagination UI with ellipsis, page-size selector | ✅                                                   |
| Controlled pagination (URL / external state)    | ✅                                                   |
| Standalone sort / pagination hooks              | ✅                                                   |
| Framework-agnostic sort utility                 | ✅                                                   |
| TypeScript generics throughout                  | ✅                                                   |
| SSR / Next.js App Router                        | ⚠️ Client components only (`useState`/`useCallback`) |
| Built-in filtering                              | ❌ Implement in your own layer                       |
| Built-in column resizing / reordering           | ❌ Not included                                      |
| Virtual scrolling for very large lists          | ❌ Not included                                      |
