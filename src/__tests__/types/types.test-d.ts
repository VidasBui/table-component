import { describe, it, expectTypeOf } from 'vitest';
import { createColumns, sortData, useTableSort } from '../../index';
import type {
  ColumnDef,
  SortState,
  SortComparator,
  UsePaginationResult,
  UseSortingResult,
} from '../../index';

interface Product {
  id: number;
  name: string;
  price: number;
}

describe('createColumns types', () => {
  it('infers TRow from the array elements', () => {
    const cols = createColumns<Product>([{ key: 'id', header: '#' }]);
    expectTypeOf(cols).toEqualTypeOf<ColumnDef<Product>[]>();
  });

  it('render function receives the correct row type', () => {
    const cols = createColumns<Product>([
      { key: 'price', header: 'Price', render: (row) => `${row.price}` },
    ]);
    type RenderFn = NonNullable<(typeof cols)[0]['render']>;
    expectTypeOf<RenderFn>().parameter(0).toEqualTypeOf<Product>();
  });
});

describe('sortData types', () => {
  it('returns the same array type as the input', () => {
    const data: Product[] = [];
    const result = sortData(data, undefined);
    expectTypeOf(result).toEqualTypeOf<Product[]>();
  });

  it('SortComparator receives correct row type and direction', () => {
    type Cmp = SortComparator<Product>;
    expectTypeOf<Cmp>().parameter(0).toEqualTypeOf<Product>();
    expectTypeOf<Cmp>().parameter(2).toEqualTypeOf<'asc' | 'desc'>();
    expectTypeOf<Cmp>().returns.toEqualTypeOf<number>();
  });
});

describe('usePagination types', () => {
  it('pageItems is generic and preserves element type', () => {
    type PageItems = UsePaginationResult['pageItems'];
    expectTypeOf<PageItems>().toMatchTypeOf<(data: Product[]) => Product[]>();
  });

  it('goToPage accepts a number', () => {
    type GoToPage = UsePaginationResult['goToPage'];
    expectTypeOf<GoToPage>().parameter(0).toEqualTypeOf<number>();
  });
});

describe('useSorting types', () => {
  it('sortedData is generic and preserves the element type', () => {
    type SortedData = UseSortingResult<Product>['sortedData'];
    type Result = ReturnType<SortedData>;
    expectTypeOf<Result>().toEqualTypeOf<Product[]>();
  });

  it('sortState is SortState | undefined', () => {
    type State = UseSortingResult<Product>['sortState'];
    expectTypeOf<State>().toEqualTypeOf<SortState | undefined>();
  });

  it('isSorted is boolean', () => {
    type IsSorted = UseSortingResult<Product>['isSorted'];
    expectTypeOf<IsSorted>().toEqualTypeOf<boolean>();
  });
});

describe('useTableSort types', () => {
  it('toggle accepts a string column key', () => {
    type Toggle = ReturnType<typeof useTableSort>['toggle'];
    expectTypeOf<Toggle>().parameter(0).toEqualTypeOf<string>();
  });

  it('sort is SortState | undefined', () => {
    type Sort = ReturnType<typeof useTableSort>['sort'];
    expectTypeOf<Sort>().toEqualTypeOf<SortState | undefined>();
  });
});
