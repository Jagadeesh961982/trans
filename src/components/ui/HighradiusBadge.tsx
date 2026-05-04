import React from 'react';
import { Badge as UntitledBadge } from '@/components/untitleduicomponents/base/badges/badges';

export interface HighradiusBadgeProps {
  status?: 'new' | 'submitted' | 'closed' | 'in-review' | 'rejected' | 'processing' | string;
  size?: 'sm' | 'md';
  label?: string; // Backwards compatible with legacy Badge
  variant?: 'status' | 'type' | 'drCr' | string;
  [key: string]: any;
}

// Fallback manual badge since we don't know if UntitledUI badge supports all these legacy variants out of the box.
// If UntitledBadge handles it, this can be cleaned up. For now we pass through.
export const HighradiusBadge: React.FC<HighradiusBadgeProps> = (props) => {
  return <UntitledBadge {...props} />;
};
