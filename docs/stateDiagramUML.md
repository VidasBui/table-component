# State Diagram (PlantUML)

```plantuml
@startuml State Diagram

' ─── Sort State Machine ───────────────────────────────────────────────────────

state "Sort State Machine\n(useSorting / useTableSort)" as SortMachine {

  state "Unsorted" as Unsorted
  state "Sorted Ascending" as SortedAsc : columnKey = X\ndirection = 'asc'
  state "Sorted Descending" as SortedDesc : columnKey = X\ndirection = 'desc'

  [*] --> Unsorted

  Unsorted    --> SortedAsc  : click any column\n→ { columnKey, asc }
  SortedAsc   --> SortedDesc : click same column\n→ { columnKey, desc }
  SortedDesc  --> Unsorted   : click same column\n(3rd click — hook clears sort)
  SortedAsc   --> SortedAsc  : click different column\n→ { newKey, asc }
  SortedDesc  --> SortedAsc  : click different column\n→ { newKey, asc }
  SortedAsc   --> Unsorted   : clearSort()
  SortedDesc  --> Unsorted   : clearSort()
}

' ─── Pagination State Machine ────────────────────────────────────────────────

state "Pagination State Machine\n(usePagination)" as PagMachine {

  state "Single Page\n(canPrevPage = false\ncanNextPage = false)" as SinglePage
  state "First Page\n(canPrevPage = false)" as FirstPage
  state "Middle Page\n(canPrevPage = true\ncanNextPage = true)" as MiddlePage
  state "Last Page\n(canNextPage = false)" as LastPage

  [*] --> SinglePage : totalPages = 1\n(initial or after size change)
  [*] --> FirstPage  : totalPages > 1, initialPage = 1\n(default)

  ' ── Normal navigation ──────────────────────────────────────────────────────

  FirstPage  --> MiddlePage : nextPage() / goToPage(N)\nwhere 1 < N < totalPages
  FirstPage  --> LastPage   : goToPage(totalPages)\n[totalPages > 1]

  MiddlePage --> FirstPage  : prevPage() / goToPage(1)
  MiddlePage --> MiddlePage : nextPage() / prevPage() / goToPage(N)\n[still a middle page]
  MiddlePage --> LastPage   : nextPage() / goToPage(totalPages)

  LastPage   --> MiddlePage : prevPage() / goToPage(N)\nwhere 1 < N < totalPages
  LastPage   --> FirstPage  : prevPage() / goToPage(1)

  ' ── Page size change → always resets to page 1 (uncontrolled mode) ─────────

  SinglePage --> SinglePage : setPageSize(newSize)\n[still one page]
  FirstPage  --> FirstPage  : setPageSize(newSize)\n→ resets to page 1
  MiddlePage --> FirstPage  : setPageSize(newSize)\n→ resets to page 1
  LastPage   --> FirstPage  : setPageSize(newSize)\n→ resets to page 1

  ' ── Clamp-on-shrink: activePage clamped when totalItems shrinks ────────────

  MiddlePage --> LastPage   : totalItems shrinks\n→ activePage > totalPages\n→ clamped to new totalPages
  LastPage   --> LastPage   : totalItems shrinks\n→ activePage clamped\n[still last page]
  MiddlePage --> SinglePage : totalItems shrinks\n→ totalPages becomes 1
  LastPage   --> SinglePage : totalItems shrinks\n→ totalPages becomes 1
  FirstPage  --> SinglePage : totalItems shrinks\n→ totalPages becomes 1

  ' ── Expand: more pages appear (e.g. filter cleared) ────────────────────────

  SinglePage --> FirstPage  : totalPages grows > 1
}

' ─── Table Render State Machine ──────────────────────────────────────────────

state "Table Render State Machine\n(Table component)" as TableMachine {

  state "Loading" as Loading : isLoading = true\nrenders skeleton rows\n(loadingRowCount)
  state "Empty" as Empty     : isLoading = false\ndata = []\nrenders emptyMessage
  state "Populated" as Populated : isLoading = false\ndata.length > 0\nrenders data rows

  [*]       --> Loading   : isLoading = true (initial)
  [*]       --> Empty     : isLoading = false, data = []
  [*]       --> Populated : isLoading = false, data.length > 0

  Loading   --> Empty     : isLoading → false\n[data arrives empty]
  Loading   --> Populated : isLoading → false\n[data arrives with rows]

  Populated --> Loading   : isLoading → true\n[refetch / background refresh]
  Empty     --> Loading   : isLoading → true\n[refetch]

  Populated --> Empty     : data becomes []\n(e.g. all rows filtered out)
  Empty     --> Populated : data populated\n(e.g. filter cleared)
}

@enduml
```
