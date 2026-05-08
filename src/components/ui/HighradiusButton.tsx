import React from 'react';
import { Button as UntitledButton } from '@/components/untitleduicomponents/base/buttons/button';

const VARIANT_TO_COLOR: Record<string, string> = {
  primary:   'primary',
  secondary: 'secondary',
  ghost:     'tertiary',
  danger:    'primary-destructive',
};

export interface HighradiusButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isDisabled?: boolean;
  isLoading?: boolean;
  onPress?: () => void;
  children?: React.ReactNode;
  className?: string;
}

export const HighradiusButton: React.FC<HighradiusButtonProps> = ({
  variant = 'secondary',
  size = 'sm',
  isDisabled,
  isLoading,
  onPress,
  onClick,
  children,
  className,
  ...rest
}) => {
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    onPress?.();
    onClick?.(e);
  };

  return (
    <UntitledButton
      color={VARIANT_TO_COLOR[variant] as any}
      size={size as any}
      isDisabled={isDisabled}
      isLoading={isLoading}
      onClick={handleClick}
      className={className}
      {...rest}
    >
      {children}
    </UntitledButton>
  );
};
