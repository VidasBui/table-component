import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useSorting } from './useSorting';

interface Employee {
  id: number;
  name: string;
  salary: number;
}

const employees: Employee[] = [
  { id: 1, name: 'Charlie', salary: 80000 },
  { id: 2, name: 'Alice',   salary: 95000 },
  { id: 3, name: 'Bob',     salary: 70000 },
];

describe('useSorting', () => {


  it('starts with no sort active', () => {
    const { result } = renderHook(() => useSorting<Employee>());
    expect(result.current.sortState).toBeUndefined();
    expect(result.current.isSorted).toBe(false);
  });

  it('accepts an initialSort option', () => {
    const { result } = renderHook(() =>
      useSorting<Employee>({ initialSort: { columnKey: 'name', direction: 'asc' } }),
    );
    expect(result.current.sortState).toEqual({ columnKey: 'name', direction: 'asc' });
    expect(result.current.isSorted).toBe(true);
  });



  it('sets asc on first call for a column', () => {
    const { result } = renderHook(() => useSorting<Employee>());
    act(() => result.current.onSortChange({ columnKey: 'name', direction: 'asc' }));
    expect(result.current.sortState).toEqual({ columnKey: 'name', direction: 'asc' });
  });

  it('cycles to desc on second call for the same column', () => {
    const { result } = renderHook(() =>
      useSorting<Employee>({ initialSort: { columnKey: 'name', direction: 'asc' } }),
    );
    act(() => result.current.onSortChange({ columnKey: 'name', direction: 'desc' }));
    expect(result.current.sortState).toEqual({ columnKey: 'name', direction: 'desc' });
  });

  it('resets to asc when switching to a different column', () => {
    const { result } = renderHook(() =>
      useSorting<Employee>({ initialSort: { columnKey: 'name', direction: 'desc' } }),
    );
    act(() => result.current.onSortChange({ columnKey: 'salary', direction: 'asc' }));
    expect(result.current.sortState).toEqual({ columnKey: 'salary', direction: 'asc' });
  });



  it('clearSort sets sortState to undefined', () => {
    const { result } = renderHook(() =>
      useSorting<Employee>({ initialSort: { columnKey: 'name', direction: 'asc' } }),
    );
    act(() => result.current.clearSort());
    expect(result.current.sortState).toBeUndefined();
    expect(result.current.isSorted).toBe(false);
  });



  it('sortedData returns the original reference when no sort is active', () => {
    const { result } = renderHook(() => useSorting<Employee>());
    expect(result.current.sortedData(employees)).toBe(employees);
  });

  it('sortedData returns sorted array ascending', () => {
    const { result } = renderHook(() =>
      useSorting<Employee>({ initialSort: { columnKey: 'name', direction: 'asc' } }),
    );
    const sorted = result.current.sortedData(employees);
    expect(sorted.map((e) => e.name)).toEqual(['Alice', 'Bob', 'Charlie']);
  });

  it('sortedData uses custom comparator when provided', () => {
    const { result } = renderHook(() =>
      useSorting<Employee>({
        initialSort: { columnKey: 'salary', direction: 'asc' },
        comparators: {
          salary: (a, b, dir) => (dir === 'asc' ? a.salary - b.salary : b.salary - a.salary),
        },
      }),
    );
    const sorted = result.current.sortedData(employees);
    expect(sorted.map((e) => e.salary)).toEqual([70000, 80000, 95000]);
  });



  it('calls onSortChange callback in controlled mode', () => {
    const onSortChange = vi.fn();
    const { result } = renderHook(() =>
      useSorting<Employee>({
        sortState: { columnKey: 'name', direction: 'asc' },
        onSortChange,
      }),
    );
    act(() => result.current.onSortChange({ columnKey: 'salary', direction: 'asc' }));
    expect(onSortChange).toHaveBeenCalledWith({ columnKey: 'salary', direction: 'asc' });
  });

  it('calls onSortChange with undefined when clearSort is called in controlled mode', () => {
    const onSortChange = vi.fn();
    const { result } = renderHook(() =>
      useSorting<Employee>({
        sortState: { columnKey: 'name', direction: 'asc' },
        onSortChange,
      }),
    );
    act(() => result.current.clearSort());
    expect(onSortChange).toHaveBeenCalledWith(undefined);
  });
});
