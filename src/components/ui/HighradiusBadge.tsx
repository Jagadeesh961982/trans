import React from 'react';

export interface HighradiusBadgeProps {
  label?: string;
  status?: string;
  variant?: 'status' | 'type' | 'drCr' | string;
  size?: 'sm' | 'md';
  className?: string;
}

// Apollo color map — single source of truth for all badge colors.
// Changing here reflects everywhere badges are used.
const STATUS_CLASSES: Record<string, string> = {
  // Workflow / system statuses
  'new':          'bg-[#dbeafe] text-[#2563eb]',
  'submitted':    'bg-[#fce7f3] text-[#db2777]',
  'closed':       'bg-[#dcfce7] text-[#16a34a]',
  'completed':    'bg-[#dcfce7] text-[#16a34a]',
  'in review':    'bg-[#fff7ed] text-[#ea580c]',
  'inreview':     'bg-[#fff7ed] text-[#ea580c]',
  'in-review':    'bg-[#fff7ed] text-[#ea580c]',
  'rejected':     'bg-[#fee2e2] text-[#dc2626]',
  'processing':   'bg-[#ede9fe] text-[#7c3aed]',
  'in progress':  'bg-[#ede9fe] text-[#7c3aed]',
  'in_progress':  'bg-[#ede9fe] text-[#7c3aed]',
  'pending':      'bg-gray-100 text-gray-600',
  'unmatched':    'bg-gray-100 text-gray-600',
  'allocated':    'bg-[#dbeafe] text-[#2563eb]',
  'resolved':     'bg-[#dcfce7] text-[#16a34a]',
  'split':        'bg-indigo-50 text-indigo-700',
  // DR / CR
  'cr':           'bg-[#dcfce7] text-[#16a34a]',
  'credit':       'bg-[#dcfce7] text-[#16a34a]',
  'dr':           'bg-[#fee2e2] text-[#dc2626]',
  'debit':        'bg-[#fee2e2] text-[#dc2626]',
  // Transaction types
  'bank':         'bg-blue-50 text-blue-700',
  'cashbook':     'bg-indigo-50 text-indigo-700',
  'partial':      'bg-amber-50 text-amber-700',
  'cc/sup':       'bg-purple-50 text-purple-700',
};

const DEFAULT_CLASS = 'bg-gray-100 text-gray-600';

export const HighradiusBadge: React.FC<HighradiusBadgeProps> = ({
  label = '',
  status,
  className = '',
}) => {
  const text = label || status || '';
  const key  = text.toLowerCase().trim();
  const colorClass = STATUS_CLASSES[key] ?? DEFAULT_CLASS;

  return (
    <span
      className={`inline-flex items-center px-[10px] py-[2px] rounded-[20px] text-[11.5px] font-medium whitespace-nowrap ${colorClass} ${className}`}
    >
      {text}
    </span>
  );
};
