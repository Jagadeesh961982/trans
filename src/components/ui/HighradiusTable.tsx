import { createContext, useContext, useRef, type ComponentProps } from 'react';
import { Table, TableCard } from '../untitleduicomponents/application/table/table';

// react-aria-components' TableHeader manages its own <tr> internally and expects
// Column children directly — not Row > Column. This context flag lets
// HighradiusTableRow render transparently when nested inside HighradiusTableHeader,
// so callers don't need to change their thead > tr > th structure.
const TableHeaderCtx = createContext(false);

// Tracks column render order so the first HighradiusTableHead can auto-set isRowHeader.
// React Aria requires at least one Column with isRowHeader={true}.
const ColumnIdxCtx = createContext<{ current: number }>({ current: 0 });

export const HighradiusTable = ({
  'aria-label': ariaLabel = 'data table',
  ...props
}: ComponentProps<typeof Table>) => <Table aria-label={ariaLabel} {...props} />;

export const HighradiusTableHeader = ({ children, ...props }: ComponentProps<typeof Table.Header>) => {
  const columnIdx = useRef(0);
  columnIdx.current = 0; // reset on each render so first column is always detected
  return (
    <ColumnIdxCtx.Provider value={columnIdx}>
      <TableHeaderCtx.Provider value={true}>
        <Table.Header {...props}>{children}</Table.Header>
      </TableHeaderCtx.Provider>
    </ColumnIdxCtx.Provider>
  );
};

export const HighradiusTableBody = Table.Body;

// In header context: renders as a fragment — its HighradiusTableHead children
// flow directly into Table.Header as react-aria Columns.
// In body context: renders as Table.Row; maps onClick → onAction because
// react-aria removes onClick from Row's allowed DOM props.
export const HighradiusTableRow = ({
  className = '',
  onClick,
  children,
  ...props
}: ComponentProps<typeof Table.Row> & { onClick?: () => void }) => {
  const inHeader = useContext(TableHeaderCtx);
  if (inHeader) return <>{children}</>;
  return (
    <Table.Row className={`h-auto ${className}`} onAction={onClick} {...props}>
      {children}
    </Table.Row>
  );
};

export const HighradiusTableHead = ({ isRowHeader: isRowHeaderProp, ...props }: ComponentProps<typeof Table.Head>) => {
  const columnIdx = useContext(ColumnIdxCtx);
  const myIndex = ++columnIdx.current;
  return <Table.Head isRowHeader={isRowHeaderProp ?? (myIndex === 1)} {...props} />;
};
export const HighradiusTableCell = Table.Cell;
export const HighradiusTableCard = TableCard;
