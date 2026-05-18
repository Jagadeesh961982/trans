import React from 'react';

export interface InputProps {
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
  [key: string]: any;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, icon, size = 'sm', isDisabled, isInvalid, isRequired, className = '', inputClassName = '', ...props }, ref) => {
    const sizeClass = size === 'lg' ? 'px-4 py-3 text-base' : size === 'md' ? 'px-3.5 py-2.5 text-sm' : 'px-3 py-2 text-sm';
    const borderClass = isInvalid
      ? 'border-red-400 focus:ring-red-400'
      : 'border-gray-300 focus:ring-brand-500 focus:border-brand-500';

    return (
      <div className={`flex flex-col gap-1.5 ${className}`}>
        {label && (
          <label className="text-sm font-medium text-gray-700">
            {label}
            {isRequired && <span className="text-red-500 ml-0.5">*</span>}
          </label>
        )}
        <div className="relative flex items-center">
          {icon && (
            <span className="absolute left-3 flex items-center pointer-events-none text-gray-400">
              {icon}
            </span>
          )}
          <input
            ref={ref}
            disabled={isDisabled}
            required={isRequired}
            className={`w-full rounded-lg border bg-white text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 transition-colors disabled:bg-gray-50 disabled:text-gray-400 disabled:cursor-not-allowed ${sizeClass} ${borderClass} ${icon ? 'pl-10' : ''} ${inputClassName}`}
            {...props}
          />
        </div>
      </div>
    );
  }
);

Input.displayName = 'Input';
