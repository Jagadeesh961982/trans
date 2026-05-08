import { ReactNode } from 'react';
import { Dialog, Modal, ModalOverlay } from 'react-aria-components';

export interface HighradiusModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
}

export function HighradiusModal({ isOpen, onOpenChange, children }: HighradiusModalProps) {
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
