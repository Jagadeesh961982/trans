import React from 'react';
import { Input as UntitledInput } from '@/components/untitleduicomponents/base/input/input';
import { SearchSm } from '@untitledui/icons';

export interface HighradiusSearchInputProps {
  placeholder?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  [key: string]: any;
}

export const HighradiusSearchInput: React.FC<HighradiusSearchInputProps> = (props) => {
  return (
    <UntitledInput 
      icon={<SearchSm className="w-5 h-5 text-gray-500" />} 
      placeholder="Search..." 
      {...props} 
    />
  );
};
