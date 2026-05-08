import React, { useState, useEffect } from 'react';
import { Plus, Trash01, XClose, GitBranch01, SearchLg } from '@untitledui/icons';
import { HighradiusButton } from '../ui/HighradiusButton';
import { HighradiusInput } from '../ui/HighradiusInput';
import { HighradiusDialog } from '../ui/HighradiusDialog';
import { HighradiusAvatar } from '../ui/HighradiusAvatar';
import { getBusinessUsers, splitTransaction } from '../../services/mockApi';
import { useAuth } from '../../context/AuthContext';
import type { Transaction, User } from '../../types';

const fmt = (n: number) =>
  new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);

interface SplitRow {
  amount: string;
  assignedToUserId: string;
  notes: string;
}

interface Props {
  transaction: Transaction;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (result: any) => void;
}

export default function SplitModal({ transaction: tx, isOpen, onClose, onSuccess }: Props) {
  const { currentUser } = useAuth();
  const [users, setUsers]           = useState<User[]>([]);
  const [splits, setSplits]         = useState<SplitRow[]>([{ amount: '', assignedToUserId: '', notes: '' }]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError]           = useState('');
  const [search, setSearch]         = useState('');

  useEffect(() => {
    if (!isOpen) { setSplits([{ amount: '', assignedToUserId: '', notes: '' }]); setError(''); return; }
    getBusinessUsers({}).then(setUsers);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const t = setTimeout(() => getBusinessUsers({ search }).then(setUsers), 250);
    return () => clearTimeout(t);
  }, [search, isOpen]);

  const totalSplit = splits.reduce((s, r) => s + (parseFloat(r.amount) || 0), 0);
  const remaining  = ((tx?.totalAmount as number) || 0) - totalSplit;
  const isBalanced = Math.abs(remaining) < 0.01;

  const updateSplit = (i: number, field: keyof SplitRow, val: string) =>
    setSplits(prev => prev.map((s, idx) => idx === i ? { ...s, [field]: val } : s));
  const addSplit    = () => setSplits(prev => [...prev, { amount: '', assignedToUserId: '', notes: '' }]);
  const removeSplit = (i: number) => setSplits(prev => prev.filter((_, idx) => idx !== i));

  const handleSubmit = async () => {
    if (!isBalanced) { setError('Split amounts must equal the total transaction amount.'); return; }
    if (splits.some(s => !s.assignedToUserId || !s.amount)) {
      setError('Each split must have an amount and an assigned user.'); return;
    }
    setSubmitting(true); setError('');
    try {
      const result = await splitTransaction(
        tx.id,
        { splits: splits.map(s => ({ amount: parseFloat(s.amount), assignedToUserId: s.assignedToUserId, notes: s.notes })) },
        currentUser,
      );
      onSuccess?.(result);
      onClose();
    } catch (e: any) { setError(e.message); }
    finally { setSubmitting(false); }
  };

  const totalAmount = (tx?.totalAmount as number) || 0;

  return (
    <HighradiusDialog isOpen={isOpen} onOpenChange={open => { if (!open) onClose(); }} width="max-w-2xl">
      <div className="flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Split Transaction</h2>
            <p className="text-sm text-gray-500 mt-0.5">{tx.taskId} · Total: {fmt(totalAmount)} {tx.currency as string}</p>
          </div>
          <HighradiusButton onPress={onClose} variant="ghost" className="p-2 border-0"><XClose className="w-5 h-5" /></HighradiusButton>
        </div>

        {/* Balance bar */}
        <div className="px-6 pt-4">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-sm font-medium text-gray-600">Allocated</span>
            <span className={`text-sm font-semibold ${isBalanced ? 'text-green-600' : remaining < 0 ? 'text-red-600' : 'text-orange-500'}`}>
              {fmt(totalSplit)} / {fmt(totalAmount)} {tx.currency as string}{' '}
              {remaining > 0 ? `(${fmt(remaining)} remaining)` : remaining < 0 ? `(${fmt(-remaining)} over)` : '✓ Balanced'}
            </span>
          </div>
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${isBalanced ? 'bg-green-500' : remaining < 0 ? 'bg-red-500' : 'bg-brand-500'}`}
              style={{ width: `${Math.min(100, (totalSplit / totalAmount) * 100)}%` }}
            />
          </div>
        </div>

        {/* User search */}
        <div className="px-6 pt-4 pb-2">
          <div className="relative">
            <SearchLg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            <HighradiusInput
              value={search}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
              placeholder="Search business users…"
              className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
        </div>

        {/* Splits */}
        <div className="px-6 pb-2 flex-1 overflow-y-auto space-y-3" style={{ maxHeight: 340 }}>
          {splits.map((split, i) => {
            const assignedUser = users.find(u => u.id === split.assignedToUserId);
            return (
              <div key={i} className="p-4 border border-gray-200 rounded-xl space-y-3 bg-gray-50">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-gray-700">Split {i + 1}</span>
                  {splits.length > 1 && (
                    <HighradiusButton onPress={() => removeSplit(i)} variant="ghost" className="p-1 border-0 text-red-400 hover:text-red-600 hover:bg-red-50">
                      <Trash01 className="w-4 h-4" />
                    </HighradiusButton>
                  )}
                </div>
                <div className="flex gap-3">
                  <div className="flex-1">
                    <label className="block text-xs font-medium text-gray-600 mb-1">Amount ({tx.currency as string})</label>
                    <HighradiusInput
                      type="number"
                      min="0"
                      step="0.01"
                      value={split.amount}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateSplit(i, 'amount', e.target.value)}
                      placeholder="0.00"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />
                  </div>
                  {remaining > 0 && !split.amount && (
                    <HighradiusButton onPress={() => updateSplit(i, 'amount', remaining.toFixed(2))}
                      variant="ghost"
                      className="self-end mb-px text-xs text-brand-600 hover:text-brand-700 font-medium whitespace-nowrap border-0">
                      Use remaining
                    </HighradiusButton>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">Assign to</label>
                  {assignedUser ? (
                    <div className="flex items-center gap-2 p-2 border border-brand-200 bg-brand-50 rounded-lg">
                      <HighradiusAvatar name={assignedUser.name} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900">{assignedUser.name}</p>
                        <p className="text-xs text-gray-500">{assignedUser.businessUnit}</p>
                      </div>
                      <HighradiusButton onPress={() => updateSplit(i, 'assignedToUserId', '')} variant="ghost" className="p-0 border-0 text-gray-400 hover:text-gray-600">
                        <XClose className="w-4 h-4" />
                      </HighradiusButton>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-1 max-h-28 overflow-y-auto border border-gray-200 rounded-lg p-1 bg-white">
                      {users.map(u => (
                        <HighradiusButton key={u.id} onPress={() => updateSplit(i, 'assignedToUserId', u.id)}
                          variant="ghost"
                          className="flex items-center gap-2 p-2 rounded-md hover:bg-gray-50 text-left border-0">
                          <HighradiusAvatar name={u.name} />
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-gray-900 truncate">{u.name}</p>
                            <p className="text-xs text-gray-400 truncate">{u.businessUnit}</p>
                          </div>
                        </HighradiusButton>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Notes <span className="font-normal text-gray-400">(optional)</span>
                  </label>
                  <HighradiusInput
                    value={split.notes}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateSplit(i, 'notes', e.target.value)}
                    placeholder="Context for assignee…"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              </div>
            );
          })}

          <HighradiusButton onPress={addSplit} variant="secondary" className="w-full justify-center py-2.5 border-dashed">
            <Plus className="w-4 h-4" /> Add Split
          </HighradiusButton>
        </div>

        {error && <p className="px-6 pt-1 text-sm text-red-600">{error}</p>}

        <div className="px-6 py-4 border-t border-gray-100 flex gap-3">
          <HighradiusButton onPress={onClose} variant="secondary" className="flex-1">Cancel</HighradiusButton>
          <HighradiusButton onPress={handleSubmit} variant="primary" isDisabled={submitting || !isBalanced} className="flex-1">
            <GitBranch01 className="w-4 h-4" />
            {submitting ? 'Splitting…' : 'Confirm Split'}
          </HighradiusButton>
        </div>
      </div>
    </HighradiusDialog>
  );
}
