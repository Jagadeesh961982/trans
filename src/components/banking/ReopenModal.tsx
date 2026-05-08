import { useState } from 'react';
import { XClose } from '@untitledui/icons';
import { HighradiusButton } from '../ui/HighradiusButton';
import { HighradiusDialog } from '../ui/HighradiusDialog';
import { reopenTransaction } from '../../services/mockApi';
import { useAuth } from '../../context/AuthContext';
import type { Transaction } from '../../types';

interface Props {
  transaction: Transaction;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (updated: Transaction) => void;
}

export default function ReopenModal({ transaction: tx, isOpen, onClose, onSuccess }: Props) {
  const { currentUser } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [error,      setError]      = useState('');

  const handleReopen = async () => {
    setSubmitting(true); setError('');
    try {
      const updated = await reopenTransaction(tx.id, currentUser);
      onSuccess?.(updated);
      onClose();
    } catch (e: any) { setError(e.message); }
    finally { setSubmitting(false); }
  };

  return (
    <HighradiusDialog isOpen={isOpen} onOpenChange={open => { if (!open) onClose(); }} width="max-w-[420px]">
      <div className="p-6" style={{ fontFamily: "'DM Sans', sans-serif" }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[16px] font-semibold text-[#1a1d23]">Reopen transaction?</h2>
          <HighradiusButton onPress={onClose} variant="ghost" className="p-1 border-0 text-gray-400 hover:text-gray-600">
            <XClose className="w-5 h-5" />
          </HighradiusButton>
        </div>

        <p className="text-[13px] text-[#4b5563] leading-relaxed mb-5">
          Restarting the transaction will kick off the process again and assign it back to the original bank representative. Are you sure you want to proceed?
        </p>

        {error && <p className="text-[12px] text-red-600 mb-3">{error}</p>}

        <div className="flex gap-3">
          <HighradiusButton onPress={onClose} variant="secondary" className="flex-1 h-9">Cancel</HighradiusButton>
          <HighradiusButton onPress={handleReopen} isDisabled={submitting} variant="primary" className="flex-1 h-9">
            {submitting ? 'Reopening…' : 'Reopen'}
          </HighradiusButton>
        </div>
      </div>
    </HighradiusDialog>
  );
}
