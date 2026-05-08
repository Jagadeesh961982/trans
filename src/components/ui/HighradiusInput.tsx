import React from 'react';
import { Input as UntitledInput } from '@/components/untitleduicomponents/base/input/input';

export interface HighradiusInputProps {
  label?: string;
  placeholder?: string;
  value?: string | number;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  type?: string;
  icon?: React.ReactNode;
  isDisabled?: boolean;
  isInvalid?: boolean;
  isRequired?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  inputClassName?: string;
  ref?: React.Ref<HTMLInputElement>;
  [key: string]: any;
}

export const HighradiusInput = React.forwardRef<HTMLInputElement, HighradiusInputProps>(
  ({ label, icon, size = 'sm', ...props }, ref) => {
    return (
      <UntitledInput
        label={label}
        icon={icon}
        size={size}
        ref={ref}
        {...props}
      />
    );
  }
);

HighradiusInput.displayName = 'HighradiusInput';
