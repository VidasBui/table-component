import { useRef, useEffect, useMemo } from 'react';
import type { ComponentType, CSSProperties, HTMLAttributes, TdHTMLAttributes } from 'react';
import type {
  TableProps,
  WrapperProps,
  HeaderRowProps,
  BodyRowProps,
} from './Table.types';
import { useTableSort } from './useTableSort';
import { TableContext } from './TableContext';
import { injectStyles } from '../../styles/inject';

interface SortIconProps {

  direction?: 'asc' | 'desc';
}

function SortIcon({ direction }: SortIconProps) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width="10"
      height="14"
      viewBox="0 0 10 14"
      style={{ flexShrink: 0 }}
    >
      <path
        d="M5 1 L9 6 L1 6 Z"
        fill={direction === 'asc' ? 'var(--rtl-color-icon-active)' : 'var(--rtl-color-icon-inactive)'}
      />
      <path
        d="M5 13 L1 8 L9 8 Z"
        fill={direction === 'desc' ? 'var(--rtl-color-icon-active)' : 'var(--rtl-color-icon-inactive)'}
      />
    </svg>
  );
}

interface SkeletonRowProps {
  columnCount: number;

  rowIndex: number;
}

function SkeletonRow({ columnCount, rowIndex }: SkeletonRowProps) {
  return (
    <tr aria-hidden="true">
      {Array.from({ length: columnCount }, (_, colIndex) => (
        <td key={colIndex} className="rtl-td--skeleton">
          <span
            className="rtl-skeleton"
            style={{ animationDelay: `${(rowIndex * columnCount + colIndex) * 50}ms` }}
          />
        </td>
      ))}
    </tr>
  );
}

function DefaultWrapper({ className, children }: WrapperProps) {
  return (
    <div style={{ position: 'relative', overflowX: 'auto', width: '100%' }} className={className}>
      {children}
    </div>
  );
}

function DefaultHeaderRow({ children }: HeaderRowProps) {
  return <tr>{children}</tr>;
}

function DefaultBodyRow<TRow>({
  row: _row,
  rowIndex: _rowIndex,
  htmlProps,
  children,
}: BodyRowProps<TRow>) {
  return <tr {...htmlProps}>{children}</tr>;
}

function mergeRowProps(
  internal: HTMLAttributes<HTMLTableRowElement>,
  external: HTMLAttributes<HTMLTableRowElement> | undefined,
): HTMLAttributes<HTMLTableRowElement> {
  if (!external) return internal;
  return {
    ...internal,
    ...external,
    className:
      [internal.className, external.className].filter(Boolean).join(' ') || undefined,
    style: external.style ? { ...internal.style, ...external.style } : internal.style,
  };
}

function mergeCellProps(
  internal: TdHTMLAttributes<HTMLTableCellElement>,
  external: TdHTMLAttributes<HTMLTableCellElement> | undefined,
): TdHTMLAttributes<HTMLTableCellElement> {
  if (!external) return internal;
  return {
    ...internal,
    ...external,
    className:
      [internal.className, external.className].filter(Boolean).join(' ') || undefined,
    style: external.style ? { ...internal.style, ...external.style } : internal.style,
  };
}

const visuallyHidden: CSSProperties = {
  position: 'absolute',
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: 'hidden',
  clip: 'rect(0,0,0,0)',
  whiteSpace: 'nowrap',
  border: 0,
};

export function Table<TRow = Record<string, unknown>>({
  columns,
  data,
  getRowKey,

  sortState: controlledSort,
  onSortChange,

  isLoading = false,
  loadingRowCount = 5,
  loadingMessage = 'Loading data\u2026',
  emptyMessage = 'No data available.',

  onRowClick,
  rowClassName,
  getRowProps,

  caption,
  stickyHeader = false,
  wrapperClassName,
  className,
  style,
  ariaLabel,

  components,
}: TableProps<TRow>) {

  useEffect(() => {
    injectStyles();
  }, []);

  const Wrapper = (components?.Wrapper ?? DefaultWrapper) as ComponentType<WrapperProps>;
  const HeaderRow = (components?.HeaderRow ?? DefaultHeaderRow) as ComponentType<HeaderRowProps>;
  const BodyRow = (
    components?.BodyRow ?? (DefaultBodyRow as ComponentType<BodyRowProps<TRow>>)
  );

  const { sort: uncontrolledSort, toggle } = useTableSort();
  const isControlled = controlledSort !== undefined || onSortChange !== undefined;
  const activeSort = isControlled ? controlledSort : uncontrolledSort;

  const contextValue = useMemo(
    () => ({ sortState: activeSort, isLoading, columnCount: columns.length }),
    [activeSort, isLoading, columns.length],
  );

  const liveRegionRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!liveRegionRef.current) return;
    liveRegionRef.current.textContent = isLoading ? loadingMessage : '';
  }, [isLoading, loadingMessage]);

  function announceSort(columnKey: string, direction: 'asc' | 'desc') {
    if (!liveRegionRef.current) return;
    const col = columns.find((c) => c.key === columnKey);
    const label = typeof col?.header === 'string' ? col.header : columnKey;
    liveRegionRef.current.textContent = `Table sorted by ${label} ${direction === 'asc' ? 'ascending' : 'descending'}.`;
  }

  function handleHeaderClick(columnKey: string) {
    const nextDirection: 'asc' | 'desc' =
      activeSort?.columnKey === columnKey && activeSort.direction === 'asc' ? 'desc' : 'asc';
    if (isControlled) {
      onSortChange?.({ columnKey, direction: nextDirection });
    } else {
      toggle(columnKey);
    }
    announceSort(columnKey, nextDirection);
  }

  function getCellValue(row: TRow, key: string): unknown {
    return (row as Record<string, unknown>)[key];
  }

  return (

    <TableContext.Provider value={contextValue}>
      <span
        ref={liveRegionRef}
        role="status"
        aria-live="polite"
        aria-atomic="true"
        style={visuallyHidden}
      />

      <Wrapper className={wrapperClassName}>
        <table
          className={['rtl-table', className].filter(Boolean).join(' ') || undefined}
          style={style}
          aria-label={caption ? undefined : ariaLabel}
          aria-busy={isLoading}
        >
          {caption != null && (
            <caption className="rtl-caption">
              {caption}
            </caption>
          )}

          <thead>
            <HeaderRow>
              {columns.map((col) => {
                const isSorted = activeSort?.columnKey === col.key;
                const direction = isSorted ? activeSort?.direction : undefined;

                const ariaSort = col.sortable
                  ? isSorted
                    ? direction === 'asc'
                      ? ('ascending' as const)
                      : ('descending' as const)
                    : ('none' as const)
                  : undefined;

                const textAlign = col.align ?? 'left';
                const justifyContent =
                  textAlign === 'right'
                    ? 'flex-end'
                    : textAlign === 'center'
                      ? 'center'
                      : 'flex-start';

                const headerContent = col.renderHeader
                  ? col.renderHeader({ column: col, sortState: activeSort, isSorted, direction })
                  : col.header;

                const thClass = [
                  'rtl-th',
                  col.sortable ? 'rtl-th--sortable' : '',
                  stickyHeader ? 'rtl-th--sticky' : '',
                  col.headerClassName ?? col.cellClassName ?? '',
                ].filter(Boolean).join(' ');

                return (
                  <th
                    key={col.key}
                    scope="col"
                    aria-sort={ariaSort}
                    className={thClass}
                    style={{ textAlign, width: col.width, ...col.cellStyle }}
                  >
                    {col.sortable ? (
                      <button
                        type="button"
                        className="rtl-sort-btn"
                        onClick={() => handleHeaderClick(col.key)}
                        style={{ justifyContent }}
                      >
                        {headerContent}
                        <SortIcon direction={direction} />
                      </button>
                    ) : (
                      <span style={{ display: 'block' }}>{headerContent}</span>
                    )}
                  </th>
                );
              })}
            </HeaderRow>
          </thead>

          <tbody>
            {isLoading ? (
              Array.from({ length: loadingRowCount }, (_, i) => (
                <SkeletonRow key={i} columnCount={columns.length} rowIndex={i} />
              ))
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="rtl-td--empty">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              data.map((row, rowIndex) => {
                const key = getRowKey ? getRowKey(row, rowIndex) : rowIndex;
                const isClickable = onRowClick != null;
                const extraClass = rowClassName?.(row, rowIndex);
                const combinedClass =
                  [isClickable ? 'rtl-tr-clickable' : '', extraClass ?? '']
                    .filter(Boolean)
                    .join(' ') || undefined;

                const internalHtmlProps: HTMLAttributes<HTMLTableRowElement> = {
                  className: combinedClass,
                  onClick: isClickable ? () => onRowClick(row, rowIndex) : undefined,
                  tabIndex: isClickable ? 0 : undefined,
                  onKeyDown: isClickable
                    ? (e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onRowClick(row, rowIndex);
                        }
                      }
                    : undefined,
                };
                const mergedHtmlProps = mergeRowProps(
                  internalHtmlProps,
                  getRowProps?.(row, rowIndex),
                );

                return (

                  <BodyRow key={key} row={row} rowIndex={rowIndex} htmlProps={mergedHtmlProps}>
                    {columns.map((col) => {
                      const internalCellProps: TdHTMLAttributes<HTMLTableCellElement> = {
                        className: ['rtl-td', col.cellClassName].filter(Boolean).join(' ') || undefined,
                        style: {
                          textAlign: col.align ?? 'left',
                          ...col.cellStyle,
                        },
                      };

                      const mergedCellProps = mergeCellProps(
                        internalCellProps,
                        col.getCellProps?.(row, rowIndex),
                      );
                      return (
                        <td key={col.key} {...mergedCellProps}>
                          {col.render
                            ? col.render(row, rowIndex)
                            : String(getCellValue(row, col.key) ?? '')}
                        </td>
                      );
                    })}
                  </BodyRow>
                );
              })
            )}
          </tbody>
        </table>
      </Wrapper>
    </TableContext.Provider>
  );
}
