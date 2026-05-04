import { useState, useEffect, useRef } from 'react';
import {
  XClose, UserPlus01, MessageTextCircle01, ArrowRight,
  CheckCircle, Clock, GitBranch01, Send01, User01,
} from '@untitledui/icons';
import { HighradiusBadge as Badge } from './ui/HighradiusBadge';
import { UiButton, UiModal } from './ui/controls';
import { useAuth } from '../context/AuthContext';
import { getTransactionById, addComment } from '../services/mockApi';
import AllocationModal from './banking/AllocationModal';
import SplitModal from './banking/SplitModal';
import ReassignModal from './business/ReassignModal';
import InvestigationModal from './business/InvestigationModal';

const fmt = n => new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n || 0);

// UntitledUI-style detail table wrapper
function DetailTable({ children }) {
  return (
    <div className="overflow-hidden rounded-xl ring-1 ring-gray-200">
      <table className="w-full">
        <tbody className="divide-y divide-gray-100">{children}</tbody>
      </table>
    </div>
  );
}

function DetailRow({ label, value, mono }) {
  return (
    <tr className="hover:bg-gray-50 transition-colors">
      <td className="px-4 py-2.5 text-xs font-medium text-gray-500 whitespace-nowrap w-48 align-top">
        {label}
      </td>
      <td className={`px-4 py-2.5 text-sm text-gray-900 text-right align-top ${mono ? 'font-mono text-xs' : ''}`}>
        {value ?? '—'}
      </td>
    </tr>
  );
}

const ACTION_ICONS = {
  CREATED: CheckCircle, ALLOCATED: UserPlus01, IN_PROGRESS: Clock, RESOLVED: CheckCircle,
  SPLIT: GitBranch01, SPLIT_CREATED: GitBranch01, REASSIGNED: ArrowRight, COMMENT: MessageTextCircle01, COMMENT_ADDED: MessageTextCircle01,
};
const ACTION_COLOR = {
  CREATED: 'text-gray-400', ALLOCATED: 'text-brand-500', IN_PROGRESS: 'text-yellow-500',
  RESOLVED: 'text-green-500', SPLIT: 'text-indigo-500', SPLIT_CREATED: 'text-indigo-400',
  REASSIGNED: 'text-orange-500', COMMENT: 'text-gray-400', COMMENT_ADDED: 'text-gray-400',
};

function extractMentions(text, users) {
  const found = [];
  (users || []).forEach(u => { if (text.includes(`@${u.name}`)) found.push(u.id); });
  return found;
}

export default function TransactionDetail({ transaction: initialTx, onClose, onMutated }) {
  const { currentUser } = useAuth();
  const [tx, setTx]                   = useState(null);
  const [loading, setLoading]         = useState(false);
  const [comment, setComment]         = useState('');
  const [posting, setPosting]         = useState(false);
  const [showAlloc, setShowAlloc]     = useState(false);
  const [showSplit, setShowSplit]     = useState(false);
  const [showReassign, setShowReassign] = useState(false);
  const [showInvest, setShowInvest]   = useState(false);
  const commentRef = useRef(null);

  useEffect(() => {
    if (!initialTx) { setTx(null); return; }
    setLoading(true);
    getTransactionById(initialTx.id).then(setTx).catch(() => setTx(initialTx)).finally(() => setLoading(false));
  }, [initialTx?.id]);

  const refresh = async () => {
    if (!tx) return;
    const updated = await getTransactionById(tx.id);
    setTx(updated);
    onMutated?.();
  };

  const handleComment = async () => {
    if (!comment.trim() || !tx) return;
    setPosting(true);
    try {
      await addComment(tx.id, { text: comment }, currentUser);
      setComment('');
      await refresh();
    } finally { setPosting(false); }
  };

  const role = currentUser?.role;
  const isBanking  = role === 'banking';
  const isBusiness = role === 'business';
  const isAdmin    = role === 'admin';
  const canAllocate = (isBanking || isAdmin) && tx?.workflowStatus === 'UNMATCHED';
  const canSplit    = (isBanking || isAdmin) && tx?.workflowStatus === 'UNMATCHED';
  const isMyTx      = isBusiness && tx?.assignedToUserId === currentUser?.id;
  const canInvest   = isMyTx && ['ALLOCATED', 'IN_PROGRESS'].includes(tx?.workflowStatus);
  const canReassign = isMyTx && ['ALLOCATED', 'IN_PROGRESS'].includes(tx?.workflowStatus);

  const isOpen = !!initialTx;
  const displayTx = tx || initialTx;

  const amount = displayTx?.totalAmount ?? displayTx?.amount ?? 0;

  return (
    <>
      <UiModal isOpen={isOpen} onOpenChange={open => { if (!open) onClose(); }}>
        <div className="h-full flex flex-col overflow-hidden">
          {/* Header */}
          <div className="flex items-start justify-between px-6 py-5 border-b border-gray-200 bg-white flex-shrink-0">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Badge label={displayTx?.type} variant="type" />
                <Badge label={displayTx?.workflowStatus || displayTx?.statusFromSystem} variant="status" />
                {displayTx?.isSplitParent && <Badge label="SPLIT" variant="status" />}
              </div>
              <h2 className="text-lg font-semibold text-gray-900">{displayTx?.taskId}</h2>
              <p className="text-sm text-gray-500 mt-0.5 line-clamp-2">{displayTx?.narrative || displayTx?.description}</p>
            </div>
            <UiButton onPress={onClose} variant="ghost" className="p-2 border-0 text-gray-400 hover:text-gray-600 flex-shrink-0">
              <XClose className="w-5 h-5" />
            </UiButton>
          </div>

          {/* Amount banner */}
          <div className={`px-6 py-4 flex-shrink-0 ${displayTx?.drCr === 'CR' ? 'bg-green-50 border-b border-green-100' : displayTx?.drCr === 'DR' ? 'bg-red-50 border-b border-red-100' : 'bg-blue-50 border-b border-blue-100'}`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{displayTx?.drCr === 'CR' ? 'Credit Amount' : displayTx?.drCr === 'DR' ? 'Debit Amount' : 'Amount'}</p>
                <p className={`text-3xl font-semibold mt-0.5 ${displayTx?.drCr === 'CR' ? 'text-green-700' : displayTx?.drCr === 'DR' ? 'text-red-600' : 'text-blue-700'}`}>
                  {displayTx?.drCr === 'CR' ? '+' : displayTx?.drCr === 'DR' ? '−' : ''}{fmt(amount)}
                  <span className="text-base font-normal ml-1">{displayTx?.currency ?? displayTx?.accountCurrency}</span>
                </p>
                {displayTx?.unallocatedValue > 0 && displayTx.workflowStatus !== 'RESOLVED' && (
                  <p className="text-xs text-orange-600 mt-1">Unallocated: {fmt(displayTx.unallocatedValue)} {displayTx.currency}</p>
                )}
              </div>
              {displayTx?.drCr && <Badge label={displayTx.drCr} variant="drCr" />}
            </div>
          </div>

          {/* Scrollable body */}
          <div className="flex-1 overflow-y-auto scrollbar-thin">
            {loading ? (
              <div className="flex items-center justify-center py-12"><div className="w-6 h-6 border-2 border-brand-600 border-t-transparent rounded-full animate-spin" /></div>
            ) : (
              <>
                {/* Core details */}
                <div className="px-6 pt-5 pb-3">
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Transaction Details</p>
                  <DetailTable>
                    <DetailRow label="Business Unit"    value={displayTx?.businessUnit} />
                    <DetailRow label="Entity / Nominal" value={displayTx?.entity} />
                    <DetailRow label="Bank Account"     value={displayTx?.bankAccount} mono />
                    <DetailRow label="Data Source"      value={displayTx?.dataSource} />
                    <DetailRow label="Date"             value={displayTx?.date} />
                    {displayTx?.type === 'Bank' && <>
                      <DetailRow label="ERP Identifier"  value={displayTx?.erpId} mono />
                      <DetailRow label="Bank Reference"  value={displayTx?.bankRef} mono />
                      <DetailRow label="Customer Ref"    value={displayTx?.customerRef} mono />
                      <DetailRow label="Payer Name"      value={displayTx?.payerName} />
                      <DetailRow label="TRN Type"        value={displayTx?.trnType} />
                      <DetailRow label="Origin Currency" value={displayTx?.originCurrency} />
                      <DetailRow label="Unallocated"     value={`${fmt(displayTx?.unallocatedValue)} ${displayTx?.currency}`} />
                      <DetailRow label="Add. Info (Other Sources)" value={displayTx?.otherInfo} />
                      <DetailRow label="Return to Source" value={displayTx?.returnToSource} />
                      {(isBanking || isAdmin) && <>
                        <DetailRow label="Add. Info (Bank) ★" value={displayTx?.additionalInfo} />
                        <DetailRow label="System Alloc. Ref ★" value={displayTx?.sysAllocRef} mono />
                      </>}
                    </>}
                    {displayTx?.type === 'Cashbook' && <>
                      <DetailRow label="Transaction ID"  value={displayTx?.transactionId} mono />
                      <DetailRow label="Transaction Ref" value={displayTx?.transactionRef} mono />
                      <DetailRow label="Policy / Claim"  value={displayTx?.policyClaimId} mono />
                      <DetailRow label="Value Date"      value={displayTx?.valueDate} />
                      <DetailRow label="Method"          value={displayTx?.transactionMethod} />
                      <DetailRow label="Type"            value={displayTx?.transactionType} />
                      <DetailRow label="Account Amount"  value={`${fmt(displayTx?.accountAmount)} ${displayTx?.currency}`} />
                      <DetailRow label="Policy/Claim/Invoice No." value={displayTx?.ledgerRef} mono />
                      <DetailRow label="Bank Stmt Date"  value={displayTx?.bankStatementDate} />
                      <DetailRow label="Bank Stmt Ref"   value={displayTx?.bankStatementRef} mono />
                      <DetailRow label="Void/Cancel/Reverse" value={displayTx?.voidCancelReverse} />
                      {displayTx?.voidCancelReverse === 'Yes' && <DetailRow label="Reason" value={displayTx?.reason} />}
                    </>}
                    {displayTx?.type === 'Partial' && <>
                      <DetailRow label="Match ID / Ref"  value={displayTx?.matchIdRef} mono />
                      <DetailRow label="Variance Amount" value={`${fmt(displayTx?.varianceAmount)} ${displayTx?.currency}`} />
                      <DetailRow label="Bank Reference"  value={displayTx?.bankRef} mono />
                      <DetailRow label="Return to Source" value={displayTx?.returnToSource} />
                    </>}
                    {displayTx?.type === 'CC/SUP' && <>
                      <DetailRow label="Transaction ID"  value={displayTx?.transactionId} mono />
                      <DetailRow label="Type"            value={displayTx?.transactionType} />
                      <DetailRow label="Method"          value={displayTx?.transactionMethod} />
                      <DetailRow label="Policy / Claim"  value={displayTx?.policyClaimId} mono />
                      <DetailRow label="Policy/Claim/Invoice No." value={displayTx?.ledgerRef} mono />
                      <DetailRow label="Bank Stmt Date"  value={displayTx?.bankStatementDate} />
                      <DetailRow label="Bank Stmt Ref"   value={displayTx?.bankStatementRef} mono />
                    </>}
                  </DetailTable>
                </div>

                {/* Assignment */}
                <div className="px-6 pt-3 pb-3">
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Assignment</p>
                  <DetailTable>
                    <DetailRow label="Assigned To"      value={displayTx?.assignedToName} />
                    <DetailRow label="Business Unit"    value={displayTx?.assignedToBU} />
                    <DetailRow label="Workflow Status"  value={displayTx?.workflowStatus} />
                    {displayTx?.workflowStatus === 'RESOLVED' && <>
                      {(displayTx?.type === 'Bank' || displayTx?.type === 'Partial') && <>
                        <DetailRow label="Allocation Amt"   value={displayTx?.allocationAmount ? `${fmt(displayTx.allocationAmount)} ${displayTx.allocationCurrency}` : null} />
                        <DetailRow label="Allocation Notes" value={displayTx?.allocationDetails} />
                      </>}
                      {(displayTx?.type === 'Cashbook' || displayTx?.type === 'CC/SUP') && <>
                        <DetailRow label="Policy/Claim/Invoice No." value={displayTx?.ledgerRef} mono />
                        <DetailRow label="Bank Stmt Date"   value={displayTx?.bankStatementDate} />
                        <DetailRow label="Bank Stmt Ref"    value={displayTx?.bankStatementRef} mono />
                        {displayTx?.type === 'Cashbook' && <>
                          <DetailRow label="Void/Cancel/Reverse" value={displayTx?.voidCancelReverse} />
                          {displayTx?.voidCancelReverse === 'Yes' && <DetailRow label="Reason" value={displayTx?.reason} />}
                        </>}
                      </>}
                    </>}
                  </DetailTable>
                </div>

                {/* Comments */}
                {(displayTx?.comments?.length > 0 || true) && (
                  <div className="px-6 pt-3 pb-2">
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Comments</p>
                    <div className="space-y-3">
                      {(displayTx?.comments || []).map(c => (
                        <div key={c.id} className="flex gap-3">
                          <div className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
                            <User01 className="w-3.5 h-3.5 text-gray-500" />
                          </div>
                          <div className="flex-1 bg-gray-50 rounded-xl px-3.5 py-2.5">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-xs font-semibold text-gray-800">{c.userName}</span>
                              <span className="text-xs text-gray-400">{new Date(c.timestamp).toLocaleString()}</span>
                            </div>
                            <p className="text-sm text-gray-700 leading-relaxed">{c.text}</p>
                          </div>
                        </div>
                      ))}
                      {(displayTx?.comments || []).length === 0 && <p className="text-sm text-gray-400">No comments yet.</p>}
                    </div>
                    {/* Comment input */}
                    <div className="flex gap-2 mt-3">
                      <input value={comment} onChange={e => setComment(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleComment(); } }}
                        placeholder="Add a comment… Use @ to mention users"
                        className="flex-1 px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500" />
                      <UiButton onPress={handleComment} variant="primary" disabled={!comment.trim() || posting} className="px-3">
                        <Send01 className="w-4 h-4" />
                      </UiButton>
                    </div>
                  </div>
                )}

                {/* Audit trail */}
                <div className="px-6 pt-3 pb-6">
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Audit Trail</p>
                  <div className="relative">
                    <div className="absolute left-3 top-0 bottom-0 w-px bg-gray-200" />
                    <div className="space-y-4">
                      {(displayTx?.auditLog || []).map((entry, i) => {
                        const Icon = ACTION_ICONS[entry.action] || CheckCircle;
                        const color = ACTION_COLOR[entry.action] || 'text-gray-400';
                        return (
                          <div key={entry.id || i} className="relative flex items-start gap-4 pl-8">
                            <div className={`absolute left-0 w-6 h-6 rounded-full bg-white border-2 border-gray-200 flex items-center justify-center ${color}`}>
                              <Icon className="w-3 h-3" />
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-900">{entry.action.replace(/_/g, ' ')}</p>
                              <p className="text-xs text-gray-500 mt-0.5">{entry.userName} · {new Date(entry.timestamp).toLocaleString()}</p>
                              {entry.details && <p className="text-xs text-gray-400 mt-0.5">{entry.details}</p>}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Action footer */}
          {(canAllocate || canSplit || canInvest || canReassign) && (
            <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex gap-2 flex-shrink-0">
              {canSplit && (
                <UiButton onPress={() => setShowSplit(true)} variant="secondary" className="flex-1 justify-center">
                  <GitBranch01 className="w-4 h-4" /> Split
                </UiButton>
              )}
              {canReassign && (
                <UiButton onPress={() => setShowReassign(true)} variant="secondary" className="flex-1 justify-center">
                  <ArrowRight className="w-4 h-4" /> Reassign
                </UiButton>
              )}
              {canInvest && (
                <UiButton onPress={() => setShowInvest(true)} variant="primary" className="flex-1 justify-center bg-green-600 border-green-600 hover:bg-green-700">
                  <CheckCircle className="w-4 h-4" /> Investigate
                </UiButton>
              )}
              {canAllocate && (
                <UiButton onPress={() => setShowAlloc(true)} variant="primary" className="flex-1 justify-center">
                  <UserPlus01 className="w-4 h-4" /> Allocate
                </UiButton>
              )}
            </div>
          )}
        </div>
      </UiModal>

      {tx && <>
        <AllocationModal    transaction={tx} isOpen={showAlloc}   onClose={() => setShowAlloc(false)}   onSuccess={updated => { setTx(updated); onMutated?.(); }} />
        <SplitModal         transaction={tx} isOpen={showSplit}   onClose={() => setShowSplit(false)}   onSuccess={() => { refresh(); onMutated?.(); }} />
        <ReassignModal      transaction={tx} isOpen={showReassign} onClose={() => setShowReassign(false)} onSuccess={updated => { setTx(updated); onMutated?.(); }} />
        <InvestigationModal transaction={tx} isOpen={showInvest}  onClose={() => setShowInvest(false)}  onSuccess={updated => { setTx(updated); onMutated?.(); }} />
      </>}
    </>
  );
}
