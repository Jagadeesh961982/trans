import React, { useId } from 'react';

export interface CheckboxProps {
  checked?: boolean | 'indeterminate';
  onCheckedChange?: (checked: boolean) => void;
  'aria-label'?: string;
  className?: string;
}

export const Checkbox: React.FC<CheckboxProps> = ({
  checked,
  onCheckedChange,
  'aria-label': ariaLabel,
  className = '',
}) => {
  const id = useId();
  const isIndeterminate = checked === 'indeterminate';
  const isChecked = checked === true;

  return (
    <label
      htmlFor={id}
      aria-label={ariaLabel}
      className={`inline-flex items-center justify-center cursor-pointer ${className}`}
    >
      <div className="relative flex items-center justify-center">
        <input
          id={id}
          type="checkbox"
          className="sr-only"
          checked={isChecked || isIndeterminate}
          onChange={(e) => onCheckedChange?.(e.target.checked)}
          aria-label={ariaLabel}
        />
        <div
          className={`w-4 h-4 rounded border flex items-center justify-center transition-colors
            ${isChecked || isIndeterminate
              ? 'bg-brand-600 border-brand-600'
              : 'bg-white border-gray-300 hover:border-brand-400'
            }`}
        >
          {isIndeterminate ? (
            <svg width="10" height="2" viewBox="0 0 10 2" fill="none">
              <rect x={0} y={0} width={10} height={2} rx={1} fill="white" />
            </svg>
          ) : isChecked ? (
            <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
              <path d="M1 4l3 3 5-6" stroke="white" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          ) : null}
        </div>
      </div>
    </label>
  );
};
