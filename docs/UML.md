# react-table-lib — UML Diagrams

> Mermaid diagrams covering the library's class structure, interaction sequences, sort/pagination state machines, and deployment topology.

---

## 1. Class Diagram

Represents the full public surface of the library: components, hooks, utilities, and the types that connect them.

```mermaid
classDiagram
    direction TB

    %% ── Core Types ────────────────────────────────────────────────────────────
    class SortState {
        +string columnKey
        +SortDirection direction
    }

    class SortDirection {
        <<enumeration>>
        asc
        desc
    }

    class ColumnDef {
        +string key
        +ReactNode header
        +boolean sortable
        +string align
        +string width
        +string cellClassName
        +string headerClassName
        +CSSProperties cellStyle
        +renderHeader(ctx HeaderCellContext) ReactNode
        +render(row, rowIndex) ReactNode
        +getCellProps(row, rowIndex) TdHTMLAttributes
    }

    class HeaderCellContext {
        +ColumnDef column
        +SortState sortState
        +boolean isSorted
        +SortDirection direction
    }

    class TableContextValue {
        +SortState sortState
        +boolean isLoading
        +number columnCount
    }

    class TableComponents {
        +ComponentType~WrapperProps~ Wrapper
        +ComponentType~HeaderRowProps~ HeaderRow
        +ComponentType~BodyRowProps~ BodyRow
    }

    %% ── Components ────────────────────────────────────────────────────────────
    class Table {
        +ColumnDef[] columns
        +TRow[] data
        +SortState sortState
        +boolean isLoading
        +number loadingRowCount
        +string loadingMessage
        +ReactNode emptyMessage
        +boolean stickyHeader
        +string ariaLabel
        +ReactNode caption
        +TableComponents components
        +getRowKey(row, index) string|number
        +onSortChange(sort) void
        +onRowClick(row, index) void
        +rowClassName(row, index) string
        +getRowProps(row, index) HTMLAttributes
        -publishesContext() TableContextValue
    }

    class Pagination {
        +UsePaginationResult pagination
        +boolean showPageSizeSelector
        +boolean showItemCount
        +ReactNode children
        +PaginationLabels labels
        +string className
        +CSSProperties style
    }

    class PaginationLabels {
        +string previous
        +string next
        +string rowsPerPage
        +string navigationLabel
        +string ellipsisLabel
    }

    %% ── Hooks ─────────────────────────────────────────────────────────────────
    class useSorting {
        +UseSortingOptions options
        +SortState sortState
        +boolean isSorted
        +onSortChange(next) void
        +sortedData(data) TRow[]
        +clearSort() void
    }

    class UseSortingOptions {
        +SortState initialSort
        +SortState sortState
        +ColumnComparators comparators
        +onSortChange(sort) void
    }

    class usePagination {
        +UsePaginationOptions options
        +number page
        +number pageSize
        +number totalPages
        +number totalItems
        +number[] pageSizeOptions
        +pageItems(data) T[]
        +goToPage(page) void
        +nextPage() void
        +prevPage() void
        +setPageSize(size) void
    }

    class UsePaginationOptions {
        +number totalItems
        +number[] pageSizeOptions
        +number initialPage
        +number initialPageSize
        +number page
        +number pageSize
        +onPageChange(page) void
        +onPageSizeChange(size) void
    }

    class useTableSort {
        +SortState sort
        +toggle(columnKey) void
    }

    class useTableContext {
        +reads() TableContextValue
    }

    %% ── Utilities ─────────────────────────────────────────────────────────────
    class createColumns {
        <<utility>>
        +createColumns(columns ColumnDef[]) ColumnDef[]
    }

    class sortData {
        <<utility>>
        +sortData(data, sort, comparators) TRow[]
    }

    class variantStyle {
        <<utility>>
        +variantStyle(variant) CSSProperties
        +VARIANT_TOKENS Record
    }

    class ColorVariant {
        <<enumeration>>
        primary
        secondary
        tertiary
    }

    class SortComparator {
        <<type>>
        +call(a, b, direction) number
    }

    class ColumnComparators {
        <<type>>
        +Record~string, SortComparator~
    }

    %% ── Relationships ─────────────────────────────────────────────────────────
    SortState        --> SortDirection
    ColumnDef        --> HeaderCellContext : produces
    Table            --> ColumnDef         : consumes[]
    Table            --> SortState         : reads/writes
    Table            --> TableComponents   : accepts overrides
    Table            --> TableContextValue : publishes via Context
    Pagination       --> PaginationLabels  : labels
    useSorting       --> UseSortingOptions : configured by
    useSorting       --> SortState         : manages
    useSorting       --> sortData          : delegates to
    useSorting       --> ColumnComparators : uses
    usePagination    --> UsePaginationOptions : configured by
    useTableSort     --> SortState         : manages internally
    useTableContext  --> TableContextValue  : reads from Context
    Table            --> useTableSort      : uses internally
    Pagination       --> usePagination     : consumes result
    ColumnComparators --> SortComparator   : contains
    variantStyle     --> ColorVariant      : accepts
```

---

## 2. Sequence Diagram

### 2a — External App Installs and Bootstraps the Library

Shows the full path from installation through first render, including CSS injection.

```mermaid
sequenceDiagram
    actor Dev as Developer
    participant npm as npm registry
    participant App as App entry (main.tsx)
    participant Bundle as Bundler (Vite/webpack)
    participant DOM as Browser DOM
    participant RTL as react-table-lib

    Dev->>npm: npm install react-table-lib
    npm-->>Dev: package downloaded (dist/index.js + dist/index.css)

    Dev->>App: import 'react-table-lib/style'
    Dev->>App: import { Table, useSorting } from 'react-table-lib'

    App->>Bundle: resolve react-table-lib exports field
    Bundle-->>App: ESM bundle (dist/index.js)
    Bundle-->>DOM: inject dist/index.css into <head>

    App->>DOM: ReactDOM.createRoot(...).render(<App />)
    DOM->>RTL: mount <Table> component
    RTL->>DOM: injectStyles() — idempotent <style id="rtl-styles"> guard
    RTL-->>DOM: table HTML rendered
```

---

### 2b — App Imports Table and Hooks; Full Render Lifecycle

Covers the complete interaction between the consuming app, hooks, and the `<Table>` + `<Pagination>` components from first render through a user sort and page-change interaction.

```mermaid
sequenceDiagram
    actor User
    participant App as App Component
    participant uS as useSorting
    participant uP as usePagination
    participant T as &lt;Table&gt;
    participant uTS as useTableSort (internal)
    participant Ctx as TableContext
    participant P as &lt;Pagination&gt;

    Note over App: Initial render

    App->>uS: useSorting({ comparators })
    uS-->>App: { sortState: undefined, sortedData, onSortChange, isSorted }

    App->>uP: usePagination({ totalItems, initialPageSize })
    uP-->>App: { page: 1, pageSize: 10, totalPages, pageItems, nextPage, … }

    App->>T: render <Table columns data=sortedData(rows) sortState onSortChange />
    T->>uTS: initialize internal sort state mirror
    T->>Ctx: publish TableContextValue { sortState, isLoading, columnCount }
    T-->>App: DOM — <table> with <thead> + <tbody> rows

    App->>P: render <Pagination pagination={paginationResult} />
    P-->>App: DOM — <nav> with page buttons

    Note over User: User clicks a sortable column header

    User->>T: click <th> (e.g. "Salary")
    T->>uTS: toggle("salary")
    uTS-->>T: new SortState { columnKey: "salary", direction: "asc" }
    T->>App: onSortChange({ columnKey: "salary", direction: "asc" })
    App->>uS: onSortChange({ columnKey: "salary", direction: "asc" })
    uS->>uS: setState — update internal sortState
    uS-->>App: re-render trigger
    App->>uS: sortedData(allRows)
    uS->>uS: sortData(rows, sortState, comparators)
    uS-->>App: sorted TRow[]
    App->>uP: pageItems(sortedRows)
    uP-->>App: page slice TRow[]
    App->>T: re-render with new sorted + sliced data
    T->>Ctx: update TableContextValue { sortState: { columnKey, direction } }
    T-->>User: table re-rendered with sorted rows + updated sort icon

    Note over User: User changes to page 2

    User->>P: click "Next ›"
    P->>uP: nextPage()
    uP->>uP: setPage(2)
    uP-->>App: re-render trigger
    App->>uP: pageItems(sortedRows)
    uP-->>App: next page slice TRow[]
    App->>T: re-render with new data slice
    T-->>User: page 2 rows displayed
```

---

### 2c — useTableContext Satellite Component

Shows how a satellite component (e.g. an export button) reads live Table state without props.

```mermaid
sequenceDiagram
    participant T as &lt;Table&gt;
    participant Ctx as TableContext (React Context)
    participant Sat as SatelliteComponent (e.g. ExportButton)
    participant uTC as useTableContext()

    T->>Ctx: provide TableContextValue on mount
    Note over T,Ctx: re-provided on every Table re-render

    Sat->>uTC: call useTableContext()
    uTC->>Ctx: useContext(TableContext)
    Ctx-->>uTC: TableContextValue { sortState, isLoading, columnCount }
    uTC-->>Sat: TableContextValue

    Note over Sat: User clicks Export
    Sat->>uTC: read sortState
    uTC-->>Sat: { columnKey: "salary", direction: "desc" }
    Sat->>Sat: buildExportRequest(sortState)
```

---

## 3. State Diagrams

### 3a — Sort State Machine

Represents the three-state sort cycle for a single column and the transition that resets the cycle when a different column is clicked.

```mermaid
stateDiagram-v2
    direction LR

    [*] --> Unsorted : initial / clearSort()

    Unsorted --> SortedAsc  : click column A
    SortedAsc --> SortedDesc : click column A (second click)
    SortedDesc --> Unsorted  : click column A (third click)

    SortedAsc  --> SortedAsc  : click different column B\n(resets to asc on new column)
    SortedDesc --> SortedAsc  : click different column B\n(resets to asc on new column)

    state SortedAsc {
        direction : asc
    }

    state SortedDesc {
        direction : desc
    }
```

---

### 3b — Pagination State Machine

Captures all valid page-navigation transitions, including boundary guards.

```mermaid
stateDiagram-v2
    direction TB

    [*] --> PageN : initialize (page=1, totalPages=N)

    state PageN {
        [*] --> PageSizeSelected

        state "Page active" as ActivePage {
            [*] --> Idle

            Idle --> GoingNext    : nextPage() [page < totalPages]
            Idle --> GoingPrev    : prevPage() [page > 1]
            Idle --> GoingTo      : goToPage(n) [n clamped to 1..totalPages]
            Idle --> SizeChanging : setPageSize(s) → resets page to 1

            GoingNext    --> Idle : page = page + 1
            GoingPrev    --> Idle : page = page - 1
            GoingTo      --> Idle : page = clamp(n)
            SizeChanging --> Idle : pageSize = s, page = 1

            Idle --> Idle : nextPage() [already on last page — no-op]
            Idle --> Idle : prevPage() [already on first page — no-op]
        }
        PageSizeSelected --> ActivePage
    }
```

---

### 3c — Table Rendering State Machine

Covers the visual states a `<Table>` can occupy during its lifecycle.

```mermaid
stateDiagram-v2
    direction TB

    [*] --> Mounted : component mounts

    Mounted --> Loading    : isLoading = true
    Mounted --> Empty      : data.length = 0 AND isLoading = false
    Mounted --> Populated  : data.length > 0 AND isLoading = false

    Loading --> Populated  : isLoading = false, data arrives
    Loading --> Empty      : isLoading = false, data = []

    Populated --> Loading  : isLoading = true (refetch / server sort)
    Populated --> Empty    : data cleared

    Empty --> Loading      : isLoading = true
    Empty --> Populated    : data arrives

    state Loading {
        Skeleton : animating shimmer rows\n(loadingRowCount placeholders)
    }

    state Empty {
        EmptyState : render emptyMessage slot
    }

    state Populated {
        Unsorted : rows in original order
        Sorted   : rows reordered by SortState

        Unsorted --> Sorted   : onSortChange called
        Sorted   --> Unsorted : sort cleared
        Sorted   --> Sorted   : different column / direction
    }
```

---

## 4. Deployment Diagram

Shows how `react-table-lib` sits within a consuming application's deployment topology — from the npm registry through to the end user's browser.

```mermaid
graph TD
    subgraph Registry["npm Registry (registry.npmjs.org)"]
        PKG["react-table-lib@0.1.0\n─────────────────────\ndist/index.js  (ESM)\ndist/index.cjs (CJS)\ndist/index.d.ts\ndist/index.css"]
    end

    subgraph DevEnv["Developer Machine"]
        direction TB
        SRC["App source code\n(TypeScript / TSX)"]
        NM["node_modules/\n  react-table-lib/\n  react/\n  react-dom/"]
        BUNDLER["Bundler\n(Vite / webpack 5 / Rollup)"]

        SRC -- "npm install" --> NM
        PKG -. "downloaded" .-> NM
        SRC --> BUNDLER
        NM  --> BUNDLER
    end

    subgraph BuildArtifacts["Build Artifacts"]
        APPJS["app.js\n(tree-shaken bundle)"]
        APPCSS["app.css\n(library CSS merged)"]
        HTML["index.html"]
    end

    BUNDLER -- "emit JS" --> APPJS
    BUNDLER -- "emit CSS" --> APPCSS
    BUNDLER -- "emit HTML" --> HTML

    subgraph CDN_Host["CDN / Static Host\n(Vercel / S3 / Nginx)"]
        STATIC["static assets served\nover HTTPS"]
        APPJS  --> STATIC
        APPCSS --> STATIC
        HTML   --> STATIC
    end

    subgraph Browser["End-User Browser (ES2020+)"]
        direction TB
        DOMHTML["HTML parser\nloads index.html"]
        CSSENGINE["CSS engine\napplies CSS custom properties\n(light / dark theme)"]
        JSRT["JavaScript runtime\nexecutes React + library bundle"]
        VDOM["React reconciler\ndiff + commit to real DOM"]
        TABLEDOM["Rendered &lt;table&gt;\n&lt;thead&gt; / &lt;tbody&gt; / &lt;nav&gt;"]

        DOMHTML --> CSSENGINE
        DOMHTML --> JSRT
        JSRT    --> VDOM
        VDOM    --> TABLEDOM
    end

    STATIC -. "HTTP GET" .-> DOMHTML

    subgraph SSR["Optional: SSR Host (Node.js 18+)"]
        SSRRT["ReactDOMServer.renderToString()\nSSR-safe style injection guard\n(typeof document check)"]
        SSRHTML["Pre-rendered HTML string\nsent to browser"]
        SSRRT --> SSRHTML
    end

    APPJS -. "imported by" .-> SSRRT
    SSRHTML -. "hydrated by" .-> JSRT
```

---

### Diagram Index

| #   | Diagram                  | Type     | Covers                                                          |
| --- | ------------------------ | -------- | --------------------------------------------------------------- |
| 1   | Class diagram            | Class    | Full public API — components, hooks, utilities, types           |
| 2a  | Install & bootstrap      | Sequence | npm install → bundle → first DOM render                         |
| 2b  | Render lifecycle         | Sequence | Hook wiring, sort interaction, pagination interaction           |
| 2c  | Context satellite        | Sequence | `useTableContext` reads live sort state without props           |
| 3a  | Sort state machine       | State    | Three-state column sort cycle + column-switch reset             |
| 3b  | Pagination state machine | State    | All page-navigation transitions and boundary guards             |
| 3c  | Table rendering states   | State    | Loading skeleton → empty → populated → sorted                   |
| 4   | Deployment               | Graph    | npm registry → build → CDN/static host → browser + optional SSR |
