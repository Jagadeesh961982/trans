import { useState, useEffect } from 'react';
import { XClose } from '@untitledui/icons';
import { getBusinessUsers, allocateTransaction } from '../../services/mockApi';
import { useAuth } from '../../context/AuthContext';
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
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (updated: Transaction) => void;
}

export default function AssignModal({ transaction: tx, isOpen, onClose, onSuccess }: Props) {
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
      const updated = await allocateTransaction(tx.id, { assignedToUserId: selected.id, notes: '' }, currentUser);
      onSuccess?.(updated);
      onClose();
    } catch (e: any) { setError(e.message); }
    finally { setSubmitting(false); }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="bg-white rounded-xl shadow-2xl w-[480px] p-6" style={{ fontFamily: "'DM Sans', sans-serif" }}>
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-[16px] font-semibold text-[#1a1d23]">Assign transaction</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 cursor-pointer">
            <XClose className="w-5 h-5" />
          </button>
        </div>

        {/* Business group */}
        <div className="mb-4">
          <label className="block text-[13px] font-medium text-[#374151] mb-1.5">Select business group</label>
          <div className="relative">
            <button
              onClick={() => setGroupOpen(o => !o)}
              className="w-full flex items-center justify-between h-9 px-3 border border-[#d1d5db] rounded-lg text-[13px] text-left bg-white hover:bg-[#f9fafb] cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand-400"
            >
              <span className={group ? 'text-[#1a1d23]' : 'text-[#9ca3af]'}>{group || 'Search business group'}</span>
              <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="#6b7280" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d={groupOpen ? 'M5 15l7-7 7 7' : 'M19 9l-7 7-7-7'} />
              </svg>
            </button>
            {groupOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setGroupOpen(false)} />
                <div className="absolute z-20 left-0 right-0 top-full mt-1 bg-white border border-[#e3e6ea] rounded-lg shadow-lg py-1">
                  {BUSINESS_GROUPS.map(g => (
                    <button key={g} onClick={() => { setGroup(g); setGroupOpen(false); setSelected(null); }}
                      className={`w-full text-left px-4 py-2 text-[13px] hover:bg-[#f9fafb] cursor-pointer ${g === group ? 'text-brand-600 font-medium' : 'text-[#1a1d23]'}`}>
                      {g}
                    </button>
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
            value={search} onChange={e => { setSearch(e.target.value); setSelected(null); }}
            placeholder="Search primary preparer"
            className="w-full h-9 pl-9 pr-3 border border-[#d1d5db] rounded-lg text-[13px] focus:outline-none focus:ring-2 focus:ring-brand-400"
          />
        </div>

        {/* User list (shown when searching) */}
        {search && (
          <div className="max-h-40 overflow-y-auto border border-[#e3e6ea] rounded-lg mb-4">
            {filteredUsers.length === 0 ? (
              <p className="px-4 py-3 text-[13px] text-[#9ca3af]">No users found</p>
            ) : filteredUsers.map(u => (
              <button key={u.id} onClick={() => setSelected(u)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 text-left text-[13px] hover:bg-[#f9fafb] cursor-pointer ${selected?.id === u.id ? 'bg-[#eff6ff]' : ''}`}>
                <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="#9ca3af" strokeWidth="2">
                  <path strokeLinecap="round" d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z" />
                </svg>
                <span className="text-[#1a1d23]">{u.email}</span>
              </button>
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
          <button onClick={onClose} className="flex-1 h-9 border border-[#d1d5db] rounded-lg text-[13px] font-medium text-[#374151] hover:bg-[#f9fafb] cursor-pointer">
            Cancel
          </button>
          <button
            onClick={handleAssign}
            disabled={!selected || submitting}
            className="flex-1 h-9 bg-[#2563eb] text-white rounded-lg text-[13px] font-medium hover:bg-[#1d4ed8] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            {submitting ? 'Assigning…' : 'Assign'}
          </button>
        </div>
      </div>
    </div>
  );
}
