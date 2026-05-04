import { HighradiusBadge as Badge } from '../components/ui/HighradiusBadge';
import { Avatar } from '../components/UiTable';

const fmt = n =>
  new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n || 0);

// Each renderer: (tx, col) => ReactNode
// col carries the full column config from the DSL (key, subKey, align, etc.)
export const COLUMN_RENDERERS = {
  'task-id': (tx) => (
    <span className="font-semibold text-brand-700 whitespace-nowrap">{tx.taskId}</span>
  ),

  'badge-type': (tx) => <Badge label={tx.type} variant="type" />,

  'badge-status': (tx, col) => (
    <Badge label={tx[col.dataKey ?? col.key] ?? tx.workflowStatus} variant="status" />
  ),

  'badge-drcr': (tx) => <Badge label={tx.drCr} variant="drCr" />,

  'mono': (tx, col) => (
    <span className="font-mono text-xs text-gray-600">{tx[col.dataKey ?? col.key] ?? '—'}</span>
  ),

  'text': (tx, col) => (
    <span className="text-sm text-gray-800">{tx[col.dataKey ?? col.key] ?? '—'}</span>
  ),

  'text-sub': (tx, col) => (
    <div>
      <span className="text-sm text-gray-800">{tx[col.dataKey ?? col.key] ?? '—'}</span>
      {col.subKey && (
        <p className="text-xs text-gray-400 mt-0.5">{tx[col.subKey] ?? ''}</p>
      )}
    </div>
  ),

  'date': (tx, col) => (
    <span className="text-sm text-gray-700">{tx[col.dataKey ?? col.key] ?? '—'}</span>
  ),

  // Amount with DR/CR colour and currency sub-label
  'amount': (tx, col) => {
    const val = tx[col.dataKey ?? col.key] ?? tx.totalAmount ?? tx.amount ?? 0;
    return (
      <div className="text-right">
        <span className={`font-semibold tabular-nums ${tx.drCr === 'CR' ? 'text-green-600' : 'text-red-500'}`}>
          {tx.drCr === 'CR' ? '+' : '−'}{fmt(val)}
        </span>
        <p className="text-xs text-gray-400 mt-0.5">{tx.currency}</p>
      </div>
    );
  },

  // Plain numeric amount without DR/CR colouring
  'plain-amount': (tx, col) => (
    <span className="text-sm font-medium text-gray-700 tabular-nums">
      {fmt(tx[col.dataKey ?? col.key] ?? 0)}
    </span>
  ),

  'unallocated': (tx) => (
    <span className="text-sm font-medium text-orange-600 tabular-nums">
      {fmt(tx.unallocatedValue)}
    </span>
  ),

  'currency-badge': (tx, col) => (
    <span className="text-xs font-semibold text-gray-600 tracking-wide">
      {tx[col.dataKey ?? col.key] ?? '—'}
    </span>
  ),

  // Truncated long text with title tooltip
  'narrative': (tx) => (
    <span
      className="text-sm text-gray-600 max-w-48 block truncate"
      title={tx.narrative || tx.description}
    >
      {tx.narrative || tx.description || '—'}
    </span>
  ),

  'truncated-text': (tx, col) => (
    <span
      className="text-sm text-gray-600 max-w-48 block truncate"
      title={tx[col.dataKey ?? col.key]}
    >
      {tx[col.dataKey ?? col.key] ?? '—'}
    </span>
  ),

  // Allocation amount paired with its currency
  'alloc-amount': (tx) => (
    <span className="text-sm font-medium text-gray-700 tabular-nums">
      {tx.allocationAmount
        ? `${fmt(tx.allocationAmount)} ${tx.allocationCurrency ?? ''}`
        : '—'}
    </span>
  ),

  // Assignee avatar + name + BU
  'assignee': (tx) =>
    tx.assignedToName ? (
      <div className="flex items-center gap-2.5">
        <Avatar name={tx.assignedToName} />
        <div>
          <p className="text-sm font-medium text-gray-900 leading-none">{tx.assignedToName}</p>
          <p className="text-xs text-gray-500 mt-0.5">{tx.assignedToBU}</p>
        </div>
      </div>
    ) : (
      <span className="text-xs text-gray-400 italic">Unassigned</span>
    ),

  // Variance amount (amber, for Partial transactions)
  'variance': (tx) => (
    <span className="text-sm font-semibold text-amber-600 tabular-nums">
      {fmt(tx.varianceAmount ?? tx.unallocatedValue)}
    </span>
  ),

  // Match ID with pill styling (Partial transactions)
  'match-id': (tx) => (
    <span className="font-mono text-xs font-semibold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full">
      {tx.matchIdRef ?? tx.bankRef ?? '—'}
    </span>
  ),

  // Fallback for any unrecognised fieldType
  'default': (tx, col) => (
    <span className="text-sm text-gray-600">{tx[col.dataKey ?? col.key] ?? '—'}</span>
  ),
};

/**
 * Given a raw DSL column (from getColumnConfig), return it enriched with
 * the correct `render` function from the registry above.
 */
export function enrichColumns(dslColumns) {
  return dslColumns.map(col => ({
    ...col,
    render: (tx) => {
      const renderer = COLUMN_RENDERERS[col.fieldType] ?? COLUMN_RENDERERS['default'];
      return renderer(tx, col);
    },
  }));
}
