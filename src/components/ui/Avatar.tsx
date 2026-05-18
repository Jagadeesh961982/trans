import React from 'react';

export interface AvatarProps {
  name?: string;
  src?: string | null;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  className?: string;
  [key: string]: any;
}

const SIZE_MAP: Record<string, string> = {
  xs:    'w-[22px] h-[22px] text-[10px]',
  sm:    'w-8 h-8 text-xs',
  md:    'w-10 h-10 text-sm',
  lg:    'w-12 h-12 text-base',
  xl:    'w-14 h-14 text-lg',
  '2xl': 'w-16 h-16 text-xl',
};

export const Avatar: React.FC<AvatarProps> = ({ name, src, size = 'xs', className = '', ...props }) => {
  const sizeClass = SIZE_MAP[size] ?? SIZE_MAP.xs;
  const initials = (name ?? '?').split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={`rounded-full object-cover flex-shrink-0 ${sizeClass} ${className}`}
        {...props}
      />
    );
  }

  return (
    <span
      className={`inline-flex items-center justify-center rounded-full bg-gray-200 font-semibold text-gray-600 flex-shrink-0 ${sizeClass} ${className}`}
      {...props}
    >
      {initials}
    </span>
  );
};
