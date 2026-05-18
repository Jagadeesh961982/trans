import { useState } from 'react';
import { XClose } from '../ui/Icons';
import { Button } from '../ui/Button';
import { Dialog } from '../ui/Dialog';
import { markCompleted } from '../../services/mockApi';
import { useAuth } from '../../context/AuthContext';
import type { Transaction } from '../../types';

const REASONS = ['Journal creation', 'Receipt creation', 'Manual match'];

interface Props {
  transaction: Transaction;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (updated: Transaction) => void;
}

export default function MarkCompleteModal({ transaction: tx, isOpen, onClose, onSuccess }: Props) {
  const { currentUser } = useAuth();
  const [reason,     setReason]     = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error,      setError]      = useState('');

  const handleSubmit = async () => {
    if (!reason) return;
    setSubmitting(true); setError('');
    try {
      const updated = await markCompleted(tx.id, { reason }, currentUser);
      onSuccess?.(updated);
      onClose();
    } catch (e: any) { setError(e.message); }
    finally { setSubmitting(false); }
  };

  const handleClose = () => { setReason(''); setError(''); onClose(); };

  return (
    <Dialog isOpen={isOpen} onOpenChange={open => { if (!open) handleClose(); }} width="max-w-[440px]">
      <div className="p-6" style={{ fontFamily: "'DM Sans', sans-serif" }}>
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-[16px] font-semibold text-[#1a1d23]">Mark transaction as complete?</h2>
          <Button onPress={handleClose} variant="ghost" className="p-1 border-0 text-gray-400 hover:text-gray-600">
            <XClose className="w-5 h-5" />
          </Button>
        </div>

        {/* Reason selection */}
        <p className="text-[13px] text-[#374151] mb-3">
          Select a reason for closing this transaction <span className="text-red-500">*</span>
        </p>
        <div className="space-y-2 mb-5">
          {REASONS.map(r => (
            <label key={r}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg border cursor-pointer transition-colors ${
                reason === r ? 'border-[#2563eb] bg-[#eff6ff]' : 'border-[#e3e6ea] hover:bg-[#f9fafb]'
              }`}
            >
              <input type="radio" name="reason" value={r} checked={reason === r}
                onChange={() => setReason(r)} className="accent-[#2563eb]" />
              <span className="text-[13px] text-[#1a1d23]">{r}</span>
            </label>
          ))}
        </div>

        {error && <p className="text-[12px] text-red-600 mb-3">{error}</p>}

        {/* Footer */}
        <div className="flex gap-3">
          <Button onPress={handleClose} variant="secondary" className="flex-1 h-9">Cancel</Button>
          <Button onPress={handleSubmit} isDisabled={!reason || submitting} variant="primary" className="flex-1 h-9">
            {submitting ? 'Saving…' : 'Mark completed'}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
