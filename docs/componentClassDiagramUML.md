# Component Class Diagram — UML

Public API overview for component consumers.

---

```plantuml
@startuml Component Public API

skinparam classAttributeIconSize 0
skinparam monochrome false
skinparam shadowing false
skinparam defaultFontName "Segoe UI"
skinparam class {
  BackgroundColor #FAFAFA
  BorderColor #555
  ArrowColor #333
  HeaderBackgroundColor #E8EEF7
}

'' ── Enumerations ──────────────────────────────────────

enum SortDirection {
  asc
  desc
}

'' ── Core types ────────────────────────────────────────

class SortState {
  + columnKey : string
  + direction : SortDirection
}

class "ColumnDef<TRow>" as ColumnDef {
  + key            : string
  + header         : ReactNode
  + render?        : (row, rowIndex) => ReactNode
  + sortable?      : boolean
  + align?         : "left" | "center" | "right"
  + width?         : string
  + renderHeader?  : (ctx: HeaderCellContext) => ReactNode
  + getCellProps?  : (row, rowIndex) => TdHTMLAttributes
}

'' ── Table component ───────────────────────────────────

class "TableProps<TRow>" as TableProps {
  + columns       : ColumnDef<TRow>[]
  + data          : TRow[]
  + sortState?    : SortState
  + onSortChange? : (sort: SortState) => void
  + isLoading?    : boolean
  + emptyMessage? : ReactNode
  + onRowClick?   : (row, index) => void
  + caption?      : ReactNode
  + stickyHeader? : boolean
  + components?   : Partial<TableComponents<TRow>>
}

class "Table<TRow>" as Table <<component>> {
  + render(props: TableProps<TRow>) : JSX.Element
}

'' ── Pagination component ──────────────────────────────

class PaginationProps {
  + pagination           : UsePaginationResult
  + showPageSizeSelector?: boolean
  + showItemCount?       : boolean
  + labels?              : PaginationLabels
  + className?           : string
}

class Pagination <<component>> {
  + render(props: PaginationProps) : JSX.Element
}

'' ── usePagination hook ────────────────────────────────

class UsePaginationResult {
  + page             : number
  + pageSize         : number
  + totalPages       : number
  + totalItems       : number
  + pageSizeOptions  : number[]
  + canPrevPage      : boolean
  + canNextPage   : boolean
  + pageRange     : (number | null)[]
  + firstItem     : number
  + lastItem      : number
  --
  + pageItems<T>(data: T[]) : T[]
  + goToPage(page: number)  : void
  + nextPage()              : void
  + prevPage()              : void
  + setPageSize(n: number)  : void
}

class usePagination <<hook>> {
  + totalItems        : number
  + pageSizeOptions?  : number[]
  + initialPage?      : number
  + initialPageSize?  : number
  + page?             : number
  + onPageChange?     : (page: number) => void
  + pageSize?         : number
  + onPageSizeChange? : (size: number) => void
  --
  + call() : UsePaginationResult
}

'' ── useSorting hook ───────────────────────────────────

class "UseSortingResult<TRow>" as UseSortingResult {
  + sortState : SortState | undefined
  + isSorted  : boolean
  --
  + onSortChange(next: SortState) : void
  + sortedData(data: TRow[]) : TRow[]
  + clearSort() : void
}

class "useSorting<TRow>" as useSorting <<hook>> {
  + initialSort?  : SortState
  + sortState?    : SortState
  + onSortChange? : (sort: SortState | undefined) => void
  + comparators?  : ColumnComparators<TRow>
  --
  + call() : UseSortingResult<TRow>
}

'' ── Utilities ─────────────────────────────────────────

class createColumns <<function>> {
  + createColumns<TRow>(cols: ColumnDef<TRow>[]) : ColumnDef<TRow>[]
}

class sortData <<function>> {
  + sortData<TRow>(data, sort, comparators?) : TRow[]
}

'' ── Relationships ─────────────────────────────────────

SortState      --> SortDirection

Table          ..> TableProps          : <<props>>
TableProps     "1" *-- "0..*" ColumnDef : columns
TableProps     --> SortState           : sortState

Pagination     ..> PaginationProps    : <<props>>
PaginationProps --> UsePaginationResult : pagination

usePagination  ..> UsePaginationResult : <<returns>>
useSorting     ..> UseSortingResult   : <<returns>>
UseSortingResult --> SortState        : sortState

useSorting     ..> sortData           : <<delegates>>
createColumns  ..> ColumnDef          : <<produces>>

usePagination  ..> Table  : pageItems() -> data
useSorting     ..> Table  : sortedData() -> data

@enduml
```
