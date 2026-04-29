import { Eye, FilterLines, UserPlus01 } from '@untitledui/icons';
import Badge from './Badge';
import { Table, TableCard } from './ui/Table';

function formatAmount(tx) {
  const amt = tx.totalAmount ?? tx.amount ?? 0;
  return new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amt);
}

const COLUMNS = [
  { id: 'taskId',           label: 'Task ID',       isRowHeader: true },
  { id: 'type',             label: 'Type' },
  { id: 'businessUnit',     label: 'Business Unit' },
  { id: 'bankAccount',      label: 'Account' },
  { id: 'date',             label: 'Date',          allowsSorting: true },
  { id: 'amount',           label: 'Amount',        allowsSorting: true },
  { id: 'drCr',             label: 'DR/CR' },
  { id: 'currency',         label: 'Currency' },
  { id: 'statusFromSystem', label: 'Status' },
  { id: 'assignedTo',       label: 'Assigned To' },
  { id: 'actions',          label: '' },
];

export default function TransactionTable({ transactions, onSelect, sortKey, sortDir, onSort }) {
  return (
    <TableCard.Root>
      {/* Toolbar */}
      <TableCard.Header
        title={
          <><span className="font-semibold text-gray-900">{transactions.length}</span> transactions</>
        }
        contentTrailing={
          <div className="flex items-center gap-2">
            <button className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer">
              <FilterLines className="w-4 h-4" />
              Filters
            </button>
            <button className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700 cursor-pointer">
              <UserPlus01 className="w-4 h-4" />
              Allocate
            </button>
          </div>
        }
      />

      {/* Table */}
      <Table
        selectionMode="multiple"
        selectionBehavior="toggle"
        sortDescriptor={
          sortKey
            ? { column: sortKey, direction: sortDir === 'asc' ? 'ascending' : 'descending' }
            : undefined
        }
        onSortChange={({ column }) => onSort(column)}
        onAction={(key) => {
          const tx = transactions.find(t => String(t.taskId) === String(key));
          if (tx) onSelect(tx);
        }}
        aria-label="Transactions"
      >
        <Table.Header>
          {COLUMNS.map(col => (
            <Table.Head
              key={col.id}
              id={col.id}
              isRowHeader={col.isRowHeader}
              allowsSorting={col.allowsSorting}
              label={col.label}
            />
          ))}
        </Table.Header>

        <Table.Body
          renderEmptyState={() => (
            <div className="px-4 py-12 text-center text-sm text-gray-400">
              No transactions found.
            </div>
          )}
        >
          {transactions.map((tx) => (
            <Table.Row key={tx.taskId} id={tx.taskId}>
              {/* Task ID */}
              <Table.Cell>
                <span className="text-sm font-medium text-brand-600 hover:text-brand-700">
                  {tx.taskId}
                </span>
              </Table.Cell>

              {/* Type */}
              <Table.Cell>
                <Badge label={tx.type} variant="type" />
              </Table.Cell>

              {/* Business Unit */}
              <Table.Cell>
                <span className="text-sm text-gray-600">{tx.businessUnit}</span>
              </Table.Cell>

              {/* Bank Account */}
              <Table.Cell>
                <span className="text-sm text-gray-600 font-mono">{tx.bankAccount}</span>
              </Table.Cell>

              {/* Date */}
              <Table.Cell>
                <span className="text-sm text-gray-600">{tx.date}</span>
              </Table.Cell>

              {/* Amount */}
              <Table.Cell>
                <span className={`text-sm font-medium ${tx.drCr === 'CR' ? 'text-green-600' : 'text-red-500'}`}>
                  {tx.drCr === 'CR' ? '+' : '−'}{formatAmount(tx)}
                </span>
              </Table.Cell>

              {/* DR/CR badge */}
              <Table.Cell>
                <Badge label={tx.drCr} variant="drCr" />
              </Table.Cell>

              {/* Currency */}
              <Table.Cell>
                <span className="text-sm text-gray-500 font-medium">{tx.currency}</span>
              </Table.Cell>

              {/* Status */}
              <Table.Cell>
                <Badge label={tx.statusFromSystem} variant="status" />
              </Table.Cell>

              {/* Assigned To */}
              <Table.Cell>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-xs font-medium text-gray-600 flex-shrink-0">
                    {(tx.assignedTo || '?').charAt(0).toUpperCase()}
                  </div>
                  <span className="text-sm text-gray-600 truncate max-w-[5rem]">{tx.assignedTo}</span>
                </div>
              </Table.Cell>

              {/* Actions */}
              <Table.Cell>
                <button
                  onPress={(e) => { e?.stopPropagation?.(); onSelect(tx); }}
                  onClick={(e) => { e.stopPropagation(); onSelect(tx); }}
                  className="opacity-0 group-hover:opacity-100 p-1.5 text-gray-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-all cursor-pointer"
                >
                  <Eye className="w-4 h-4" />
                </button>
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>

      {/* Pagination */}
      <div className="px-5 py-3.5 border-t border-gray-200 flex items-center justify-between">
        {/* <p className="text-sm text-gray-500">
          Showing{' '}
          <span className="font-medium text-gray-900">1–{transactions.length}</span>
          {' '}of{' '}
          <span className="font-medium text-gray-900">{transactions.length}</span>
        </p> */}
        <div className="flex items-center gap-1">
          <button className="px-3 py-1.5 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-40 cursor-pointer" disabled>
            Previous
          </button>
          <button className="px-3 py-1.5 text-sm font-medium text-white bg-brand-600 rounded-lg cursor-pointer">
            1
          </button>
          <button className="px-3 py-1.5 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-40 cursor-pointer" disabled>
            Next
          </button>
        </div>
      </div>
    </TableCard.Root>
  );
}
