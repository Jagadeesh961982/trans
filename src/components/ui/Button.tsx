import React from 'react';

const VARIANT_CLASSES: Record<string, string> = {
  primary:   'bg-brand-600 text-white hover:bg-brand-700 border border-transparent',
  secondary: 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50',
  ghost:     'bg-transparent text-gray-700 border border-transparent hover:bg-gray-50',
  danger:    'bg-red-600 text-white hover:bg-red-700 border border-transparent',
};

const SIZE_CLASSES: Record<string, string> = {
  sm: 'px-3 py-2 text-sm',
  md: 'px-4 py-2.5 text-sm',
  lg: 'px-5 py-3 text-base',
};

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isDisabled?: boolean;
  isLoading?: boolean;
  onPress?: () => void;
  children?: React.ReactNode;
  className?: string;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'secondary',
  size = 'sm',
  isDisabled,
  isLoading,
  onPress,
  onClick,
  children,
  className = '',
  ...rest
}) => {
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    onPress?.();
    onClick?.(e);
  };

  const base = 'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 disabled:opacity-50 disabled:cursor-not-allowed';
  const variantClass = VARIANT_CLASSES[variant] ?? VARIANT_CLASSES.secondary;
  const sizeClass = SIZE_CLASSES[size] ?? SIZE_CLASSES.sm;

  return (
    <button
      type="button"
      disabled={isDisabled || isLoading}
      onClick={handleClick}
      className={`${base} ${variantClass} ${sizeClass} ${className}`}
      {...rest}
    >
      {isLoading && (
        <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx={12} cy={12} r={10} stroke="currentColor" strokeWidth={4} />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      )}
      {children}
    </button>
  );
};
