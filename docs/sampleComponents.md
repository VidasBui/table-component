## Sample Components — Quick Start

This page gives small, copy-pasteable examples to get started with the `Table`, `Pagination`, and related hooks.

### 1) Basic Table

```tsx
import React from 'react';
import { Table } from '../src/components/Table';
import { createColumns } from '../src/utils/createColumns';

type Person = { id: string; name: string; age: number };

const columns = createColumns<Person>([
  { key: 'id', header: 'ID' },
  { key: 'name', header: 'Name', sortable: true },
  { key: 'age', header: 'Age', sortable: true, align: 'right' },
]);

const data: Person[] = [
  { id: '1', name: 'Alice', age: 30 },
  { id: '2', name: 'Bob', age: 25 },
];

export default function BasicTable() {
  return <Table columns={columns} data={data} getRowKey={(r) => r.id} />;
}
```

### 2) Client-side Sorting (useSorting)

```tsx
import { useSorting } from '../src/hooks/useSorting';

function SortedTable() {
  const sorting = useSorting<Person>();
  // Pass sortedData to Table and wire sort state/handler to enable header clicks
  return (
    <Table
      columns={columns}
      data={sorting.sortedData(data)}
      sortState={sorting.sortState}
      onSortChange={sorting.onSortChange}
      getRowKey={(r) => r.id}
    />
  );
}
```

### 3) Pagination (usePagination + Pagination)

```tsx
import { usePagination } from '../src/hooks/usePagination';
import { Pagination } from '../src/components/Pagination';

function PaginatedTable() {
  const pagination = usePagination({ totalItems: data.length, initialPageSize: 5 });

  return (
    <>
      <Table columns={columns} data={pagination.pageItems(data)} getRowKey={(r) => r.id} />
      <Pagination pagination={pagination} showPageSizeSelector />
    </>
  );
}
```

### 4) Combined: Sorting + Pagination

```tsx
function SortedAndPaginated() {
  const sorting = useSorting<Person>();
  const pagination = usePagination({ totalItems: data.length, initialPageSize: 5 });

  // Apply sorting first, then paginate the sorted result
  const pageData = pagination.pageItems(sorting.sortedData(data));

  return (
    <>
      <Table
        columns={columns}
        data={pageData}
        sortState={sorting.sortState}
        onSortChange={sorting.onSortChange}
        getRowKey={(r) => r.id}
      />
      <Pagination pagination={pagination} />
    </>
  );
}
```

### 5) Custom Cell Render + Row Click

```tsx
const columns = createColumns<Person>([
  { key: 'id', header: 'ID' },
  { key: 'name', header: 'Name', sortable: true },
  {
    key: 'age',
    header: 'Age',
    align: 'right',
    // Custom renderer — receives the full row object
    render: (row) => <strong>{row.age} yrs</strong>,
  },
]);

function ClickableTable() {
  return (
    <Table
      columns={columns}
      data={data}
      getRowKey={(r) => r.id}
      onRowClick={(row) => alert(`Clicked: ${row.name}`)}
    />
  );
}
```

### 6) Loading Skeleton + Empty Message

```tsx
function LoadingTable({ isFetching }: { isFetching: boolean }) {
  return (
    <Table
      columns={columns}
      data={isFetching ? [] : data}
      getRowKey={(r) => r.id}
      isLoading={isFetching}
      loadingRowCount={4}
      emptyMessage={<span>No people found. Try a different search.</span>}
      caption="People list"
    />
  );
}
```

### 7) Custom Sort Comparator (numeric)

By default columns are sorted with a locale-aware string comparator. Override it per column to handle numbers or dates correctly.

```tsx
const sorting = useSorting<Person>({
  comparators: {
    // numeric comparator — avoids '10' sorting before '9'
    age: (a, b, dir) => (a.age - b.age) * (dir === 'asc' ? 1 : -1),
  },
});
```

### 8) Server-Side Sorting + Pagination (controlled mode)

```tsx
import { useState } from 'react';
import type { SortState } from '../src/components/Table/Table.types';

function ServerTable() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sort, setSort] = useState<SortState | undefined>();

  // In a real app, serverData and serverTotal come from an API call keyed on
  // { page, pageSize, sort }
  const { serverData, serverTotal } = useServerFetch({ page, pageSize, sort });

  const pagination = usePagination({
    totalItems: serverTotal,
    page,
    onPageChange: setPage,
    pageSize,
    onPageSizeChange: (size) => {
      setPageSize(size);
      setPage(1);
    },
  });

  const sorting = useSorting<Person>({
    sortState: sort,
    onSortChange: setSort,
  });

  return (
    <>
      {/* Data comes from the server pre-sorted/pre-paged — skip pageItems/sortedData */}
      <Table
        columns={columns}
        data={serverData}
        sortState={sorting.sortState}
        onSortChange={sorting.onSortChange}
        getRowKey={(r) => r.id}
      />
      <Pagination pagination={pagination} showPageSizeSelector />
    </>
  );
}
```

### 9) Row Highlighting with variantStyle

`variantStyle` returns inline CSS (`background` + `color`) matching the library's built-in colour tokens.

```tsx
import { variantStyle } from '../src/utils/colorVariants';

const columns = createColumns<Person>([
  { key: 'name', header: 'Name' },
  { key: 'age', header: 'Age' },
]);

function HighlightedTable() {
  return (
    <Table
      columns={columns}
      data={data}
      getRowKey={(r) => r.id}
      getRowProps={(row) => ({
        style: row.age >= 30 ? variantStyle('primary') : undefined,
      })}
    />
  );
}
```

### 10) useTableContext — Satellite Toolbar

`useTableContext` exposes the table's runtime state (sort, loading, column count) to **any component rendered inside** `<Table>`. Use it to build toolbars, export buttons, or status indicators without prop drilling.

```tsx
import { useTableContext } from '../src/components/Table';

function SortStatus() {
  const { sortState, isLoading } = useTableContext();
  if (isLoading) return <span>Loading…</span>;
  if (!sortState) return <span>Unsorted</span>;
  return (
    <span>
      Sorted by <b>{sortState.columnKey}</b> ({sortState.direction})
    </span>
  );
}

// Render SortStatus inside the table via the Wrapper override so it has context
function TableWithToolbar() {
  function Wrapper({ children }: { children: React.ReactNode; className?: string }) {
    return (
      <div>
        <SortStatus />
        <div style={{ overflowX: 'auto' }}>{children}</div>
      </div>
    );
  }

  return <Table columns={columns} data={data} getRowKey={(r) => r.id} components={{ Wrapper }} />;
}
```

### 11) Custom Pagination Labels (i18n)

```tsx
<Pagination
  pagination={pagination}
  labels={{
    previous: '← Back',
    next: 'Forward →',
    rowsPerPage: 'Per page:',
    navigationLabel: 'Table navigation',
  }}
/>
```

### 12) Tips

- `createColumns<TRow>(...)` gives you full TypeScript inference on column definitions — prefer it over annotating the array manually.
- Sort order cycles: **unsorted → asc → desc → unsorted** when using `useSorting`. The `<Table>` alone only cycles asc ↔ desc.
- Always pair `isLoading={true}` with an empty `data={[]}` while fetching so skeleton rows appear immediately.
- For server-side scenarios, skip `pageItems()` and `sortedData()` — pass the raw server page directly to `data`.
- `getRowKey` is strongly recommended for performance; it falls back to the array index only when omitted.
