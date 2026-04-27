import { Eye, ArrowNarrowUp, ArrowNarrowDown, FilterLines, UserPlus01 } from '@untitledui/icons';
import Badge from './Badge';

const columns = [
  { key: 'taskId', label: 'Task ID', width: 'w-28' },
  { key: 'type', label: 'Type', width: 'w-24' },
  { key: 'businessUnit', label: 'Business Unit', width: 'w-24' },
  { key: 'bankAccount', label: 'Account', width: 'w-28' },
  { key: 'date', label: 'Date', width: 'w-28', sortable: true },
  { key: 'amount', label: 'Amount', width: 'w-32', sortable: true, align: 'right' },
  { key: 'drCr', label: 'DR/CR', width: 'w-16' },
  { key: 'currency', label: 'Currency', width: 'w-20' },
  { key: 'statusFromSystem', label: 'Status', width: 'w-28' },
  { key: 'assignedTo', label: 'Assigned To', width: 'w-32' },
  { key: 'actions', label: '', width: 'w-20' },
];

function getAmount(tx) {
  return tx.totalAmount ?? tx.amount ?? 0;
}

function formatAmount(tx) {
  const amt = getAmount(tx);
  return new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amt);
}

export default function TransactionTable({ transactions, onSelect, sortKey, sortDir, onSort }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      {/* Table header toolbar */}
      <div className="px-5 py-3.5 border-b border-gray-200 flex items-center justify-between">
        <p className="text-sm font-medium text-gray-700">
          <span className="text-gray-900 font-semibold">{transactions.length}</span> transactions
        </p>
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
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-max">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="w-10 px-4 py-3">
                <input type="checkbox" className="rounded border-gray-300 text-brand-600 cursor-pointer" />
              </th>
              {columns.map(col => (
                <th
                  key={col.key}
                  className={`${col.width} px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide ${col.sortable ? 'cursor-pointer select-none hover:text-gray-700' : ''} ${col.align === 'right' ? 'text-right' : ''}`}
                  onClick={col.sortable ? () => onSort(col.key) : undefined}
                >
                  <div className={`flex items-center gap-1 ${col.align === 'right' ? 'justify-end' : ''}`}>
                    {col.label}
                    {col.sortable && sortKey === col.key && (
                      sortDir === 'asc'
                        ? <ArrowNarrowUp className="w-3.5 h-3.5 text-brand-500" />
                        : <ArrowNarrowDown className="w-3.5 h-3.5 text-brand-500" />
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {transactions.length === 0 ? (
              <tr>
                <td colSpan={columns.length + 1} className="px-4 py-12 text-center text-sm text-gray-400">
                  No transactions found.
                </td>
              </tr>
            ) : (
              transactions.map((tx) => (
                <tr
                  key={tx.taskId}
                  className="hover:bg-gray-50 transition-colors cursor-pointer group"
                  onClick={() => onSelect(tx)}
                >
                  <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                    <input type="checkbox" className="rounded border-gray-300 text-brand-600 cursor-pointer" />
                  </td>
                  <td className="px-3 py-3">
                    <span className="text-sm font-medium text-brand-600 hover:text-brand-700">{tx.taskId}</span>
                  </td>
                  <td className="px-3 py-3">
                    <Badge label={tx.type} variant="type" />
                  </td>
                  <td className="px-3 py-3">
                    <span className="text-sm text-gray-600">{tx.businessUnit}</span>
                  </td>
                  <td className="px-3 py-3">
                    <span className="text-sm text-gray-600 font-mono">{tx.bankAccount}</span>
                  </td>
                  <td className="px-3 py-3">
                    <span className="text-sm text-gray-600">{tx.date}</span>
                  </td>
                  <td className="px-3 py-3 text-right">
                    <span className={`text-sm font-medium ${tx.drCr === 'CR' ? 'text-green-600' : 'text-red-500'}`}>
                      {tx.drCr === 'CR' ? '+' : '-'}{formatAmount(tx)}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <Badge label={tx.drCr} variant="drCr" />
                  </td>
                  <td className="px-3 py-3">
                    <span className="text-sm text-gray-500 font-medium">{tx.currency}</span>
                  </td>
                  <td className="px-3 py-3">
                    <Badge label={tx.statusFromSystem} variant="status" />
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-xs font-medium text-gray-600">
                        {(tx.assignedTo || '?').charAt(0)}
                      </div>
                      <span className="text-sm text-gray-600 truncate max-w-20">{tx.assignedTo}</span>
                    </div>
                  </td>
                  <td className="px-3 py-3" onClick={e => e.stopPropagation()}>
                    <button
                      onClick={(e) => { e.stopPropagation(); onSelect(tx); }}
                      className="opacity-0 group-hover:opacity-100 p-1.5 text-gray-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-all cursor-pointer"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="px-5 py-3.5 border-t border-gray-200 flex items-center justify-between">
        <p className="text-sm text-gray-500">
          Showing <span className="font-medium text-gray-900">1–{transactions.length}</span> of <span className="font-medium text-gray-900">{transactions.length}</span>
        </p>
        <div className="flex items-center gap-1">
          <button className="px-3 py-1.5 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-40 cursor-pointer" disabled>
            Previous
          </button>
          <button className="px-3 py-1.5 text-sm font-medium text-white bg-brand-600 rounded-lg cursor-pointer">1</button>
          <button className="px-3 py-1.5 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-40 cursor-pointer" disabled>
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
