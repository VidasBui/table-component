import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useTableSort } from './useTableSort';

describe('useTableSort', () => {
  it('initialises with undefined sort when no initial value given', () => {
    const { result } = renderHook(() => useTableSort());
    expect(result.current.sort).toBeUndefined();
  });

  it('accepts an initial sort state', () => {
    const { result } = renderHook(() =>
      useTableSort({ columnKey: 'name', direction: 'asc' }),
    );
    expect(result.current.sort).toEqual({ columnKey: 'name', direction: 'asc' });
  });

  it('sets sort to asc on first click of a column', () => {
    const { result } = renderHook(() => useTableSort());
    act(() => result.current.toggle('name'));
    expect(result.current.sort).toEqual({ columnKey: 'name', direction: 'asc' });
  });

  it('toggles from asc to desc on second click', () => {
    const { result } = renderHook(() => useTableSort());
    act(() => result.current.toggle('name'));
    act(() => result.current.toggle('name'));
    expect(result.current.sort).toEqual({ columnKey: 'name', direction: 'desc' });
  });

  it('clears sort on third click (desc → undefined)', () => {
    const { result } = renderHook(() => useTableSort());
    act(() => result.current.toggle('name'));
    act(() => result.current.toggle('name'));
    act(() => result.current.toggle('name'));
    expect(result.current.sort).toBeUndefined();
  });

  it('resets to asc when switching to a different column', () => {
    const { result } = renderHook(() => useTableSort());
    act(() => result.current.toggle('name'));
    act(() => result.current.toggle('name'));
    act(() => result.current.toggle('age'));
    expect(result.current.sort).toEqual({ columnKey: 'age', direction: 'asc' });
  });

  it('toggle is stable (same reference across renders)', () => {
    const { result, rerender } = renderHook(() => useTableSort());
    const first = result.current.toggle;
    rerender();
    expect(result.current.toggle).toBe(first);
  });
});
