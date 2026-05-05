import { useState } from 'react';
import { XClose } from '@untitledui/icons';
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

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="bg-white rounded-xl shadow-2xl w-[420px] p-6" style={{ fontFamily: "'DM Sans', sans-serif" }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[16px] font-semibold text-[#1a1d23]">Reopen transaction?</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 cursor-pointer">
            <XClose className="w-5 h-5" />
          </button>
        </div>

        <p className="text-[13px] text-[#4b5563] leading-relaxed mb-5">
          Restarting the transaction will kick off the process again and assign it back to the original bank representative. Are you sure you want to proceed?
        </p>

        {error && <p className="text-[12px] text-red-600 mb-3">{error}</p>}

        <div className="flex gap-3">
          <button onClick={onClose}
            className="flex-1 h-9 border border-[#d1d5db] rounded-lg text-[13px] font-medium text-[#374151] hover:bg-[#f9fafb] cursor-pointer">
            Cancel
          </button>
          <button onClick={handleReopen} disabled={submitting}
            className="flex-1 h-9 bg-[#2563eb] text-white rounded-lg text-[13px] font-medium hover:bg-[#1d4ed8] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer">
            {submitting ? 'Reopening…' : 'Reopen'}
          </button>
        </div>
      </div>
    </div>
  );
}
