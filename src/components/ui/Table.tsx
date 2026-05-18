import React from 'react';

export const Table: React.FC<React.TableHTMLAttributes<HTMLTableElement>> = ({
  children,
  className = '',
  ...props
}) => (
  <table className={`border-collapse ${className}`} {...props}>
    {children}
  </table>
);

export const TableHeader: React.FC<React.HTMLAttributes<HTMLTableSectionElement>> = ({
  children,
  ...props
}) => <thead {...props}>{children}</thead>;

export const TableBody: React.FC<React.HTMLAttributes<HTMLTableSectionElement>> = ({
  children,
  ...props
}) => <tbody {...props}>{children}</tbody>;

export const TableRow: React.FC<
  React.HTMLAttributes<HTMLTableRowElement> & { onClick?: () => void }
> = ({ children, onClick, className = '', ...props }) => (
  <tr onClick={onClick} className={className} {...props}>
    {children}
  </tr>
);

export const TableHead: React.FC<
  React.ThHTMLAttributes<HTMLTableCellElement> & { isRowHeader?: boolean }
> = ({ children, isRowHeader: _isRowHeader, className = '', ...props }) => (
  <th className={className} {...props}>
    {children}
  </th>
);

export const TableCell: React.FC<React.TdHTMLAttributes<HTMLTableCellElement>> = ({
  children,
  className = '',
  ...props
}) => (
  <td className={className} {...props}>
    {children}
  </td>
);

export const TableCard: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  children,
  className = '',
  ...props
}) => (
  <div className={`rounded-xl border border-gray-200 overflow-hidden ${className}`} {...props}>
    {children}
  </div>
);
