# Class Diagram

```mermaid
classDiagram
    %% ─── Sorting Primitives ──────────────────────────────────────────────────

    class SortDirection {
        <<type>>
        'asc' | 'desc'
    }

    class SortState {
        <<interface>>
        +string columnKey
        +SortDirection direction
    }

    %% ─── Column & Header ─────────────────────────────────────────────────────

    class ColumnDef~TRow~ {
        <<interface>>
        +string key
        +ReactNode header
        +boolean sortable
        +string align
        +string width
        +string cellClassName
        +string headerClassName
        +CSSProperties cellStyle
        +renderHeader(ctx HeaderCellContext~TRow~) ReactNode
        +render(row TRow, rowIndex number) ReactNode
        +getCellProps(row TRow, rowIndex number) TdHTMLAttributes
    }

    class HeaderCellContext~TRow~ {
        <<interface>>
        +ColumnDef~TRow~ column
        +SortState sortState
        +boolean isSorted
        +SortDirection direction
    }

    %% ─── Table Context & Component Overrides ─────────────────────────────────

    class TableContextValue {
        <<interface>>
        +SortState sortState
        +boolean isLoading
        +number columnCount
    }

    class WrapperProps {
        <<interface>>
        +string className
        +ReactNode children
    }

    class HeaderRowProps {
        <<interface>>
        +ReactNode children
    }

    class BodyRowProps~TRow~ {
        <<interface>>
        +TRow row
        +number rowIndex
        +ReactNode children
        +HTMLAttributes htmlProps
    }

    class TableComponents~TRow~ {
        <<interface>>
        +ComponentType~WrapperProps~ Wrapper
        +ComponentType~HeaderRowProps~ HeaderRow
        +ComponentType~BodyRowProps~TRow~~ BodyRow
    }

    %% ─── TableProps ──────────────────────────────────────────────────────────

    class TableProps~TRow~ {
        <<interface>>
        +ColumnDef~TRow~[] columns
        +TRow[] data
        +SortState sortState
        +boolean isLoading
        +number loadingRowCount
        +string loadingMessage
        +ReactNode emptyMessage
        +boolean stickyHeader
        +string wrapperClassName
        +string className
        +CSSProperties style
        +string ariaLabel
        +ReactNode caption
        +Partial~TableComponents~TRow~~ components
        +getRowKey(row TRow, index number) string|number
        +onSortChange(sort SortState) void
        +onRowClick(row TRow, index number) void
        +rowClassName(row TRow, index number) string
        +getRowProps(row TRow, index number) HTMLAttributes
    }

    %% ─── Pagination Types ────────────────────────────────────────────────────

    class PaginationLabels {
        <<interface>>
        +string previous
        +string next
        +string rowsPerPage
        +string navigationLabel
        +string ellipsisLabel
    }

    class UsePaginationOptions {
        <<interface>>
        +number totalItems
        +number[] pageSizeOptions
        +number initialPage
        +number initialPageSize
        +number page
        +number pageSize
        +onPageChange(page number) void
        +onPageSizeChange(size number) void
    }

    class UsePaginationResult {
        <<interface>>
        +number page
        +number pageSize
        +number totalPages
        +number totalItems
        +number[] pageSizeOptions
        +boolean canPrevPage
        +boolean canNextPage
        +pageItems~T~(data T[]) T[]
        +goToPage(page number) void
        +nextPage() void
        +prevPage() void
        +setPageSize(size number) void
    }

    class PaginationProps {
        <<interface>>
        +UsePaginationResult pagination
        +boolean showPageSizeSelector
        +boolean showItemCount
        +ReactNode children
        +PaginationLabels labels
        +string className
    }

    %% ─── Color Variant Types ─────────────────────────────────────────────────

    class ColorVariant {
        <<type>>
        'primary' | 'secondary' | 'tertiary'
    }

    class VARIANT_TOKENS {
        <<constant>>
        +primary : background, color
        +secondary : background, color
        +tertiary : background, color
    }

    class variantStyle {
        <<function>>
        +call(variant ColorVariant) Pick~CSSProperties, background|color~
    }

    %% ─── Sort Utility Types ──────────────────────────────────────────────────

    class SortComparator~TRow~ {
        <<type>>
        (a TRow, b TRow, direction SortDirection) number
    }

    class ColumnComparators~TRow~ {
        <<type>>
        Partial~Record~string, SortComparator~TRow~~~
    }

    %% ─── Hook Option / Result Types ──────────────────────────────────────────

    class UseSortingOptions~TRow~ {
        <<interface>>
        +SortState initialSort
        +SortState sortState
        +ColumnComparators~TRow~ comparators
        +onSortChange(sort SortState|undefined) void
    }

    class UseSortingResult~TRow~ {
        <<interface>>
        +SortState sortState
        +boolean isSorted
        +onSortChange(next SortState) void
        +sortedData(data TRow[]) TRow[]
        +clearSort() void
    }

    %% ─── Components ──────────────────────────────────────────────────────────

    class Table~TRow~ {
        <<component>>
        +TableProps~TRow~ props
    }

    class Pagination {
        <<component>>
        +PaginationProps props
    }

    %% ─── Hooks ───────────────────────────────────────────────────────────────

    class usePagination {
        <<hook>>
        +call(options UsePaginationOptions) UsePaginationResult
    }

    class useSorting~TRow~ {
        <<hook>>
        +call(options UseSortingOptions~TRow~) UseSortingResult~TRow~
    }

    class useTableSort {
        <<hook>>
        +call(initial SortState) sort~SortState~, toggle
    }

    class useTableContext {
        <<hook>>
        +call() TableContextValue
    }

    %% ─── Utilities ───────────────────────────────────────────────────────────

    class createColumns~TRow~ {
        <<function>>
        +call(columns ColumnDef~TRow~[]) ColumnDef~TRow~[]
    }

    class sortData~TRow~ {
        <<function>>
        +call(data TRow[], sort SortState, comparators ColumnComparators~TRow~) TRow[]
    }

    %% ─── Relationships ───────────────────────────────────────────────────────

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
```
