
import type { ColumnDef } from '../components/Table/Table.types';

export function createColumns<TRow>(columns: ColumnDef<TRow>[]): ColumnDef<TRow>[] {
  return columns;
}
