import React from 'react';

export interface HighradiusTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  className?: string;
}

export const HighradiusTextarea = React.forwardRef<HTMLTextAreaElement, HighradiusTextareaProps>(
  ({ label, className = '', ...props }, ref) => {
    return (
      <div className={`flex flex-col gap-1.5 ${className}`}>
        {label && <label className="text-sm font-medium text-gray-700">{label}</label>}
        <textarea
          ref={ref}
          className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 resize-none"
          {...props}
        />
      </div>
    );
  }
);

HighradiusTextarea.displayName = 'HighradiusTextarea';
