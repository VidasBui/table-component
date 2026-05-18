import type { CSSProperties, ReactNode } from 'react';
import type { UsePaginationResult } from '../../hooks/usePagination';

export interface PaginationLabels {

  previous?: string;

  next?: string;

  rowsPerPage?: string;

  navigationLabel?: string;

  ellipsisLabel?: string;
}

export interface PaginationProps {

  pagination: UsePaginationResult;

  showPageSizeSelector?: boolean;

  showItemCount?: boolean;

  children?: ReactNode;

  labels?: PaginationLabels;

  className?: string;

  style?: CSSProperties;
}
