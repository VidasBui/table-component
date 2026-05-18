import { describe, it, expect } from 'vitest';
import { sortData } from './sortData';
import type { SortState } from '../components/Table/Table.types';

interface Row {
  id: number;
  name: string;
  score: number;
  value: string | null;
}

const rows: Row[] = [
  { id: 1, name: 'Charlie', score: 80,  value: 'b' },
  { id: 2, name: 'Alice',   score: 95,  value: null },
  { id: 3, name: 'Bob',     score: 70,  value: 'a' },
  { id: 4, name: 'Dave',    score: 95,  value: 'c' },
];

describe('sortData', () => {


  it('returns the same reference when sort is undefined', () => {
    const result = sortData(rows, undefined);
    expect(result).toBe(rows);
  });

  it('does not mutate the original array', () => {
    const copy = [...rows];
    sortData(rows, { columnKey: 'name', direction: 'asc' });
    expect(rows).toEqual(copy);
  });



  it('sorts strings ascending by default locale-aware comparison', () => {
    const sort: SortState = { columnKey: 'name', direction: 'asc' };
    const result = sortData(rows, sort);
    expect(result.map((r) => r.name)).toEqual(['Alice', 'Bob', 'Charlie', 'Dave']);
  });

  it('sorts strings descending', () => {
    const sort: SortState = { columnKey: 'name', direction: 'desc' };
    const result = sortData(rows, sort);
    expect(result.map((r) => r.name)).toEqual(['Dave', 'Charlie', 'Bob', 'Alice']);
  });

  it('sorts numerically ascending (locale numeric collation)', () => {
    const sort: SortState = { columnKey: 'score', direction: 'asc' };
    const result = sortData(rows, sort);
    expect(result.map((r) => r.score)).toEqual([70, 80, 95, 95]);
  });

  it('sorts numerically descending', () => {
    const sort: SortState = { columnKey: 'score', direction: 'desc' };
    const result = sortData(rows, sort);
    expect(result.map((r) => r.score)).toEqual([95, 95, 80, 70]);
  });



  it('handles null values without throwing', () => {
    const sort: SortState = { columnKey: 'value', direction: 'asc' };
    expect(() => sortData(rows, sort)).not.toThrow();
  });



  it('uses a custom numeric comparator for a column', () => {
    const sort: SortState = { columnKey: 'score', direction: 'asc' };
    const result = sortData(rows, sort, {
      score: (a, b, dir) => {
        const cmp = a.score - b.score;
        return dir === 'asc' ? cmp : -cmp;
      },
    });
    expect(result.map((r) => r.score)).toEqual([70, 80, 95, 95]);
  });

  it('custom comparator receives the direction argument', () => {
    const sort: SortState = { columnKey: 'score', direction: 'desc' };
    const receivedDirs: string[] = [];
    sortData(rows, sort, {
      score: (a, b, dir) => {
        receivedDirs.push(dir);
        return a.score - b.score;
      },
    });
    expect(receivedDirs.every((d) => d === 'desc')).toBe(true);
  });

  it('falls back to default comparator for columns without a custom entry', () => {
    const sort: SortState = { columnKey: 'name', direction: 'asc' };
    const result = sortData(rows, sort, {

      score: (a, b, dir) => (dir === 'asc' ? a.score - b.score : b.score - a.score),
    });
    expect(result.map((r) => r.name)).toEqual(['Alice', 'Bob', 'Charlie', 'Dave']);
  });



  it('handles an empty array', () => {
    expect(sortData([], { columnKey: 'name', direction: 'asc' })).toEqual([]);
  });

  it('handles a single-element array', () => {
    const single = [rows[0]];
    const result = sortData(single, { columnKey: 'name', direction: 'asc' });
    expect(result).toEqual(single);
  });

  it('is stable: equal rows preserve original order', () => {
    const sort: SortState = { columnKey: 'score', direction: 'asc' };

    const result = sortData(rows, sort);
    const ties = result.filter((r) => r.score === 95);
    expect(ties.map((r) => r.id)).toEqual([2, 4]);
  });
});
