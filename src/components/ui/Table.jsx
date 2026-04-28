import { createContext, useContext } from 'react';
import {
  Cell as AriaCell,
  Collection as AriaCollection,
  Column as AriaColumn,
  Row as AriaRow,
  Table as AriaTable,
  TableBody as AriaTableBody,
  TableHeader as AriaTableHeader,
  useTableOptions,
  Checkbox as AriaCheckbox,
} from 'react-aria-components';
import { ArrowDown, ChevronSelectorVertical } from '@untitledui/icons';

function cx(...classes) {
  return classes.filter(Boolean).join(' ');
}

const TableContext = createContext({ size: 'md' });

// ── Card wrapper ────────────────────────────────────────────────────────────
function TableCardRoot({ children, className = '', size = 'md', ...props }) {
  return (
    <TableContext.Provider value={{ size }}>
      <div {...props} className={cx('overflow-hidden rounded-xl bg-white shadow-xs ring-1 ring-gray-200', className)}>
        {children}
      </div>
    </TableContext.Provider>
  );
}

// ── Card header ─────────────────────────────────────────────────────────────
function TableCardHeader({ title, badge, description, contentTrailing, className = '' }) {
  const { size } = useContext(TableContext);
  return (
    <div className={cx(
      'relative flex items-center gap-4 border-b border-gray-200 bg-white px-4 md:flex-row',
      size === 'sm' ? 'py-3.5 md:px-5' : 'py-4 md:px-5',
      className
    )}>
      <div className="flex flex-1 items-center gap-2 flex-wrap">
        <span className="text-sm font-semibold text-gray-900">{title}</span>
        {badge}
      </div>
      {contentTrailing}
    </div>
  );
}

// ── Table root ──────────────────────────────────────────────────────────────
function TableRoot({ className = '', size = 'md', children, ...props }) {
  const context = useContext(TableContext);
  return (
    <TableContext.Provider value={{ size: context?.size ?? size }}>
      <div className="overflow-x-auto">
        <AriaTable className={cx('w-full', className)} {...props}>
          {children}
        </AriaTable>
      </div>
    </TableContext.Provider>
  );
}

// ── Table header (thead) ────────────────────────────────────────────────────
function TableHeader({ columns, children, className = '', size: sizeProp, ...props }) {
  const context = useContext(TableContext);
  const { selectionBehavior, selectionMode } = useTableOptions();
  const size = sizeProp ?? context.size;

  return (
    <AriaTableHeader
      {...props}
      className={cx(
        'bg-gray-50 border-b border-gray-200',
        size === 'sm' ? 'h-9' : 'h-11',
        className
      )}
    >
      {selectionBehavior === 'toggle' && (
        <AriaColumn className={cx('relative py-2 pr-0', size === 'sm' ? 'w-9 pl-4 md:pl-5' : 'w-11 pl-4 md:pl-5')}>
          {selectionMode === 'multiple' && (
            <div className="flex items-center">
              <AriaCheckbox slot="selection" className="group/chk flex items-center cursor-pointer">
                <div className="flex h-4 w-4 items-center justify-center rounded border border-gray-300 bg-white transition-colors group-data-[selected]/chk:bg-brand-600 group-data-[selected]/chk:border-brand-600 group-data-[indeterminate]/chk:bg-brand-600 group-data-[indeterminate]/chk:border-brand-600">
                  <svg className="hidden group-data-[selected]/chk:block w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 12 12">
                    <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  <svg className="hidden group-data-[indeterminate]/chk:block w-2.5 h-2 text-white" fill="none" viewBox="0 0 12 8">
                    <path d="M2 4h8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
                  </svg>
                </div>
              </AriaCheckbox>
            </div>
          )}
        </AriaColumn>
      )}
      <AriaCollection items={columns}>{children}</AriaCollection>
    </AriaTableHeader>
  );
}

// ── Column header (th) ──────────────────────────────────────────────────────
function TableHead({ className = '', label, children, ...props }) {
  const { selectionBehavior } = useTableOptions();

  return (
    <AriaColumn
      {...props}
      className={cx(
        'relative px-3 py-3 text-left outline-none',
        selectionBehavior === 'toggle' && 'nth-2:pl-3',
        props.allowsSorting ? 'cursor-pointer' : '',
        typeof className === 'string' ? className : ''
      )}
    >
      {(state) => (
        <span className="flex items-center gap-1">
          {label && (
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wide whitespace-nowrap">
              {label}
            </span>
          )}
          {typeof children === 'function' ? children(state) : children}
          {state.allowsSorting && (
            state.sortDirection ? (
              <ArrowDown
                className={cx(
                  'w-3 h-3 stroke-[3] text-gray-500 flex-shrink-0',
                  state.sortDirection === 'ascending' && 'rotate-180'
                )}
              />
            ) : (
              <ChevronSelectorVertical size={12} strokeWidth={3} className="text-gray-400 flex-shrink-0" />
            )
          )}
        </span>
      )}
    </AriaColumn>
  );
}

// ── Table row (tr) ──────────────────────────────────────────────────────────
function TableRow({ columns, children, className = '', size: sizeProp, ...props }) {
  const context = useContext(TableContext);
  const { selectionBehavior } = useTableOptions();
  const size = sizeProp ?? context.size;

  return (
    <AriaRow
      {...props}
      className={cx(
        'relative outline-none transition-colors cursor-pointer group',
        'hover:bg-gray-50 data-[selected]:bg-brand-50',
        'focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500',
        '[&>td]:border-b [&>td]:border-gray-100 last:[&>td]:border-0',
        size === 'sm' ? 'h-14' : 'h-16',
        typeof className === 'string' ? className : ''
      )}
    >
      {selectionBehavior === 'toggle' && (
        <AriaCell className={cx('relative py-2 pr-0', size === 'sm' ? 'pl-4 md:pl-5' : 'pl-4 md:pl-5')}>
          <div className="flex items-center" onClick={e => e.stopPropagation()}>
            <AriaCheckbox slot="selection" className="group/chk flex items-center cursor-pointer">
              <div className="flex h-4 w-4 items-center justify-center rounded border border-gray-300 bg-white transition-colors group-data-[selected]/chk:bg-brand-600 group-data-[selected]/chk:border-brand-600">
                <svg className="hidden group-data-[selected]/chk:block w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 12 12">
                  <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
            </AriaCheckbox>
          </div>
        </AriaCell>
      )}
      <AriaCollection items={columns}>{children}</AriaCollection>
    </AriaRow>
  );
}

// ── Table cell (td) ─────────────────────────────────────────────────────────
function TableCell({ className = '', children, size: sizeProp, ...props }) {
  const context = useContext(TableContext);
  const { selectionBehavior } = useTableOptions();
  const size = sizeProp ?? context.size;

  return (
    <AriaCell
      {...props}
      className={cx(
        'relative text-sm text-gray-600 outline-none',
        'focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500',
        size === 'sm' ? 'px-5 py-2.5' : 'px-3 py-3',
        selectionBehavior === 'toggle' && 'nth-2:pl-3',
        typeof className === 'string' ? className : ''
      )}
    >
      {children}
    </AriaCell>
  );
}

// ── Exports ──────────────────────────────────────────────────────────────────
export const TableCard = {
  Root: TableCardRoot,
  Header: TableCardHeader,
};

const Table = TableRoot;
Table.Body  = AriaTableBody;
Table.Cell  = TableCell;
Table.Head  = TableHead;
Table.Header = TableHeader;
Table.Row   = TableRow;

export { Table };
