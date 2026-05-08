import { ReactNode } from 'react';
import { Dialog, Modal, ModalOverlay } from 'react-aria-components';

export interface HighradiusDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
  width?: string;
}

export function HighradiusDialog({ isOpen, onOpenChange, children, width = 'max-w-lg' }: HighradiusDialogProps) {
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
