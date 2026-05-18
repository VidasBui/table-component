import React from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { Table } from './Table';
import { useTableContext } from './TableContext';
import type { ColumnDef, BodyRowProps, HeaderCellContext } from './Table.types';

interface Person {
  id: number;
  name: string;
  age: number;
}

const columns: ColumnDef<Person>[] = [
  { key: 'name', header: 'Name', sortable: true },
  { key: 'age', header: 'Age', sortable: true },
];

const data: Person[] = [
  { id: 1, name: 'Alice', age: 30 },
  { id: 2, name: 'Bob', age: 25 },
];

describe('Table', () => {


  it('renders column headers', () => {
    render(<Table columns={columns} data={data} getRowKey={(r) => r.id} />);
    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByText('Age')).toBeInTheDocument();
  });

  it('renders data rows', () => {
    render(<Table columns={columns} data={data} getRowKey={(r) => r.id} />);
    expect(screen.getByText('Alice')).toBeInTheDocument();
    expect(screen.getByText('30')).toBeInTheDocument();
  });

  it('renders a caption element', () => {
    render(<Table columns={columns} data={data} caption="Employee list" />);
    const caption = screen.getByText('Employee list');
    expect(caption.tagName).toBe('CAPTION');
  });

  it('does not set aria-label when a caption is provided', () => {
    render(
      <Table columns={columns} data={data} caption="Employee list" ariaLabel="should be ignored" />,
    );
    const table = screen.getByRole('table');
    expect(table).not.toHaveAttribute('aria-label');
  });

  it('uses a custom render function for cells', () => {
    const colsWithRender: ColumnDef<Person>[] = [
      {
        key: 'name',
        header: 'Name',
        render: (row) => <strong data-testid="custom">{row.name.toUpperCase()}</strong>,
      },
    ];
    render(<Table columns={colsWithRender} data={data} />);
    expect(screen.getAllByTestId('custom')[0]).toHaveTextContent('ALICE');
  });

  it('applies column align to body cells', () => {
    const colsAligned: ColumnDef<Person>[] = [
      { key: 'name', header: 'Name' },
      { key: 'age', header: 'Age', align: 'right' },
    ];
    render(<Table columns={colsAligned} data={data} />);
    const ageCells = screen.getAllByRole('cell').filter((td) => td.textContent === '30' || td.textContent === '25');
    ageCells.forEach((td) => expect(td).toHaveStyle({ textAlign: 'right' }));
  });



  it('shows empty message when data is empty', () => {
    render(<Table columns={columns} data={[]} emptyMessage="Nothing here" />);
    expect(screen.getByText('Nothing here')).toBeInTheDocument();
  });

  it('shows default empty message', () => {
    render(<Table columns={columns} data={[]} />);
    expect(screen.getByText('No data available.')).toBeInTheDocument();
  });



  it('renders skeleton rows when isLoading is true', () => {
    render(<Table columns={columns} data={[]} isLoading loadingRowCount={3} />);

    const hiddenRows = document.querySelectorAll('tbody tr[aria-hidden="true"]');
    expect(hiddenRows).toHaveLength(3);
  });

  it('hides data when isLoading is true', () => {
    render(<Table columns={columns} data={data} isLoading />);
    expect(screen.queryByText('Alice')).not.toBeInTheDocument();
  });

  it('sets aria-busy on the table while loading', () => {
    render(<Table columns={columns} data={data} isLoading />);
    expect(screen.getByRole('table')).toHaveAttribute('aria-busy', 'true');
  });

  it('clears aria-busy when not loading', () => {
    render(<Table columns={columns} data={data} />);
    expect(screen.getByRole('table')).toHaveAttribute('aria-busy', 'false');
  });



  it('calls onSortChange when a sortable header button is clicked (controlled)', async () => {
    const user = userEvent.setup();
    const onSortChange = vi.fn();
    render(
      <Table
        columns={columns}
        data={data}
        sortState={{ columnKey: 'name', direction: 'asc' }}
        onSortChange={onSortChange}
      />,
    );
    const ageHeader = screen.getByRole('columnheader', { name: /Age/i });
    await user.click(within(ageHeader).getByRole('button'));
    expect(onSortChange).toHaveBeenCalledWith({ columnKey: 'age', direction: 'asc' });
  });

  it('toggles sort direction on second click (controlled)', async () => {
    const user = userEvent.setup();
    const onSortChange = vi.fn();
    render(
      <Table
        columns={columns}
        data={data}
        sortState={{ columnKey: 'name', direction: 'asc' }}
        onSortChange={onSortChange}
      />,
    );
    const nameHeader = screen.getByRole('columnheader', { name: /Name/i });
    await user.click(within(nameHeader).getByRole('button'));
    expect(onSortChange).toHaveBeenCalledWith({ columnKey: 'name', direction: 'desc' });
  });

  it('cycles aria-sort through ascending → descending in uncontrolled mode', async () => {
    const user = userEvent.setup();
    render(<Table columns={columns} data={data} getRowKey={(r) => r.id} />);
    const nameHeader = screen.getByRole('columnheader', { name: /Name/i });

    expect(nameHeader).toHaveAttribute('aria-sort', 'none');

    await user.click(within(nameHeader).getByRole('button'));
    expect(nameHeader).toHaveAttribute('aria-sort', 'ascending');

    await user.click(within(nameHeader).getByRole('button'));
    expect(nameHeader).toHaveAttribute('aria-sort', 'descending');
  });

  it('sort button is keyboard-activatable', async () => {
    const user = userEvent.setup();
    const onSortChange = vi.fn();
    render(
      <Table
        columns={columns}
        data={data}
        sortState={{ columnKey: 'name', direction: 'asc' }}
        onSortChange={onSortChange}
      />,
    );
    const ageHeader = screen.getByRole('columnheader', { name: /Age/i });
    within(ageHeader).getByRole('button').focus();
    await user.keyboard('{Enter}');
    expect(onSortChange).toHaveBeenCalled();
  });



  it('fires onRowClick with correct row data', async () => {
    const user = userEvent.setup();
    const onRowClick = vi.fn();
    render(<Table columns={columns} data={data} getRowKey={(r) => r.id} onRowClick={onRowClick} />);
    await user.click(screen.getByText('Alice'));
    expect(onRowClick).toHaveBeenCalledWith(data[0], 0);
  });

  it('fires onRowClick on keyboard Enter', async () => {
    const user = userEvent.setup();
    const onRowClick = vi.fn();
    render(<Table columns={columns} data={data} getRowKey={(r) => r.id} onRowClick={onRowClick} />);
    const rows = screen.getAllByRole('row');

    rows[1].focus();
    await user.keyboard('{Enter}');
    expect(onRowClick).toHaveBeenCalledWith(data[0], 0);
  });

  it('applies rowClassName to the correct rows', () => {
    render(
      <Table
        columns={columns}
        data={data}
        getRowKey={(r) => r.id}
        rowClassName={(row) => (row.id === 1 ? 'highlighted' : undefined)}
      />,
    );
    const rows = screen.getAllByRole('row');
    expect(rows[1]).toHaveClass('highlighted');
    expect(rows[2]).not.toHaveClass('highlighted');
  });



  it('renders custom header via renderHeader', () => {
    const colsWithCustomHeader: ColumnDef<Person>[] = [
      {
        key: 'name',
        header: 'Name',
        sortable: true,
        renderHeader: ({ isSorted }) => (
          <span data-testid="custom-header">{isSorted ? 'Sorted!' : 'Name'}</span>
        ),
      },
      { key: 'age', header: 'Age' },
    ];
    render(<Table columns={colsWithCustomHeader} data={data} />);
    expect(screen.getByTestId('custom-header')).toHaveTextContent('Name');
  });

  it('renderHeader receives isSorted=true when the column is active', () => {
    const colsWithCustomHeader: ColumnDef<Person>[] = [
      {
        key: 'name',
        header: 'Name',
        sortable: true,
        renderHeader: ({ isSorted }: HeaderCellContext<Person>) => (
          <span data-testid="custom-header">{isSorted ? 'SORTED' : 'Name'}</span>
        ),
      },
      { key: 'age', header: 'Age' },
    ];
    render(
      <Table
        columns={colsWithCustomHeader}
        data={data}
        sortState={{ columnKey: 'name', direction: 'asc' }}
        onSortChange={vi.fn()}
      />,
    );
    expect(screen.getByTestId('custom-header')).toHaveTextContent('SORTED');
  });



  it('applies getCellProps attributes to body cells', () => {
    const colsWithCellProps: ColumnDef<Person>[] = [
      {
        key: 'name',
        header: 'Name',
        getCellProps: (row) => ({ 'data-name': row.name } as React.TdHTMLAttributes<HTMLTableCellElement>),
      },
      { key: 'age', header: 'Age' },
    ];
    render(<Table columns={colsWithCellProps} data={data} />);
    expect(screen.getByText('Alice').closest('td')).toHaveAttribute('data-name', 'Alice');
  });

  it('merges getCellProps className with internal className', () => {
    const colsWithClass: ColumnDef<Person>[] = [
      {
        key: 'name',
        header: 'Name',
        cellClassName: 'internal',
        getCellProps: () => ({ className: 'external' }),
      },
      { key: 'age', header: 'Age' },
    ];
    render(<Table columns={colsWithClass} data={data} />);
    const td = screen.getByText('Alice').closest('td');
    expect(td).toHaveClass('internal');
    expect(td).toHaveClass('external');
  });



  it('applies getRowProps attributes to data rows', () => {
    render(
      <Table
        columns={columns}
        data={data}
        getRowKey={(r) => r.id}
        getRowProps={(row) => ({ 'data-id': String(row.id) } as React.HTMLAttributes<HTMLTableRowElement>)}
      />,
    );
    const rows = screen.getAllByRole('row');
    expect(rows[1]).toHaveAttribute('data-id', '1');
    expect(rows[2]).toHaveAttribute('data-id', '2');
  });

  it('merges getRowProps className with rowClassName', () => {
    render(
      <Table
        columns={columns}
        data={data}
        getRowKey={(r) => r.id}
        rowClassName={() => 'from-rowClassName'}
        getRowProps={() => ({ className: 'from-getRowProps' })}
      />,
    );
    const firstDataRow = screen.getAllByRole('row')[1];
    expect(firstDataRow).toHaveClass('from-rowClassName');
    expect(firstDataRow).toHaveClass('from-getRowProps');
  });



  it('renders a custom BodyRow component', () => {
    function CustomBodyRow({ htmlProps, children }: BodyRowProps<Person>) {
      return (
        <tr {...htmlProps} data-testid="custom-row">
          {children}
        </tr>
      );
    }
    render(
      <Table
        columns={columns}
        data={data}
        getRowKey={(r) => r.id}
        components={{ BodyRow: CustomBodyRow }}
      />,
    );
    expect(screen.getAllByTestId('custom-row')).toHaveLength(2);
  });

  it('custom BodyRow receives the source row via props', () => {
    const receivedRows: Person[] = [];
    function SpyRow({ row, htmlProps, children }: BodyRowProps<Person>) {
      receivedRows.push(row);
      return <tr {...htmlProps}>{children}</tr>;
    }
    render(
      <Table
        columns={columns}
        data={data}
        getRowKey={(r) => r.id}
        components={{ BodyRow: SpyRow }}
      />,
    );
    expect(receivedRows).toEqual(data);
  });

  it('renders a custom Wrapper component', () => {
    function CustomWrapper({ className, children }: { className?: string; children: React.ReactNode }) {
      return (
        <section data-testid="custom-wrapper" className={className}>
          {children}
        </section>
      );
    }
    render(
      <Table
        columns={columns}
        data={data}
        components={{ Wrapper: CustomWrapper }}
      />,
    );
    expect(screen.getByTestId('custom-wrapper')).toBeInTheDocument();
  });



  it('useTableContext exposes sort state to descendant components', async () => {
    const user = userEvent.setup();


    function SortReadout() {
      const { sortState } = useTableContext();
      return (
        <div data-testid="readout">
          {sortState ? `${sortState.columnKey}:${sortState.direction}` : 'unsorted'}
        </div>
      );
    }

    render(
      <Table
        columns={columns}
        data={[]}
        emptyMessage={<SortReadout />}
      />,
    );


    expect(screen.getByTestId('readout')).toHaveTextContent('unsorted');


    await user.click(within(screen.getByRole('columnheader', { name: /Name/i })).getByRole('button'));
    expect(screen.getByTestId('readout')).toHaveTextContent('name:asc');
  });

  it('useTableContext throws when used outside a Table', () => {
    function BadConsumer() {
      useTableContext();
      return null;
    }

    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => render(<BadConsumer />)).toThrow(
      '[react-table-lib] useTableContext must be called inside a <Table> component.',
    );
    spy.mockRestore();
  });
});

