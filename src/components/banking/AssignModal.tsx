import { useState, useEffect } from 'react';
import { XClose } from '@untitledui/icons';
import { getBusinessUsers, allocateTransaction } from '../../services/mockApi';
import { useAuth } from '../../context/AuthContext';
import { HighradiusButton } from '../ui/HighradiusButton';
import { HighradiusDialog } from '../ui/HighradiusDialog';
import type { Transaction, User } from '../../types';

const BUSINESS_GROUPS = [
  'Aviva Life & Pensions',
  'Aviva General Insurance',
  'Aviva Health',
  'Aviva Investors',
  'Aviva Commercial Lines',
  'Aviva Digital',
  'Aviva Broker Distribution',
  'Aviva Corporate',
  'Aviva Retirement',
  'Aviva Reinsurance',
];

interface Props {
  transaction: Transaction;
  transactions?: Transaction[];   // provided for bulk-assign
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (updated: Transaction) => void;
}

export default function AssignModal({ transaction: tx, transactions, isOpen, onClose, onSuccess }: Props) {
  const targets = transactions && transactions.length > 0 ? transactions : [tx];
  const { currentUser } = useAuth();
  const [group,      setGroup]      = useState('');
  const [groupOpen,  setGroupOpen]  = useState(false);
  const [search,     setSearch]     = useState('');
  const [users,      setUsers]      = useState<User[]>([]);
  const [selected,   setSelected]   = useState<User | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error,      setError]      = useState('');

  useEffect(() => {
    if (!isOpen) { setGroup(''); setSearch(''); setSelected(null); setError(''); return; }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    getBusinessUsers({ search }).then(setUsers);
  }, [isOpen, search]);

  const filteredUsers = group
    ? users.filter(u => u.businessUnit && BUSINESS_GROUPS.indexOf(group) >= 0)
    : users;

  const handleAssign = async () => {
    if (!selected) return;
    setSubmitting(true); setError('');
    try {
      let last: Transaction | undefined;
      for (const t of targets) {
        last = await allocateTransaction(t.id, { assignedToUserId: selected.id, notes: '' }, currentUser);
      }
      onSuccess?.(last!);
      onClose();
    } catch (e: any) { setError(e.message); }
    finally { setSubmitting(false); }
  };

  return (
    <HighradiusDialog isOpen={isOpen} onOpenChange={open => { if (!open) onClose(); }} width="max-w-[480px]">
      <div className="p-6" style={{ fontFamily: "'DM Sans', sans-serif" }}>
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-[16px] font-semibold text-[#1a1d23]">Assign transaction</h2>
          <HighradiusButton onPress={onClose} variant="ghost" className="p-1 border-0 text-gray-400 hover:text-gray-600">
            <XClose className="w-5 h-5" />
          </HighradiusButton>
        </div>

        {/* Business group */}
        <div className="mb-4">
          <label className="block text-[13px] font-medium text-[#374151] mb-1.5">Select business group</label>
          <div className="relative">
            <HighradiusButton
              onPress={() => setGroupOpen(o => !o)}
              variant="ghost"
              className="w-full flex items-center justify-between h-9 px-3 border border-[#d1d5db] rounded-lg text-[13px] text-left bg-white hover:bg-[#f9fafb] focus:outline-none focus:ring-2 focus:ring-brand-400"
            >
              <span className={group ? 'text-[#1a1d23]' : 'text-[#9ca3af]'}>{group || 'Search business group'}</span>
              <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="#6b7280" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d={groupOpen ? 'M5 15l7-7 7 7' : 'M19 9l-7 7-7-7'} />
              </svg>
            </HighradiusButton>
            {groupOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setGroupOpen(false)} />
                <div className="absolute z-20 left-0 right-0 top-full mt-1 bg-white border border-[#e3e6ea] rounded-lg shadow-lg py-1">
                  {BUSINESS_GROUPS.map(g => (
                    <HighradiusButton key={g} onPress={() => { setGroup(g); setGroupOpen(false); setSelected(null); }}
                      variant="ghost"
                      className={`w-full text-left px-4 py-2 text-[13px] hover:bg-[#f9fafb] border-0 ${g === group ? 'text-brand-600 font-medium' : 'text-[#1a1d23]'}`}>
                      {g}
                    </HighradiusButton>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Preparer search */}
        <div className="relative mb-4">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9ca3af] pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" /><path strokeLinecap="round" d="M21 21l-4.35-4.35" />
          </svg>
          <input
            value={search}
            onChange={e => { setSearch(e.target.value); setSelected(null); }}
            placeholder="Search primary preparer"
            className="w-full h-9 pl-9 pr-3 border border-[#d1d5db] rounded-lg text-[13px] focus:outline-none focus:ring-2 focus:ring-brand-400"
          />
        </div>

        {/* User list */}
        {search && (
          <div className="max-h-40 overflow-y-auto border border-[#e3e6ea] rounded-lg mb-4">
            {filteredUsers.length === 0 ? (
              <p className="px-4 py-3 text-[13px] text-[#9ca3af]">No users found</p>
            ) : filteredUsers.map(u => (
              <HighradiusButton key={u.id} onPress={() => setSelected(u)}
                variant="ghost"
                className={`w-full flex items-center gap-3 px-4 py-2.5 text-left text-[13px] hover:bg-[#f9fafb] border-0 ${selected?.id === u.id ? 'bg-[#eff6ff]' : ''}`}>
                <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="#9ca3af" strokeWidth="2">
                  <path strokeLinecap="round" d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z" />
                </svg>
                <span className="text-[#1a1d23]">{u.email}</span>
              </HighradiusButton>
            ))}
          </div>
        )}

        {/* Current / New Preparer */}
        <div className={`flex items-center gap-3 py-3 mb-4 ${selected ? 'justify-between' : ''}`}>
          <div>
            <p className="text-[12px] text-[#6b7280] mb-1">Current Preparer</p>
            <div className="flex items-center gap-2 text-[13px] text-[#374151]">
              <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="#9ca3af" strokeWidth="2">
                <path strokeLinecap="round" d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z" />
              </svg>
              <span>{tx.assignedToName ?? '—'}</span>
            </div>
          </div>
          {selected && (
            <>
              <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="#9ca3af" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
              <div>
                <p className="text-[12px] text-[#6b7280] mb-1">New Preparer</p>
                <div className="flex items-center gap-2 text-[13px] text-[#1a1d23] font-medium">
                  <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="#2563eb" strokeWidth="2">
                    <path strokeLinecap="round" d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z" />
                  </svg>
                  <span>{selected.email}</span>
                </div>
              </div>
            </>
          )}
        </div>

        {error && <p className="text-[12px] text-red-600 mb-3">{error}</p>}

        {/* Footer */}
        <div className="flex gap-3">
          <HighradiusButton onPress={onClose} variant="secondary" className="flex-1 h-9">Cancel</HighradiusButton>
          <HighradiusButton
            onPress={handleAssign}
            isDisabled={!selected || submitting}
            variant="primary"
            className="flex-1 h-9"
          >
            {submitting ? 'Assigning…' : 'Assign'}
          </HighradiusButton>
        </div>
      </div>
    </HighradiusDialog>
  );
}
