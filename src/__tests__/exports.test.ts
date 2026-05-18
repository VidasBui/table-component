
import { describe, it, expect } from 'vitest';


import {

  Table,
  Pagination,

  usePagination,
  useSorting,
  useTableSort,
  useTableContext,

  createColumns,
  sortData,
} from '../index';

describe('Public API exports', () => {

  it('exports Table as a function/component', () => {
    expect(Table).toBeTypeOf('function');
  });

  it('exports Pagination as a function/component', () => {
    expect(Pagination).toBeTypeOf('function');
  });


  it('exports usePagination as a function', () => {
    expect(usePagination).toBeTypeOf('function');
  });

  it('exports useSorting as a function', () => {
    expect(useSorting).toBeTypeOf('function');
  });

  it('exports useTableSort as a function', () => {
    expect(useTableSort).toBeTypeOf('function');
  });

  it('exports useTableContext as a function', () => {
    expect(useTableContext).toBeTypeOf('function');
  });


  it('exports createColumns as a function', () => {
    expect(createColumns).toBeTypeOf('function');
  });

  it('exports sortData as a function', () => {
    expect(sortData).toBeTypeOf('function');
  });
});


import type {
  TableProps,
  ColumnDef,
  SortDirection,
  SortState,
  HeaderCellContext,
  TableContextValue,
  TableComponents,
  WrapperProps,
  HeaderRowProps,
  BodyRowProps,
  PaginationProps,
  PaginationLabels,
  UsePaginationOptions,
  UsePaginationResult,
  UseSortingOptions,
  UseSortingResult,
  SortComparator,
  ColumnComparators,
} from '../index';


type _TypeExportCheck = {
  tableProps: TableProps;
  columnDef: ColumnDef;
  sortDirection: SortDirection;
  sortState: SortState;
  headerCellContext: HeaderCellContext;
  tableContextValue: TableContextValue;
  tableComponents: TableComponents;
  wrapperProps: WrapperProps;
  headerRowProps: HeaderRowProps;
  bodyRowProps: BodyRowProps;
  paginationProps: PaginationProps;
  paginationLabels: PaginationLabels;
  usePaginationOptions: UsePaginationOptions;
  usePaginationResult: UsePaginationResult;
  useSortingOptions: UseSortingOptions;
  useSortingResult: UseSortingResult;
  sortComparator: SortComparator<unknown>;
  columnComparators: ColumnComparators<unknown>;
};


const _exhaustiveCheck: _TypeExportCheck | undefined = undefined;
void _exhaustiveCheck;
