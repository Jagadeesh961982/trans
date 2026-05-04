import React from 'react';
import { Button as UntitledButton } from '@/components/untitleduicomponents/base/buttons/button';

export interface HighradiusButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  isDisabled?: boolean;
  isLoading?: boolean;
  // allow other props
  [key: string]: any;
}

export const HighradiusButton: React.FC<HighradiusButtonProps> = (props) => {
  return <UntitledButton {...props} />;
};
