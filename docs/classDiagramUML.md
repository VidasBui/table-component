# Class Diagram (PlantUML)

```plantuml
@startuml Class Diagram

' ─── Sorting Primitives ──────────────────────────────────────────────────

class SortDirection <<type>> {
  'asc' | 'desc'
}

interface SortState {
  + string columnKey
  + SortDirection direction
}

' ─── Column & Header ─────────────────────────────────────────────────────

interface ColumnDef<TRow> {
  + string key
  + ReactNode header
  + boolean sortable
  + string align
  + string width
  + string cellClassName
  + string headerClassName
  + CSSProperties cellStyle
  + ReactNode renderHeader(ctx: HeaderCellContext<TRow>)
  + ReactNode render(row: TRow, rowIndex: number)
  + TdHTMLAttributes getCellProps(row: TRow, rowIndex: number)
}

interface HeaderCellContext<TRow> {
  + ColumnDef<TRow> column
  + SortState sortState
  + boolean isSorted
  + SortDirection direction
}

' ─── Table Context & Component Overrides ─────────────────────────────────

interface TableContextValue {
  + SortState sortState
  + boolean isLoading
  + number columnCount
}

interface WrapperProps {
  + string className
  + ReactNode children
}

interface HeaderRowProps {
  + ReactNode children
}

interface BodyRowProps<TRow> {
  + TRow row
  + number rowIndex
  + ReactNode children
  + HTMLAttributes htmlProps
}

interface TableComponents<TRow> {
  + ComponentType<WrapperProps> Wrapper
  + ComponentType<HeaderRowProps> HeaderRow
  + ComponentType<BodyRowProps<TRow>> BodyRow
}

' ─── TableProps ──────────────────────────────────────────────────────────

interface TableProps<TRow> {
  + ColumnDef<TRow>[] columns
  + TRow[] data
  + SortState sortState
  + boolean isLoading
  + number loadingRowCount
  + string loadingMessage
  + ReactNode emptyMessage
  + boolean stickyHeader
  + string wrapperClassName
  + string className
  + CSSProperties style
  + string ariaLabel
  + ReactNode caption
  + Partial<TableComponents<TRow>> components
  + string|number getRowKey(row: TRow, index: number)
  + void onSortChange(sort: SortState)
  + void onRowClick(row: TRow, index: number)
  + string rowClassName(row: TRow, index: number)
  + HTMLAttributes getRowProps(row: TRow, index: number)
}

' ─── Pagination Types ────────────────────────────────────────────────────

interface PaginationLabels {
  + string previous
  + string next
  + string rowsPerPage
  + string navigationLabel
  + string ellipsisLabel
}

interface UsePaginationOptions {
  + number totalItems
  + number[] pageSizeOptions
  + number initialPage
  + number initialPageSize
  + number page
  + number pageSize
  + void onPageChange(page: number)
  + void onPageSizeChange(size: number)
}

interface UsePaginationResult {
  + number page
  + number pageSize
  + number totalPages
  + number totalItems
  + number[] pageSizeOptions
  + boolean canPrevPage
  + boolean canNextPage
  + T[] pageItems<T>(data: T[])
  + void goToPage(page: number)
  + void nextPage()
  + void prevPage()
  + void setPageSize(size: number)
}

interface PaginationProps {
  + UsePaginationResult pagination
  + boolean showPageSizeSelector
  + boolean showItemCount
  + ReactNode children
  + PaginationLabels labels
  + string className
}

' ─── Color Variant Types ─────────────────────────────────────────────────

class ColorVariant <<type>> {
  'primary' | 'secondary' | 'tertiary'
}

class VARIANT_TOKENS <<constant>> {
  + primary : background, color
  + secondary : background, color
  + tertiary : background, color
}

class variantStyle <<function>> {
  + Pick<CSSProperties, background|color> call(variant: ColorVariant)
}

' ─── Sort Utility Types ──────────────────────────────────────────────────

class SortComparator<TRow> <<type>> {
  (a: TRow, b: TRow, direction: SortDirection): number
}

class ColumnComparators<TRow> <<type>> {
  Partial<Record<string, SortComparator<TRow>>>
}

' ─── Hook Option / Result Types ──────────────────────────────────────────

interface UseSortingOptions<TRow> {
  + SortState initialSort
  + SortState sortState
  + ColumnComparators<TRow> comparators
  + void onSortChange(sort: SortState|undefined)
}

interface UseSortingResult<TRow> {
  + SortState sortState
  + boolean isSorted
  + void onSortChange(next: SortState)
  + TRow[] sortedData(data: TRow[])
  + void clearSort()
}

' ─── Components ──────────────────────────────────────────────────────────

class Table<TRow> <<component>> {
  + TableProps<TRow> props
}

class Pagination <<component>> {
  + PaginationProps props
}

' ─── Hooks ───────────────────────────────────────────────────────────────

class usePagination <<hook>> {
  + UsePaginationResult call(options: UsePaginationOptions)
}

class useSorting<TRow> <<hook>> {
  + UseSortingResult<TRow> call(options: UseSortingOptions<TRow>)
}

class useTableSort <<hook>> {
  + void call(initial: SortState) : sort<SortState>, toggle
}

class useTableContext <<hook>> {
  + TableContextValue call()
}

' ─── Utilities ───────────────────────────────────────────────────────────

class createColumns<TRow> <<function>> {
  + ColumnDef<TRow>[] call(columns: ColumnDef<TRow>[])
}

class sortData<TRow> <<function>> {
  + TRow[] call(data: TRow[], sort: SortState, comparators: ColumnComparators<TRow>)
}

' ─── Relationships ───────────────────────────────────────────────────────

SortState --> SortDirection : direction

HeaderCellContext --> ColumnDef : column
HeaderCellContext --> SortState : sortState
HeaderCellContext --> SortDirection : direction

ColumnDef --> HeaderCellContext : renderHeader ctx

TableContextValue --> SortState : sortState

TableComponents --> WrapperProps : Wrapper
TableComponents --> HeaderRowProps : HeaderRow
TableComponents --> BodyRowProps : BodyRow

TableProps --> ColumnDef : columns
TableProps --> SortState : sortState
TableProps --> TableComponents : components

PaginationProps --> UsePaginationResult : pagination
PaginationProps --> PaginationLabels : labels

UseSortingOptions --> SortState : initialSort / sortState
UseSortingOptions --> ColumnComparators : comparators

UseSortingResult --> SortState : sortState

ColumnComparators --> SortComparator
SortComparator --> SortDirection : direction

Table --> TableProps : accepts
Pagination --> PaginationProps : accepts

usePagination --> UsePaginationOptions : options
usePagination --> UsePaginationResult : returns

useSorting --> UseSortingOptions : options
useSorting --> UseSortingResult : returns

useTableContext --> TableContextValue : returns

createColumns --> ColumnDef : returns

sortData --> SortState : uses
sortData --> ColumnComparators : uses

VARIANT_TOKENS --> ColorVariant : keyed by
variantStyle --> ColorVariant : accepts

@enduml
```
