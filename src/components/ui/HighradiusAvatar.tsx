import React from 'react';
import { Avatar as UntitledAvatar } from '@/components/untitleduicomponents/base/avatar/avatar';

export interface HighradiusAvatarProps {
  name?: string;
  src?: string | null;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  className?: string;
  [key: string]: any;
}

export const HighradiusAvatar: React.FC<HighradiusAvatarProps> = ({ name, src, size = 'xs', ...props }) => {
  if (src) {
    return <UntitledAvatar src={src} alt={name} size={size} {...props} />;
  }
  const initials = (name ?? '?').split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
  return (
    <span className="inline-flex items-center justify-center w-[22px] h-[22px] rounded-full bg-gray-200 text-[10px] font-semibold text-gray-600 flex-shrink-0">
      {initials}
    </span>
  );
};
