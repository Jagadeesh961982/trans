import React, { useState, useEffect } from 'react';
import { SearchLg, ArrowRight, XClose, CheckCircle } from '@untitledui/icons';
import { HighradiusButton } from '../ui/HighradiusButton';
import { HighradiusInput } from '../ui/HighradiusInput';
import { HighradiusTextarea } from '../ui/HighradiusTextarea';
import { HighradiusDialog } from '../ui/HighradiusDialog';
import { HighradiusAvatar } from '../ui/HighradiusAvatar';
import { getBusinessUsers, reassignTransaction } from '../../services/mockApi';
import { useAuth } from '../../context/AuthContext';
import type { Transaction, User } from '../../types';

interface Props {
  transaction: Transaction;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (updated: Transaction) => void;
}

export default function ReassignModal({ transaction: tx, isOpen, onClose, onSuccess }: Props) {
  const { currentUser } = useAuth();
  const [search, setSearch]         = useState('');
  const [users, setUsers]           = useState<User[]>([]);
  const [selected, setSelected]     = useState<User | null>(null);
  const [reason, setReason]         = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError]           = useState('');

  useEffect(() => {
    if (!isOpen) { setSearch(''); setSelected(null); setReason(''); setError(''); return; }
    getBusinessUsers({}).then(u => setUsers(u.filter(u => u.id !== currentUser?.id)));
  }, [isOpen, currentUser]);

  useEffect(() => {
    if (!isOpen) return;
    const t = setTimeout(() => {
      getBusinessUsers({ search }).then(u => setUsers(u.filter(u => u.id !== currentUser?.id)));
    }, 250);
    return () => clearTimeout(t);
  }, [search, isOpen, currentUser]);

  const handleReassign = async () => {
    if (!selected) { setError('Please select a user.'); return; }
    if (!reason.trim()) { setError('Please provide a reason for reassignment.'); return; }
    setSubmitting(true); setError('');
    try {
      const updated = await reassignTransaction(tx.id, { assignedToUserId: selected.id, reason }, currentUser);
      onSuccess?.(updated);
      onClose();
    } catch (e: any) { setError(e.message); }
    finally { setSubmitting(false); }
  };

  return (
    <HighradiusDialog isOpen={isOpen} onOpenChange={open => { if (!open) onClose(); }}>
      <div className="flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Reassign Transaction</h2>
            <p className="text-sm text-gray-500 mt-0.5">{tx.taskId}</p>
          </div>
          <HighradiusButton onPress={onClose} variant="ghost" className="p-2 border-0"><XClose className="w-5 h-5" /></HighradiusButton>
        </div>

        <div className="px-6 pt-4">
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Search Business Users</label>
          <div className="relative">
            <SearchLg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            <HighradiusInput
              value={search}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
              placeholder="Search by name or business unit…"
              className="w-full pl-9 pr-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
        </div>

        <div className="px-6 pt-3 pb-1 overflow-y-auto" style={{ maxHeight: 220 }}>
          {users.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-6">No other business users found</p>
          ) : (
            <div className="space-y-1">
              {users.map(u => (
                <HighradiusButton key={u.id} onPress={() => setSelected(u)}
                  variant="ghost"
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg border transition-colors text-left ${
                    selected?.id === u.id ? 'border-brand-500 bg-brand-50' : 'border-transparent hover:bg-gray-50'
                  }`}>
                  <HighradiusAvatar name={u.name} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">{u.name}</p>
                    <p className="text-xs text-gray-500">{u.department} · {u.businessUnit}</p>
                  </div>
                  {selected?.id === u.id && <CheckCircle className="w-4 h-4 text-brand-600 flex-shrink-0" />}
                </HighradiusButton>
              ))}
            </div>
          )}
        </div>

        <div className="px-6 pt-3">
          <HighradiusTextarea
            label="Reason for reassignment *"
            value={reason}
            onChange={e => setReason(e.target.value)}
            rows={3}
            placeholder="Explain why this transaction needs to be reassigned…"
          />
        </div>

        {error && <p className="px-6 pt-1 text-sm text-red-600">{error}</p>}

        <div className="px-6 py-4 border-t border-gray-100 flex gap-3 mt-2">
          <HighradiusButton onPress={onClose} variant="secondary" className="flex-1">Cancel</HighradiusButton>
          <HighradiusButton onPress={handleReassign} variant="primary" isDisabled={!selected || !reason.trim() || submitting} className="flex-1">
            <ArrowRight className="w-4 h-4" />
            {submitting ? 'Reassigning…' : 'Confirm Reassign'}
          </HighradiusButton>
        </div>
      </div>
    </HighradiusDialog>
  );
}
