const statusConfig = {
  // legacy system statuses
  Pending:    'bg-yellow-50 text-yellow-700 ring-yellow-600/20',
  Processing: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  Completed:  'bg-green-50 text-green-700 ring-green-600/20',
  Failed:     'bg-red-50 text-red-700 ring-red-600/20',
  // workflow statuses
  UNMATCHED:  'bg-orange-50 text-orange-700 ring-orange-600/20',
  ALLOCATED:  'bg-blue-50 text-blue-700 ring-blue-600/20',
  IN_PROGRESS:'bg-purple-50 text-purple-700 ring-purple-600/20',
  RESOLVED:   'bg-green-50 text-green-700 ring-green-600/20',
  SPLIT:      'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
};

const statusDot = {
  Pending: 'bg-yellow-500', Processing: 'bg-blue-500', Completed: 'bg-green-500',
  UNMATCHED: 'bg-orange-500', ALLOCATED: 'bg-blue-500', IN_PROGRESS: 'bg-purple-500',
  RESOLVED: 'bg-green-500', SPLIT: 'bg-indigo-500',
};

const typeConfig = {
  Bank:     'bg-purple-50 text-purple-700 ring-purple-600/20',
  Cashbook: 'bg-cyan-50 text-cyan-700 ring-cyan-600/20',
  Partial:  'bg-amber-50 text-amber-700 ring-amber-600/20',
  'CC/SUP': 'bg-rose-50 text-rose-700 ring-rose-600/20',
};

const drCrConfig = {
  CR: 'bg-green-50 text-green-700 ring-green-600/20',
  DR: 'bg-red-50 text-red-700 ring-red-600/20',
};

const DISPLAY = { IN_PROGRESS: 'In Progress', UNMATCHED: 'Unmatched', ALLOCATED: 'Allocated', RESOLVED: 'Resolved', SPLIT: 'Split' };

export default function Badge({ label, variant = 'status' }) {
  const config =
    variant === 'type'   ? typeConfig[label] :
    variant === 'drCr'   ? drCrConfig[label] :
    statusConfig[label] || 'bg-gray-50 text-gray-600 ring-gray-500/10';

  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${config}`}>
      {variant === 'status' && statusDot[label] && (
        <span className={`w-1.5 h-1.5 rounded-full ${statusDot[label]}`} />
      )}
      {DISPLAY[label] || label}
    </span>
  );
}
