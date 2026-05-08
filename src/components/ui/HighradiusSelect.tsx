import React from 'react';

export interface HighradiusSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  options?: Array<{ label: string; value: string }>;
  placeholder?: string;
  label?: string;
  className?: string;
}

export const HighradiusSelect: React.FC<HighradiusSelectProps> = ({
  options,
  placeholder,
  label,
  className = '',
  children,
  ...props
}) => {
  return (
    <div className={`flex flex-col gap-1.5 ${label ? '' : 'contents'}`}>
      {label && <label className="text-sm font-medium text-gray-700">{label}</label>}
      <select
        className={`w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 cursor-pointer ${className}`}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options
          ? options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)
          : children}
      </select>
    </div>
  );
};
