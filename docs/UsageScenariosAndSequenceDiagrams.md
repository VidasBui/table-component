# Usage Scenarios & Sequence Diagrams

---

## Scenario 1 — Uncontrolled Sorting with `useSorting`

The hook manages sort state internally. The consumer passes `sortState` and
`onSortChange` to `<Table>` and feeds `sorting.sortedData(data)` as the data prop.
Sort cycles: **unsorted → asc → desc → unsorted** on repeated header clicks.

```mermaid
sequenceDiagram
    participant Consumer
    participant useSorting
    participant Table

    Consumer->>useSorting: useSorting({ comparators? })
    useSorting-->>Consumer: { sortState, onSortChange, sortedData, isSorted, clearSort }

    Consumer->>Table: <Table columns data={sortedData(rows)} sortState onSortChange />

    Note over Table: User clicks a sortable column header

    Table->>Consumer: onSortChange({ columnKey, direction: 'asc' })
    Consumer->>useSorting: onSortChange({ columnKey, direction: 'asc' })
    useSorting-->>Consumer: sortState updated → { columnKey, direction: 'asc' }
    Consumer->>Table: re-render: data={sortedData(rows)} sortState={...}
    Table-->>Consumer: renders sorted rows

    Note over Table: User clicks same header again

    Table->>Consumer: onSortChange({ columnKey, direction: 'desc' })
    Consumer->>useSorting: onSortChange({ columnKey, direction: 'desc' })
    useSorting-->>Consumer: sortState → { columnKey, direction: 'desc' }
    Consumer->>Table: re-render with desc-sorted data

    Note over Table: User clicks same header a third time

    Table->>Consumer: onSortChange (cleared)
    Consumer->>useSorting: onSortChange → clears to undefined
    useSorting-->>Consumer: sortState → undefined
    Consumer->>Table: re-render with original unsorted data
```

---

## Scenario 2 — Uncontrolled Pagination with `usePagination` + `<Pagination>`

`usePagination` holds page and pageSize state. `pageItems()` slices the full
dataset to the current page. `<Pagination>` renders controls and drives the hook.

```mermaid
sequenceDiagram
    participant Consumer
    participant usePagination
    participant Pagination
    participant Table

    Consumer->>usePagination: usePagination({ totalItems: rows.length })
    usePagination-->>Consumer: { page, pageSize, totalPages, pageItems, nextPage, prevPage, ... }

    Consumer->>Table: <Table data={pageItems(rows)} columns />
    Consumer->>Pagination: <Pagination pagination={result} showPageSizeSelector />

    Note over Pagination: User clicks "Next" button

    Pagination->>usePagination: nextPage()
    usePagination-->>Consumer: page increments (e.g. 1 → 2)
    Consumer->>Table: re-render: data={pageItems(rows)} — new slice
    Consumer->>Pagination: re-render: updated page indicators

    Note over Pagination: User changes rows-per-page selector

    Pagination->>usePagination: setPageSize(25)
    usePagination-->>Consumer: pageSize=25, page reset to 1
    Consumer->>Table: re-render: data={pageItems(rows)} — larger slice
    Consumer->>Pagination: re-render: updated page count
```

---

## Scenario 3 — Combined Sorting + Pagination

Sort is applied first, then the sorted result is sliced to the current page.
Changing the sort resets pagination to page 1.

```mermaid
sequenceDiagram
    participant Consumer
    participant useSorting
    participant usePagination
    participant Table
    participant Pagination

    Consumer->>useSorting: useSorting()
    Consumer->>usePagination: usePagination({ totalItems: rows.length })

    Consumer->>Table: <Table data={pageItems(sortedData(rows))} sortState onSortChange />
    Consumer->>Pagination: <Pagination pagination={pagination} />

    Note over Table: User clicks a column header to sort

    Table->>Consumer: onSortChange({ columnKey, direction: 'asc' })
    Consumer->>useSorting: onSortChange(...)
    useSorting-->>Consumer: sortState updated
    Consumer->>usePagination: goToPage(1)
    usePagination-->>Consumer: page reset to 1

    Consumer->>Table: re-render: data={pageItems(sortedData(rows))}
    Consumer->>Pagination: re-render: page indicators reset

    Note over Pagination: User navigates to page 2

    Pagination->>usePagination: nextPage()
    usePagination-->>Consumer: page = 2
    Consumer->>Table: re-render: page 2 of sorted data
```

---

## Scenario 4 — Controlled Sorting (server-side / URL-synced)

The consumer owns the sort state (e.g. in URL params or server query). The hook
is omitted; `onSortChange` directly updates external state and triggers a fetch.

```mermaid
sequenceDiagram
    participant Consumer
    participant ServerAPI
    participant Table

    Consumer->>ServerAPI: fetch(page=1, sort=undefined)
    ServerAPI-->>Consumer: { data, total }
    Consumer->>Table: <Table data columns sortState={undefined} onSortChange />

    Note over Table: User clicks a sortable column header

    Table->>Consumer: onSortChange({ columnKey: 'salary', direction: 'asc' })
    Consumer->>Consumer: setSortState({ columnKey: 'salary', direction: 'asc' })
    Consumer->>ServerAPI: fetch(page=1, sort={ columnKey: 'salary', direction: 'asc' })
    ServerAPI-->>Consumer: { data: sorted rows, total }
    Consumer->>Table: re-render: data={serverSortedRows} sortState={...}
```

---

## Scenario 5 — `useTableContext` for a Satellite Component

A component rendered inside (or alongside) `<Table>` reads live sort and loading
state from context — no prop drilling required.

```mermaid
sequenceDiagram
    participant Consumer
    participant Table
    participant SortBadge
    participant useTableContext

    Consumer->>Table: <Table columns data sortState isLoading><SortBadge /></Table>
    Table->>Table: provides TableContextValue via React context

    SortBadge->>useTableContext: useTableContext()
    useTableContext-->>SortBadge: { sortState, isLoading, columnCount }

    SortBadge-->>Consumer: renders "Sorted by salary (asc)"

    Note over Consumer: Table enters loading state

    Consumer->>Table: re-render with isLoading={true}
    Table->>Table: updates context: isLoading=true
    useTableContext-->>SortBadge: context update
    SortBadge-->>Consumer: renders loading indicator
```

---

## Scenario 6 — `createColumns` + `sortData` Standalone

`createColumns` is a zero-cost typed factory. `sortData` sorts outside of any
hook — useful in memoised selectors or server response processing.

```mermaid
sequenceDiagram
    participant Consumer
    participant createColumns
    participant sortData
    participant Table

    Consumer->>createColumns: createColumns<Employee>([{ key, header, sortable, render }])
    createColumns-->>Consumer: ColumnDef<Employee>[]

    Note over Consumer: Elsewhere — sorting without useSorting

    Consumer->>sortData: sortData(employees, { columnKey: 'salary', direction: 'desc' }, comparators?)
    sortData-->>Consumer: sorted Employee[]

    Consumer->>Table: <Table columns={cols} data={sorted} />
```

---

## Scenario 7 — Row Coloring with `variantStyle` / `VARIANT_TOKENS`

`variantStyle` returns a `{ background, color }` style object passed to
`getCellProps` or `getRowProps` to apply semantic color variants.

```mermaid
sequenceDiagram
    participant Consumer
    participant variantStyle
    participant Table

    Consumer->>variantStyle: variantStyle('primary')
    variantStyle-->>Consumer: { background: '#cfe2ff', color: '#084298' }

    Consumer->>Table: <Table columns data getRowProps={(row) => ({ style: variantStyle(row.variant) })} />

    Note over Table: Renders each row with variant background and text color
```
