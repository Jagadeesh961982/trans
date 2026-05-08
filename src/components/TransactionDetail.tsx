import React, { useState, useEffect } from 'react';
import { HighradiusBadge as Badge } from './ui/HighradiusBadge';
import { HighradiusButton } from './ui/HighradiusButton';
import { HighradiusInput } from './ui/HighradiusInput';
import { useAuth } from '../context/AuthContext';
import { getTransactionById, addComment } from '../services/mockApi';
import type { Transaction, Comment, AuditEntry } from '../types';
import AssignModal      from './banking/AssignModal';
import MarkCompleteModal from './banking/MarkCompleteModal';
import ReopenModal       from './banking/ReopenModal';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const fmt = (n: number | null | undefined) =>
  new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n ?? 0);

function Field({ label, value, required }: { label: string; value?: string | number | null; required?: boolean }) {
  return (
    <div className="mb-3">
      <p className="text-[11.5px] text-[#6b7280] mb-0.5">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </p>
      <div className="h-8 px-3 flex items-center border border-[#e3e6ea] rounded-[6px] bg-[#f9fafb] text-[12.5px] text-[#1a1d23]">
        {value != null && value !== '' ? String(value) : <span className="text-[#9ca3af]">—</span>}
      </div>
    </div>
  );
}

function FieldRow({ children }: { children: React.ReactNode }) {
  return <div className="flex gap-2">{children}</div>;
}

function SectionToggle({ label, open, onToggle }: { label: string; open: boolean; onToggle: () => void }) {
  return (
    <button onClick={onToggle}
      className="flex items-center gap-2 text-[13px] font-semibold text-[#1a1d23] py-2 hover:text-[#2563eb] cursor-pointer w-full text-left">
      <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"
        className={`transition-transform ${open ? '' : '-rotate-90'}`}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
      </svg>
      {label}
    </button>
  );
}

function KV({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="flex items-baseline gap-2 py-1.5">
      <span className="text-[12px] text-[#6b7280] w-[110px] flex-shrink-0">{label}</span>
      <span className="text-[12.5px] text-[#1a1d23] truncate">{value ?? '—'}</span>
    </div>
  );
}

// ─── Tab types ────────────────────────────────────────────────────────────────

type PanelTab = 'resolution' | 'activity' | 'comments' | 'attachments';

// ─── Props ────────────────────────────────────────────────────────────────────

interface Props {
  transactions:  Transaction[];
  selectedIndex: number | null;
  onIndexChange: (i: number | null) => void;
  onMutated?:    () => void;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function TransactionDetail({ transactions, selectedIndex, onIndexChange, onMutated }: Props) {
  const { currentUser } = useAuth();

  const [tx,      setTx]      = useState<Transaction | null>(null);
  const [loading, setLoading] = useState(false);
  const [tab,     setTab]     = useState<PanelTab>('resolution');

  const [sectionTx,       setSectionTx]       = useState(true);
  const [sectionAssigned, setSectionAssigned] = useState(true);
  const [sectionOthers,   setSectionOthers]   = useState(false);

  const [comment,  setComment]  = useState('');
  const [posting,  setPosting]  = useState(false);

  const [showAssign,  setShowAssign]  = useState(false);
  const [showMark,    setShowMark]    = useState(false);
  const [showReopen,  setShowReopen]  = useState(false);

  const isOpen = selectedIndex !== null && selectedIndex >= 0;
  const baseTx = isOpen ? (transactions[selectedIndex] ?? null) : null;

  useEffect(() => {
    if (!baseTx) { setTx(null); return; }
    setLoading(true);
    getTransactionById(baseTx.id).then(setTx).catch(() => setTx(baseTx)).finally(() => setLoading(false));
    setTab('resolution');
  }, [baseTx?.id]);

  const displayTx  = tx ?? baseTx;
  const status     = (displayTx?.statusFromSystem ?? displayTx?.workflowStatus ?? '') as string;
  const isSubmitted = status === 'Submitted';
  const ageingDays  = (displayTx?.ageingDays ?? 0) as number;
  const amount      = (displayTx?.totalAmount ?? displayTx?.amount ?? 0) as number;
  const currency    = (displayTx?.currency ?? displayTx?.accountCurrency ?? '') as string;

  const role       = currentUser?.role;
  const isBanking  = role === 'banking' || role === 'admin';

  const refresh = async () => {
    if (!displayTx) return;
    const updated = await getTransactionById(displayTx.id);
    setTx(updated);
    onMutated?.();
  };

  const handleComment = async () => {
    if (!comment.trim() || !displayTx) return;
    setPosting(true);
    try { await addComment(displayTx.id, { text: comment }, currentUser); setComment(''); await refresh(); }
    finally { setPosting(false); }
  };

  const total = transactions.length;
  const idx   = selectedIndex ?? 0;

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop with blur */}
      <div
        className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
        onClick={() => onIndexChange(null)}
      />

      {/* Centered 60% modal */}
      <div
        className="fixed z-50 bg-white shadow-2xl flex flex-col overflow-hidden rounded-xl"
        style={{
          width: '60%',
          height: '90vh',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          fontFamily: "'DM Sans', sans-serif",
        }}
      >
        {/* ── Top navigation bar ── */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-[#e3e6ea] bg-white flex-shrink-0">
          <span className="text-[12.5px] text-[#6b7280]">
            {idx + 1} of {total} Transaction Details
          </span>
          <div className="flex items-center gap-2">
            <HighradiusButton
              onPress={() => onIndexChange(Math.max(0, idx - 1))}
              isDisabled={idx <= 0}
              variant="ghost"
              className="flex items-center gap-1 text-[12.5px] text-[#374151] hover:text-[#2563eb] disabled:opacity-30 border-0 p-0"
            >
              <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
              Previous
            </HighradiusButton>
            <HighradiusButton
              onPress={() => onIndexChange(Math.min(total - 1, idx + 1))}
              isDisabled={idx >= total - 1}
              variant="ghost"
              className="flex items-center gap-1 text-[12.5px] text-[#374151] hover:text-[#2563eb] disabled:opacity-30 border-0 p-0"
            >
              Next
              <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </HighradiusButton>
            <div className="w-px h-4 bg-[#e3e6ea] mx-1" />
            <HighradiusButton onPress={() => onIndexChange(null)} variant="ghost" className="text-[#6b7280] hover:text-[#1a1d23] border-0 p-0">
              <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </HighradiusButton>
          </div>
        </div>

        {/* ── Transaction title row ── */}
        <div className="flex items-center gap-3 px-5 py-3 border-b border-[#e3e6ea] bg-white flex-shrink-0">
          <h2 className="text-[20px] font-bold text-[#1a1d23] mr-1">{displayTx?.taskId}</h2>
          {status && <Badge label={status} variant="status" />}
          {ageingDays > 0 && (
            <span className="flex items-center gap-1 text-[12px] text-[#ea580c]">
              <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="9" /><path strokeLinecap="round" d="M12 7v5l3 3" />
              </svg>
              {ageingDays} Days overdue
            </span>
          )}
          <div className="ml-auto flex items-center gap-2">
            {isBanking && !isSubmitted && (
              <HighradiusButton onPress={() => setShowMark(true)} variant="primary"
                className="flex items-center gap-1.5 h-8 px-3 text-[12.5px] font-medium">
                <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                Mark completed
              </HighradiusButton>
            )}
            {isBanking && isSubmitted && (
              <HighradiusButton onPress={() => setShowReopen(true)} variant="primary"
                className="flex items-center gap-1.5 h-8 px-3 text-[12.5px] font-medium">
                <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M1 4v6h6M23 20v-6h-6" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20.49 9A9 9 0 005.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 013.51 15" />
                </svg>
                Reopen
              </HighradiusButton>
            )}
            {isBanking && (
              <HighradiusButton onPress={() => setShowAssign(true)} variant="secondary"
                className="h-8 px-3 text-[12.5px] font-medium text-[#374151]">
                Assign
              </HighradiusButton>
            )}
            <HighradiusButton variant="ghost" className="w-8 h-8 flex items-center justify-center border border-[#d1d5db] text-[#6b7280] p-0">
              <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="5" r="1" fill="currentColor" />
                <circle cx="12" cy="12" r="1" fill="currentColor" />
                <circle cx="12" cy="19" r="1" fill="currentColor" />
              </svg>
            </HighradiusButton>
          </div>
        </div>

        {/* ── Main content: left panel + right panel ── */}
        {loading ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="w-6 h-6 border-2 border-[#2563eb] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="flex-1 flex min-h-0">

            {/* ── LEFT panel ── */}
            <div className="w-[280px] flex-shrink-0 border-r border-[#e3e6ea] overflow-y-auto bg-white px-4 py-4">
              {/* Amount */}
              <div className="mb-4">
                <p className="text-[11.5px] text-[#6b7280] mb-0.5">Transaction Amount</p>
                <p className={`text-[18px] font-semibold ${
                  displayTx?.drCr === 'CR' ? 'text-[#16a34a]' :
                  displayTx?.drCr === 'DR' ? 'text-[#dc2626]' : 'text-[#1a1d23]'
                }`}>
                  {displayTx?.drCr === 'CR' ? '+' : displayTx?.drCr === 'DR' ? '−' : ''}
                  {fmt(amount)} {currency}
                </p>
              </div>

              <div className="border-t border-[#e3e6ea] -mx-4 mb-2" />

              {/* Transaction section */}
              <SectionToggle label="Transaction" open={sectionTx} onToggle={() => setSectionTx(o => !o)} />
              {sectionTx && (
                <div className="pl-2 pb-2">
                  <KV label="ERP Trxn ID"        value={displayTx?.erpId as string} />
                  <KV label="Business Unit"       value={displayTx?.businessUnit as string} />
                  <KV label="Entity & Nominal"    value={displayTx?.entity as string} />
                  <KV label="Bank Account"        value={displayTx?.bankAccount as string} />
                  <KV label="Transaction date"    value={displayTx?.date as string} />
                  <KV label="Narrative"           value={(displayTx?.narrative ?? displayTx?.description) as string} />
                </div>
              )}

              <div className="border-t border-[#e3e6ea] -mx-4 mb-2" />

              {/* Assigned to section */}
              <SectionToggle label="Assigned to" open={sectionAssigned} onToggle={() => setSectionAssigned(o => !o)} />
              {sectionAssigned && (
                <div className="pl-2 pb-2">
                  <KV label="Current owner"  value={displayTx?.assignedToName as string} />
                  <KV label="Business group" value={displayTx?.assignedToBU as string} />
                  <KV label="Business user"  value={displayTx?.assignedToName as string} />
                  <KV label="Banking group"  value={(displayTx as any)?.bankingGroup ?? null} />
                  <KV label="Banking user"   value={displayTx?.assignedToName as string} />
                </div>
              )}

              <div className="border-t border-[#e3e6ea] -mx-4 mb-2" />

              {/* Others section */}
              <SectionToggle label="Others" open={sectionOthers} onToggle={() => setSectionOthers(o => !o)} />
              {sectionOthers && (
                <div className="pl-2 pb-2">
                  <KV label="Workflow Status" value={displayTx?.workflowStatus} />
                  <KV label="Data Source"     value={displayTx?.dataSource as string} />
                  <KV label="Bank Code"       value={displayTx?.bankCode as string} />
                  <KV label="Bank Reference"  value={displayTx?.bankRef as string} />
                </div>
              )}
            </div>

            {/* ── RIGHT panel ── */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
              {/* Tabs */}
              <div className="flex items-center border-b border-[#e3e6ea] px-5 bg-white flex-shrink-0">
                {(['resolution', 'activity', 'comments', 'attachments'] as PanelTab[]).map(t => (
                  <button key={t} onClick={() => setTab(t)}
                    className={`py-3 px-1 mr-5 text-[13px] font-medium capitalize border-b-2 transition-colors cursor-pointer ${
                      tab === t
                        ? 'border-[#2563eb] text-[#2563eb]'
                        : 'border-transparent text-[#6b7280] hover:text-[#374151]'
                    }`}>
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </button>
                ))}
              </div>

              {/* Tab content */}
              <div className="flex-1 overflow-y-auto">

                {/* ─ Resolution tab ─ */}
                {tab === 'resolution' && (
                  <div className="grid grid-cols-2 gap-5 p-5">
                    {/* Left: Allocation */}
                    <div>
                      <p className="text-[13px] font-semibold text-[#1a1d23] mb-3">Allocation</p>
                      <Field label="Allocation details"         value={displayTx?.allocationDetails as string}  required />
                      <FieldRow>
                        <div className="flex-1">
                          <Field label="Allocation currency" value={displayTx?.allocationCurrency as string} required />
                        </div>
                        <div className="flex-1">
                          <Field label="Allocation amount" value={displayTx?.allocationAmount != null ? fmt(displayTx.allocationAmount as number) : null} required />
                        </div>
                      </FieldRow>
                      <Field label="System allocation reference" value={displayTx?.sysAllocRef as string} />
                      <Field label="Payer"                       value={displayTx?.payerName as string} />
                      <Field label="Return to source"            value={displayTx?.returnToSource as string} />
                    </div>

                    {/* Right: Additional info */}
                    <div>
                      <p className="text-[13px] font-semibold text-[#1a1d23] mb-3">Additional info</p>
                      {(status === 'In Review' || isSubmitted) && (
                        <Field label="Completion reason"           value={(displayTx as any)?.completionReason as string} required />
                      )}
                      <Field label="Responsible team"              value={displayTx?.responsibleTeam as string}        required />
                      <Field label="Additional info (From bank)"   value={displayTx?.additionalInfo as string}         required />
                      <Field label="Additional info (From other sources)" value={displayTx?.otherInfo as string}       required />
                    </div>
                  </div>
                )}

                {/* ─ Activity tab ─ */}
                {tab === 'activity' && (
                  <div className="p-5">
                    {((displayTx?.auditLog ?? []) as AuditEntry[]).length === 0 ? (
                      <p className="text-[13px] text-[#9ca3af]">No activity yet.</p>
                    ) : (
                      <div className="relative">
                        <div className="absolute left-3 top-0 bottom-0 w-px bg-[#e3e6ea]" />
                        <div className="space-y-4">
                          {((displayTx?.auditLog ?? []) as AuditEntry[]).map((entry, i) => (
                            <div key={entry.id ?? i} className="relative pl-8">
                              <div className="absolute left-0 w-6 h-6 rounded-full bg-white border-2 border-[#e3e6ea] flex items-center justify-center">
                                <div className="w-2 h-2 rounded-full bg-[#6b7280]" />
                              </div>
                              <p className="text-[12.5px] font-medium text-[#1a1d23]">{entry.action.replace(/_/g, ' ')}</p>
                              <p className="text-[11.5px] text-[#6b7280] mt-0.5">
                                {entry.userName} · {new Date(entry.timestamp).toLocaleString()}
                              </p>
                              {entry.details && <p className="text-[11.5px] text-[#9ca3af] mt-0.5">{entry.details}</p>}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* ─ Comments tab ─ */}
                {tab === 'comments' && (
                  <div className="p-5 flex flex-col gap-3">
                    {((displayTx?.comments ?? []) as Comment[]).length === 0 ? (
                      <p className="text-[13px] text-[#9ca3af]">No comments yet.</p>
                    ) : (
                      ((displayTx?.comments ?? []) as Comment[]).map(c => (
                        <div key={c.id} className="flex gap-3">
                          <div className="w-7 h-7 rounded-full bg-[#f3f4f6] flex items-center justify-center flex-shrink-0">
                            <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="#6b7280" strokeWidth="2">
                              <path strokeLinecap="round" d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z" />
                            </svg>
                          </div>
                          <div className="flex-1 bg-[#f9fafb] rounded-lg px-3 py-2.5">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-[12px] font-semibold text-[#1a1d23]">{c.userName}</span>
                              <span className="text-[11px] text-[#9ca3af]">{new Date(c.timestamp).toLocaleString()}</span>
                            </div>
                            <p className="text-[12.5px] text-[#374151]">{c.text}</p>
                          </div>
                        </div>
                      ))
                    )}
                    <div className="flex gap-2 mt-2">
                      <HighradiusInput
                        value={comment}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setComment(e.target.value)}
                        onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleComment(); } }}
                        placeholder="Add a comment…"
                        className="flex-1 h-9 px-3 border border-[#d1d5db] rounded-lg text-[12.5px]"
                      />
                      <HighradiusButton onPress={handleComment} isDisabled={!comment.trim() || posting}
                        variant="primary" className="h-9 px-3 text-[12.5px]">
                        Send
                      </HighradiusButton>
                    </div>
                  </div>
                )}

                {/* ─ Attachments tab ─ */}
                {tab === 'attachments' && (
                  <div className="p-5">
                    <p className="text-[13px] text-[#9ca3af]">No attachments.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── Modals ── */}
      {displayTx && (
        <>
          <AssignModal
            transaction={displayTx}
            isOpen={showAssign}
            onClose={() => setShowAssign(false)}
            onSuccess={updated => { setTx(updated); onMutated?.(); }}
          />
          <MarkCompleteModal
            transaction={displayTx}
            isOpen={showMark}
            onClose={() => setShowMark(false)}
            onSuccess={updated => { setTx(updated); onMutated?.(); }}
          />
          <ReopenModal
            transaction={displayTx}
            isOpen={showReopen}
            onClose={() => setShowReopen(false)}
            onSuccess={updated => { setTx(updated); onMutated?.(); }}
          />
        </>
      )}
    </>
  );
}
