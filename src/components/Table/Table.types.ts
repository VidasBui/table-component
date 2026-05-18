import type {
  ComponentType,
  CSSProperties,
  HTMLAttributes,
  ReactNode,
  TdHTMLAttributes,
} from 'react';

export type SortDirection = 'asc' | 'desc';

export interface SortState {

  columnKey: string;

  direction: SortDirection;
}

export interface HeaderCellContext<TRow = Record<string, unknown>> {

  column: ColumnDef<TRow>;

  sortState: SortState | undefined;

  isSorted: boolean;

  direction: SortDirection | undefined;
}

export interface ColumnDef<TRow = Record<string, unknown>> {

  key: string;

  header: ReactNode;

  renderHeader?: (ctx: HeaderCellContext<TRow>) => ReactNode;

  render?: (row: TRow, rowIndex: number) => ReactNode;

  getCellProps?: (row: TRow, rowIndex: number) => TdHTMLAttributes<HTMLTableCellElement>;

  sortable?: boolean;

  align?: 'left' | 'center' | 'right';

  width?: string;

  cellClassName?: string;

  headerClassName?: string;

  cellStyle?: CSSProperties;
}

export interface WrapperProps {

  className?: string;
  children: ReactNode;
}

export interface HeaderRowProps {
  children: ReactNode;
}

export interface BodyRowProps<TRow = Record<string, unknown>> {

  row: TRow;

  rowIndex: number;
  children: ReactNode;

  htmlProps: HTMLAttributes<HTMLTableRowElement>;
}

export interface TableComponents<TRow = Record<string, unknown>> {

  Wrapper: ComponentType<WrapperProps>;

  HeaderRow: ComponentType<HeaderRowProps>;

  BodyRow: ComponentType<BodyRowProps<TRow>>;
}

export interface TableContextValue {

  sortState: SortState | undefined;

  isLoading: boolean;

  columnCount: number;
}

export interface TableProps<TRow = Record<string, unknown>> {

  columns: ColumnDef<TRow>[];

  data: TRow[];

  getRowKey?: (row: TRow, index: number) => string | number;

  sortState?: SortState;

  onSortChange?: (sort: SortState) => void;

  isLoading?: boolean;

  loadingRowCount?: number;

  loadingMessage?: string;

  emptyMessage?: ReactNode;

  onRowClick?: (row: TRow, index: number) => void;

  rowClassName?: (row: TRow, index: number) => string | undefined;

  getRowProps?: (row: TRow, index: number) => HTMLAttributes<HTMLTableRowElement>;

  caption?: ReactNode;

  stickyHeader?: boolean;

  wrapperClassName?: string;

  className?: string;

  style?: CSSProperties;

  ariaLabel?: string;

  components?: Partial<TableComponents<TRow>>;
}
