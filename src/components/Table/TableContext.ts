import { createContext, useContext } from 'react';
import type { TableContextValue } from './Table.types';

export const TableContext = createContext<TableContextValue | null>(null);

export function useTableContext(): TableContextValue {
  const ctx = useContext(TableContext);
  if (ctx === null) {
    throw new Error(
      '[react-table-lib] useTableContext must be called inside a <Table> component.',
    );
  }
  return ctx;
}
