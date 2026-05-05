import { HighradiusBadge as Badge } from '../components/ui/HighradiusBadge';
import type { DslColumn, Transaction } from '../types';

const fmt = (n: number | undefined | null) =>
  new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n ?? 0);

// Avatar used for "Assigned to" cells
function Avatar({ name = '?' }: { name?: string }) {
  const initials = name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
  return (
    <span className="inline-flex items-center justify-center w-[22px] h-[22px] rounded-full bg-gray-200 text-[10px] font-semibold text-gray-600 flex-shrink-0">
      {initials}
    </span>
  );
}

// Compute ageing in days from a date string relative to today
function ageingDays(tx: Transaction): number {
  if (tx.ageingDays !== undefined) return tx.ageingDays as number;
  const d = new Date((tx.date as string) || (tx.createdAt as string) || '');
  if (isNaN(d.getTime())) return 0;
  return Math.max(0, Math.floor((Date.now() - d.getTime()) / 86_400_000));
}

// ─── Renderer registry ────────────────────────────────────────────────────────
// Each renderer: (tx, col) => ReactNode
// Changing a renderer here updates every cell of that fieldType across all table views.

export const COLUMN_RENDERERS: Record<string, (tx: Transaction, col: DslColumn) => React.ReactNode> = {

  'task-id': (tx) => (
    <span className="font-medium text-[#2563eb] hover:underline cursor-pointer whitespace-nowrap">
      {tx.taskId as string}
    </span>
  ),

  'ageing': (tx) => {
    const days   = ageingDays(tx);
    const isOld  = days >= 10;
    return (
      <div className="flex items-center gap-1 text-[12px]">
        <div className={`w-[14px] h-[14px] rounded-full flex items-center justify-center text-[8px] font-bold flex-shrink-0 ${
          isOld
            ? 'bg-[#fff3e0] text-[#f97316] border-[1.5px] border-[#f97316]'
            : 'bg-[#e8f5e9] text-[#22c55e] border-[1.5px] border-[#22c55e]'
        }`}>!</div>
        {days} day{days !== 1 ? 's' : ''}
      </div>
    );
  },

  'badge-type': (tx) => <Badge label={tx.type as string} variant="type" />,

  'badge-status': (tx, col) => (
    <Badge label={String(tx[col.dataKey ?? col.key] ?? tx.workflowStatus ?? '')} variant="status" />
  ),

  'badge-drcr': (tx) => <Badge label={tx.drCr as string} variant="drCr" />,

  'mono': (tx, col) => (
    <span className="font-mono text-xs text-gray-600">{String(tx[col.dataKey ?? col.key] ?? '—')}</span>
  ),

  'text': (tx, col) => (
    <span className="text-[12.5px] text-[#1a1d23]">{String(tx[col.dataKey ?? col.key] ?? '—')}</span>
  ),

  'text-sub': (tx, col) => (
    <div>
      <span className="text-[12.5px] text-[#1a1d23]">{String(tx[col.dataKey ?? col.key] ?? '—')}</span>
      {col.subKey && (
        <p className="text-[11px] text-gray-400 mt-0.5">{String(tx[col.subKey] ?? '')}</p>
      )}
    </div>
  ),

  'date': (tx, col) => (
    <span className="text-[12.5px] text-[#1a1d23]">{String(tx[col.dataKey ?? col.key] ?? '—')}</span>
  ),

  'amount': (tx, col) => {
    const val = (tx[col.dataKey ?? col.key] ?? tx.totalAmount ?? tx.amount ?? 0) as number;
    return (
      <div className="text-right">
        <span className={`font-semibold tabular-nums text-[12.5px] ${tx.drCr === 'CR' ? 'text-green-600' : tx.drCr === 'DR' ? 'text-red-500' : 'text-[#1a1d23]'}`}>
          {tx.drCr === 'CR' ? '+' : tx.drCr === 'DR' ? '−' : ''}{fmt(val)}
        </span>
        <p className="text-[11px] text-gray-400 mt-0.5">{tx.currency as string}</p>
      </div>
    );
  },

  'plain-amount': (tx, col) => (
    <span className="text-[12.5px] font-medium text-[#1a1d23] tabular-nums">
      {fmt((tx[col.dataKey ?? col.key] ?? 0) as number)}
    </span>
  ),

  'unallocated': (tx) => (
    <span className="text-[12.5px] font-medium text-orange-600 tabular-nums">{fmt(tx.unallocatedValue as number)}</span>
  ),

  'variance': (tx) => (
    <span className="text-[12.5px] font-semibold text-amber-600 tabular-nums">
      {fmt((tx.varianceAmount ?? tx.unallocatedValue ?? 0) as number)}
    </span>
  ),

  'currency-badge': (tx, col) => (
    <span className="text-[12px] font-semibold text-gray-600 tracking-wide">
      {String(tx[col.dataKey ?? col.key] ?? '—')}
    </span>
  ),

  'narrative': (tx) => (
    <span
      className="text-[12.5px] text-gray-600 max-w-[192px] block truncate"
      title={String(tx.narrative ?? tx.description ?? '')}
    >
      {String(tx.narrative ?? tx.description ?? '—')}
    </span>
  ),

  'truncated-text': (tx, col) => (
    <span
      className="text-[12.5px] text-gray-600 max-w-[192px] block truncate"
      title={String(tx[col.dataKey ?? col.key] ?? '')}
    >
      {String(tx[col.dataKey ?? col.key] ?? '—')}
    </span>
  ),

  'alloc-amount': (tx) => (
    <span className="text-[12.5px] font-medium text-[#1a1d23] tabular-nums">
      {tx.allocationAmount
        ? `${fmt(tx.allocationAmount as number)} ${tx.allocationCurrency ?? ''}`
        : '—'}
    </span>
  ),

  'assignee': (tx) =>
    tx.assignedToName ? (
      <div className="flex items-center gap-[5px]">
        <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="#9ca3af" strokeWidth="2">
          <path strokeLinecap="round" d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z" />
        </svg>
        <span className="text-[12.5px] text-[#1a1d23] truncate max-w-[160px]">{tx.assignedToName as string}</span>
      </div>
    ) : (
      <span className="text-[12px] text-gray-400 italic">Unassigned</span>
    ),

  'match-id': (tx) => (
    <span className="font-mono text-xs font-semibold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full">
      {String(tx.matchIdRef ?? tx.bankRef ?? '—')}
    </span>
  ),

  'default': (tx, col) => (
    <span className="text-[12.5px] text-[#1a1d23]">{String(tx[col.dataKey ?? col.key] ?? '—')}</span>
  ),
};

// ─── Column enrichment ────────────────────────────────────────────────────────
// Takes raw DSL columns (from API) and attaches the correct render function.
// Called once on login via DslConfigContext.

export function enrichColumns(dslColumns: DslColumn[]): DslColumn[] {
  return dslColumns.map(col => ({
    ...col,
    render: (tx: Transaction) => {
      const renderer = COLUMN_RENDERERS[col.fieldType] ?? COLUMN_RENDERERS['default'];
      return renderer(tx, col);
    },
  }));
}
