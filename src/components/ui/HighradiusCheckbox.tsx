import React from 'react';
import { Checkbox as UntitledCheckbox } from '@/components/untitleduicomponents/base/checkbox/checkbox';

export interface HighradiusCheckboxProps {
  checked?: boolean | 'indeterminate';
  onCheckedChange?: (checked: boolean) => void;
  'aria-label'?: string;
  className?: string;
}

export const HighradiusCheckbox: React.FC<HighradiusCheckboxProps> = ({
  checked,
  onCheckedChange,
  ...rest
}) => {
  return (
    <UntitledCheckbox
      isSelected={checked === true}
      isIndeterminate={checked === 'indeterminate'}
      onChange={onCheckedChange}
      {...rest}
    />
  );
};
