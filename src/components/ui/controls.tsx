import { ReactNode, ButtonHTMLAttributes } from 'react';
import {
  Button,
  Checkbox,
  Dialog,
  Input,
  Label,
  Modal,
  ModalOverlay,
  TextField,
} from 'react-aria-components';

// ─── Button ───────────────────────────────────────────────────────────────────

interface UiButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  isDisabled?: boolean;
  onPress?: () => void;
  children?: ReactNode;
  className?: string;
}

const BTN_VARIANTS: Record<string, string> = {
  primary:   'bg-brand-600 text-white border-brand-600 hover:bg-brand-700',
  secondary: 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50',
  ghost:     'bg-transparent text-gray-600 border-transparent hover:bg-gray-100',
  danger:    'bg-red-600 text-white border-red-600 hover:bg-red-700',
};

export function UiButton({ className = '', variant = 'secondary', isDisabled, onPress, ...props }: UiButtonProps) {
  return (
    <Button
      {...(props as any)}
      isDisabled={isDisabled}
      onPress={onPress}
      className={`inline-flex items-center justify-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer ${BTN_VARIANTS[variant] ?? BTN_VARIANTS.secondary} ${className}`}
    />
  );
}

// ─── Text field ───────────────────────────────────────────────────────────────

interface UiTextFieldProps {
  label?: string;
  className?: string;
  inputClassName?: string;
  [key: string]: any;
}

export function UiTextField({ label, className = '', inputClassName = '', ...props }: UiTextFieldProps) {
  return (
    <TextField className={`flex flex-col gap-1.5 ${className}`} {...props}>
      {label ? <Label className="text-sm font-medium text-gray-700">{label}</Label> : null}
      <Input
        className={`w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 ${inputClassName}`}
      />
    </TextField>
  );
}

// ─── Search field ─────────────────────────────────────────────────────────────

interface UiSearchFieldProps {
  className?: string;
  inputClassName?: string;
  value?: string;
  onChange?: (v: string) => void;
  placeholder?: string;
}

export function UiSearchField({ className = '', inputClassName = '', value, onChange, placeholder }: UiSearchFieldProps) {
  return (
    <div className={`relative ${className}`}>
      <input
        type="text"
        value={value ?? ''}
        onChange={e => onChange?.(e.target.value)}
        placeholder={placeholder}
        className={`w-full rounded-md border border-[#e3e6ea] bg-white pl-8 pr-3 h-8 text-[12.5px] text-gray-900 placeholder:text-[#9ca3af] focus:outline-none focus:ring-1 focus:ring-brand-400 focus:border-brand-400 ${inputClassName}`}
      />
    </div>
  );
}

// ─── Checkbox ─────────────────────────────────────────────────────────────────

interface UiCheckboxProps {
  isSelected?: boolean;
  isIndeterminate?: boolean;
  onChange?: (v: boolean) => void;
  className?: string;
  children?: ReactNode;
  [key: string]: any;
}

export function UiCheckbox({ children, className = '', isSelected, isIndeterminate, onChange, ...props }: UiCheckboxProps) {
  return (
    <Checkbox
      {...props}
      isSelected={isSelected}
      isIndeterminate={isIndeterminate}
      onChange={onChange}
      className={`group inline-flex items-center gap-2 cursor-pointer ${className}`}
    >
      <div className="flex h-[15px] w-[15px] items-center justify-center rounded-[3px] border-[1.5px] border-[#c0c4ce] bg-white transition-colors group-data-[selected]:bg-[#2563eb] group-data-[selected]:border-[#2563eb] group-data-[indeterminate]:bg-[#2563eb] group-data-[indeterminate]:border-[#2563eb]">
        <svg className="hidden group-data-[selected]:block w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 12 12">
          <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        <svg className="hidden group-data-[indeterminate]:block w-2.5 h-2 text-white" fill="none" viewBox="0 0 12 8">
          <path d="M2 4h8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
        </svg>
      </div>
      {children ? <span className="text-sm text-gray-700">{children}</span> : null}
    </Checkbox>
  );
}

// ─── Slide-over modal ─────────────────────────────────────────────────────────

interface UiModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
}

export function UiModal({ isOpen, onOpenChange, children }: UiModalProps) {
  return (
    <ModalOverlay
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm"
    >
      <Modal className="fixed right-0 top-0 bottom-0 z-50 w-[480px] bg-white shadow-2xl outline-none">
        <Dialog className="h-full">{children}</Dialog>
      </Modal>
    </ModalOverlay>
  );
}

// ─── Centered dialog ──────────────────────────────────────────────────────────

interface UiDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
  width?: string;
}

export function UiDialog({ isOpen, onOpenChange, children, width = 'max-w-lg' }: UiDialogProps) {
  return (
    <ModalOverlay
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <Modal className={`relative z-50 w-full ${width} bg-white rounded-2xl shadow-2xl outline-none`}>
        <Dialog className="outline-none">{children}</Dialog>
      </Modal>
    </ModalOverlay>
  );
}
