import React from 'react';
import { Checkbox as UntitledCheckbox } from '@/components/untitleduicomponents/base/checkbox/checkbox';

export interface HighradiusCheckboxProps {
  checked?: boolean | 'indeterminate';
  onCheckedChange?: (checked: boolean) => void;
  onClick?: (e: React.MouseEvent) => void;
  'aria-label'?: string;
  [key: string]: any;
}

export const HighradiusCheckbox: React.FC<HighradiusCheckboxProps> = (props) => {
  return <UntitledCheckbox {...props} />;
};
