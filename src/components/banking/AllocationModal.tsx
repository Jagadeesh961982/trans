import React, { useState, useEffect, useRef } from 'react';
import { SearchLg, UserPlus01, XClose, CheckCircle } from '@untitledui/icons';
import { HighradiusButton } from '../ui/HighradiusButton';
import { HighradiusInput } from '../ui/HighradiusInput';
import { HighradiusTextarea } from '../ui/HighradiusTextarea';
import { HighradiusDialog } from '../ui/HighradiusDialog';
import { HighradiusAvatar } from '../ui/HighradiusAvatar';
import { getBusinessUsers, allocateTransaction } from '../../services/mockApi';
import { useAuth } from '../../context/AuthContext';
import type { Transaction, User } from '../../types';

interface Props {
  transaction: Transaction;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (updated: Transaction) => void;
}

export default function AllocationModal({ transaction: tx, isOpen, onClose, onSuccess }: Props) {
  const { currentUser } = useAuth();
  const [search, setSearch]         = useState('');
  const [users, setUsers]           = useState<User[]>([]);
  const [selected, setSelected]     = useState<User | null>(null);
  const [notes, setNotes]           = useState('');
  const [loading, setLoading]       = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError]           = useState('');
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) { setSearch(''); setSelected(null); setNotes(''); setError(''); return; }
    setLoading(true);
    getBusinessUsers({ search: '' }).then(setUsers).finally(() => setLoading(false));
    setTimeout(() => searchRef.current?.focus(), 100);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const t = setTimeout(() => {
      setLoading(true);
      getBusinessUsers({ search }).then(setUsers).finally(() => setLoading(false));
    }, 250);
    return () => clearTimeout(t);
  }, [search, isOpen]);

  const handleAllocate = async () => {
    if (!selected) return;
    setSubmitting(true); setError('');
    try {
      const updated = await allocateTransaction(tx.id, { assignedToUserId: selected.id, notes }, currentUser);
      onSuccess?.(updated);
      onClose();
    } catch (e: any) { setError(e.message); }
    finally { setSubmitting(false); }
  };

  return (
    <HighradiusDialog isOpen={isOpen} onOpenChange={open => { if (!open) onClose(); }}>
      <div className="flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Allocate Transaction</h2>
            <p className="text-sm text-gray-500 mt-0.5">{tx.taskId} · {String(tx.narrative ?? tx.description ?? '')}</p>
          </div>
          <HighradiusButton onPress={onClose} variant="ghost" className="p-2 border-0">
            <XClose className="w-5 h-5" />
          </HighradiusButton>
        </div>

        {/* Amount banner */}
        <div className="mx-6 mt-4 p-3 rounded-lg bg-gray-50 border border-gray-200 flex items-center justify-between">
          <span className="text-sm text-gray-600">Amount</span>
          <span className={`text-base font-semibold ${tx.drCr === 'CR' ? 'text-green-700' : 'text-red-600'}`}>
            {tx.drCr === 'CR' ? '+' : '−'}
            {new Intl.NumberFormat('en-US', { minimumFractionDigits: 2 }).format(tx.totalAmount as number)} {tx.currency as string}
          </span>
        </div>

        {/* Search */}
        <div className="px-6 pt-4">
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Search Business Users</label>
          <div className="relative">
            <SearchLg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            <HighradiusInput
              ref={searchRef}
              value={search}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
              placeholder="Search by name, email, or business unit…"
              className="w-full pl-9 pr-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
        </div>

        {/* User list */}
        <div className="px-6 pt-3 pb-2 flex-1 overflow-y-auto" style={{ maxHeight: 260 }}>
          {loading ? (
            <p className="text-sm text-gray-400 text-center py-6">Loading users…</p>
          ) : users.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-6">No users found</p>
          ) : (
            <div className="space-y-1">
              {users.map(u => (
                <HighradiusButton key={u.id} onPress={() => setSelected(u)}
                  variant="ghost"
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg border transition-colors text-left ${
                    selected?.id === u.id ? 'border-brand-500 bg-brand-50' : 'border-transparent hover:bg-gray-50'
                  }`}
                >
                  <HighradiusAvatar name={u.name} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">{u.name}</p>
                    <p className="text-xs text-gray-500 truncate">{u.department} · {u.businessUnit}</p>
                  </div>
                  {selected?.id === u.id && <CheckCircle className="w-4 h-4 text-brand-600 flex-shrink-0" />}
                </HighradiusButton>
              ))}
            </div>
          )}
        </div>

        {/* Notes */}
        <div className="px-6 pt-2">
          <HighradiusTextarea
            label="Notes (optional)"
            value={notes}
            onChange={e => setNotes(e.target.value)}
            rows={2}
            placeholder="Add any context for the assignee…"
          />
        </div>

        {error && <p className="px-6 pt-1 text-sm text-red-600">{error}</p>}

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 flex gap-3 mt-2">
          <HighradiusButton onPress={onClose} variant="secondary" className="flex-1">Cancel</HighradiusButton>
          <HighradiusButton onPress={handleAllocate} variant="primary" isDisabled={!selected || submitting} className="flex-1">
            <UserPlus01 className="w-4 h-4" />
            {submitting ? 'Allocating…' : `Allocate${selected ? ` to ${selected.name.split(' ')[0]}` : ''}`}
          </HighradiusButton>
        </div>
      </div>
    </HighradiusDialog>
  );
}
