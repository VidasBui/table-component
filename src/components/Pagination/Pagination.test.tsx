import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { Pagination } from './Pagination';
import type { UsePaginationResult } from '../../hooks/usePagination';

function makePagination(overrides: Partial<UsePaginationResult> = {}): UsePaginationResult {
  return {
    page: 1,
    pageSize: 10,
    totalPages: 5,
    totalItems: 50,
    pageSizeOptions: [10, 25, 50],
    pageItems: (data) => data.slice(0, 10),
    goToPage: vi.fn(),
    nextPage: vi.fn(),
    prevPage: vi.fn(),
    canPrevPage: false,
    canNextPage: true,
    setPageSize: vi.fn(),
    pageRange: [1, 2, 3, 4, 5],
    firstItem: 1,
    lastItem: 10,
    ...overrides,
  };
}

describe('Pagination', () => {
  it('renders a nav landmark with default accessible label', () => {
    render(<Pagination pagination={makePagination()} />);
    expect(screen.getByRole('navigation', { name: 'Pagination navigation' })).toBeInTheDocument();
  });

  it('renders previous and next buttons', () => {
    render(<Pagination pagination={makePagination()} />);
    expect(screen.getByRole('button', { name: /previous/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /next/i })).toBeInTheDocument();
  });

  it('renders a button for each page in pageRange', () => {
    render(<Pagination pagination={makePagination()} />);

    expect(screen.getByRole('button', { name: 'Go to page 3' })).toBeInTheDocument();
  });

  it('marks the current page with aria-current="page"', () => {
    render(<Pagination pagination={makePagination({ page: 2 })} />);
    expect(screen.getByRole('button', { name: 'Go to page 2' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('button', { name: 'Go to page 1' })).not.toHaveAttribute(
      'aria-current',
    );
  });

  it('shows item count by default', () => {
    render(<Pagination pagination={makePagination()} />);
    expect(screen.getByText('1–10 of 50')).toBeInTheDocument();
  });

  it('hides item count when showItemCount=false', () => {
    render(<Pagination pagination={makePagination()} showItemCount={false} />);
    expect(screen.queryByText(/of 50/)).not.toBeInTheDocument();
  });

  it('hides item count when totalItems is 0', () => {
    render(
      <Pagination pagination={makePagination({ totalItems: 0, firstItem: 0, lastItem: 0 })} />,
    );
    expect(screen.queryByText(/of 0/)).not.toBeInTheDocument();
  });

  it('disables Prev button when canPrevPage is false', () => {
    render(<Pagination pagination={makePagination({ canPrevPage: false })} />);
    expect(screen.getByRole('button', { name: /previous/i })).toBeDisabled();
  });

  it('disables Next button when canNextPage is false', () => {
    render(<Pagination pagination={makePagination({ canNextPage: false })} />);
    expect(screen.getByRole('button', { name: /next/i })).toBeDisabled();
  });

  it('enables Prev button when canPrevPage is true', () => {
    render(<Pagination pagination={makePagination({ canPrevPage: true })} />);
    expect(screen.getByRole('button', { name: /previous/i })).not.toBeDisabled();
  });

  it('calls prevPage when Prev button is clicked', async () => {
    const user = userEvent.setup();
    const prevPage = vi.fn();
    render(<Pagination pagination={makePagination({ canPrevPage: true, prevPage })} />);
    await user.click(screen.getByRole('button', { name: /previous/i }));
    expect(prevPage).toHaveBeenCalledOnce();
  });

  it('calls nextPage when Next button is clicked', async () => {
    const user = userEvent.setup();
    const nextPage = vi.fn();
    render(<Pagination pagination={makePagination({ nextPage })} />);
    await user.click(screen.getByRole('button', { name: /next/i }));
    expect(nextPage).toHaveBeenCalledOnce();
  });

  it('calls goToPage with correct page number when a page button is clicked', async () => {
    const user = userEvent.setup();
    const goToPage = vi.fn();
    render(<Pagination pagination={makePagination({ goToPage })} />);
    await user.click(screen.getByRole('button', { name: 'Go to page 3' }));
    expect(goToPage).toHaveBeenCalledWith(3);
  });

  it('renders ellipsis spans for null entries in pageRange', () => {
    const pageRange = [1, null, 5, 6, 7, null, 20];
    render(<Pagination pagination={makePagination({ pageRange, totalPages: 20 })} />);
    const ellipses = document.querySelectorAll('.rtl-pg-ellipsis');
    expect(ellipses).toHaveLength(2);
  });

  it('does not render page-size selector by default', () => {
    render(<Pagination pagination={makePagination()} />);
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
  });

  it('renders page-size selector when showPageSizeSelector=true', () => {
    render(<Pagination pagination={makePagination()} showPageSizeSelector />);
    expect(screen.getByRole('combobox')).toBeInTheDocument();
  });

  it('calls setPageSize with the selected value', async () => {
    const user = userEvent.setup();
    const setPageSize = vi.fn();
    render(<Pagination pagination={makePagination({ setPageSize })} showPageSizeSelector />);
    await user.selectOptions(screen.getByRole('combobox'), '25');
    expect(setPageSize).toHaveBeenCalledWith(25);
  });

  it('applies custom previous / next labels', () => {
    render(
      <Pagination
        pagination={makePagination()}
        labels={{ previous: '← Back', next: 'Forward →' }}
      />,
    );
    expect(screen.getByRole('button', { name: /previous/i })).toHaveTextContent('← Back');
    expect(screen.getByRole('button', { name: /next/i })).toHaveTextContent('Forward →');
  });

  it('applies a custom navigation label to the nav landmark', () => {
    render(
      <Pagination
        pagination={makePagination()}
        labels={{ navigationLabel: 'Employee table nav' }}
      />,
    );
    expect(screen.getByRole('navigation', { name: 'Employee table nav' })).toBeInTheDocument();
  });

  it('applies className to the nav element', () => {
    render(<Pagination pagination={makePagination()} className="custom-pg" />);
    expect(screen.getByRole('navigation')).toHaveClass('custom-pg');
  });

  it('applies style to the nav element', () => {
    render(<Pagination pagination={makePagination()} style={{ marginTop: '8px' }} />);
    expect(screen.getByRole('navigation')).toHaveStyle({ marginTop: '8px' });
  });

  it('renders children inside the nav', () => {
    render(
      <Pagination pagination={makePagination()}>
        <input aria-label="Jump to page" />
      </Pagination>,
    );
    expect(screen.getByRole('textbox', { name: 'Jump to page' })).toBeInTheDocument();
  });
});
