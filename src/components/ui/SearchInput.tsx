import React from 'react';

export interface SearchInputProps {
  placeholder?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  [key: string]: any;
}

export const SearchInput: React.FC<SearchInputProps> = ({
  placeholder = 'Search...',
  ...props
}) => (
  <div className="relative flex items-center">
    <span className="absolute left-3 pointer-events-none text-gray-400">
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <circle cx={11} cy={11} r={8} />
        <line x1={21} y1={21} x2={16.65} y2={16.65} />
      </svg>
    </span>
    <input
      type="search"
      placeholder={placeholder}
      className="w-full rounded-lg border border-gray-300 bg-white pl-10 pr-3.5 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-colors"
      {...props}
    />
  </div>
);
