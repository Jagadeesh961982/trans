import React from 'react';
import { Dropdown as UntitledDropdown } from '@/components/untitleduicomponents/base/dropdown/dropdown';

export interface HighradiusSelectProps {
  options?: Array<{ label: string; value: string }>;
  placeholder?: string;
  value?: string | null;
  onChange?: (value: string) => void;
  isSearchable?: boolean;
  [key: string]: any;
}

export const HighradiusSelect: React.FC<HighradiusSelectProps> = (props) => {
  return <UntitledDropdown {...props} />;
};
