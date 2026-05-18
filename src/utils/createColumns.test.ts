import { describe, it, expect } from 'vitest';
import { createColumns } from './createColumns';
import type { ColumnDef } from '../components/Table/Table.types';

interface Product {
  id: number;
  name: string;
  price: number;
}

describe('createColumns', () => {
  it('returns the same array reference (identity function)', () => {
    const input: ColumnDef<Product>[] = [
      { key: 'id', header: '#' },
      { key: 'name', header: 'Name' },
    ];
    const result = createColumns<Product>(input);
    expect(result).toBe(input);
  });

  it('preserves all column properties', () => {
    const cols = createColumns<Product>([
      { key: 'id', header: '#', sortable: true, width: '60px', align: 'right' },
      { key: 'name', header: 'Name', sortable: false },
      { key: 'price', header: 'Price', render: (row) => `$${row.price}` },
    ]);

    expect(cols).toHaveLength(3);
    expect(cols[0].key).toBe('id');
    expect(cols[0].sortable).toBe(true);
    expect(cols[0].width).toBe('60px');
    expect(cols[0].align).toBe('right');
    expect(cols[2].render).toBeTypeOf('function');
  });

  it('handles an empty column array', () => {
    const cols = createColumns<Product>([]);
    expect(cols).toEqual([]);
  });

  it('render function produces correct output', () => {
    const cols = createColumns<Product>([
      {
        key: 'price',
        header: 'Price',
        render: (row) => `$${row.price.toFixed(2)}`,
      },
    ]);
    const row: Product = { id: 1, name: 'Widget', price: 9.5 };
    expect(cols[0].render!(row, 0)).toBe('$9.50');
  });
});
