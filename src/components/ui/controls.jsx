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

export function UiButton({ className = '', variant = 'secondary', ...props }) {
  const variants = {
    primary:   'bg-brand-600 text-white border-brand-600 hover:bg-brand-700',
    secondary: 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50',
    ghost:     'bg-transparent text-gray-600 border-transparent hover:bg-gray-100',
    danger:    'bg-red-600 text-white border-red-600 hover:bg-red-700',
  };
  return (
    <Button
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500 disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant] || variants.secondary} ${className}`}
    />
  );
}

export function UiTextField({ label, className = '', inputClassName = '', ...props }) {
  return (
    <TextField className={`flex flex-col gap-1.5 ${className}`} {...props}>
      {label ? <Label className="text-sm font-medium text-gray-700">{label}</Label> : null}
      <Input
        className={`w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 ${inputClassName}`}
      />
    </TextField>
  );
}

export function UiSearchField({ className = '', inputClassName = '', value, onChange, placeholder }) {
  return (
    <div className={`relative ${className}`}>
      <input
        type="text"
        value={value ?? ''}
        onChange={e => onChange?.(e.target.value)}
        placeholder={placeholder}
        className={`w-full rounded-lg border border-gray-300 bg-white pl-9 pr-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 ${inputClassName}`}
      />
    </div>
  );
}

export function UiCheckbox({ children, className = '', ...props }) {
  return (
    <Checkbox {...props} className={`group inline-flex items-center gap-2 cursor-pointer ${className}`}>
      <div className="flex h-4 w-4 items-center justify-center rounded border border-gray-300 bg-white transition-colors group-data-[selected]:bg-brand-600 group-data-[selected]:border-brand-600 group-data-[indeterminate]:bg-brand-600 group-data-[indeterminate]:border-brand-600">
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

// Slide-over panel (right side) – used for TransactionDetail
export function UiModal({ isOpen, onOpenChange, children }) {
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

// Centered dialog – used for Allocate, Split, Reassign, Investigate modals
export function UiDialog({ isOpen, onOpenChange, children, width = 'max-w-lg' }) {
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
