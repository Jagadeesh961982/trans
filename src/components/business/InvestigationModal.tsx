import { useState, useEffect } from 'react';
import { XClose, CheckCircle } from '@untitledui/icons';
import { UiButton, UiDialog } from '../ui/controls';
import { submitInvestigation, startInvestigation } from '../../services/mockApi';
import { useAuth } from '../../context/AuthContext';
import type { Transaction } from '../../types';

const CURRENCIES = ['GBP', 'EUR', 'USD', 'CHF', 'JPY'];

interface FormState {
  allocationDetails: string;
  allocationCurrency: string;
  allocationAmount: string;
  payerName: string;
  otherInfo: string;
  returnToSource: string;
  ledgerRef: string;
  bankStatementDate: string;
  bankStatementRef: string;
  voidCancelReverse: string;
  reason: string;
  notes: string;
}

interface Props {
  transaction: Transaction;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (updated: Transaction) => void;
}

export default function InvestigationModal({ transaction: tx, isOpen, onClose, onSuccess }: Props) {
  const { currentUser } = useAuth();
  const [form, setForm]             = useState<FormState>({} as FormState);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError]           = useState('');

  useEffect(() => {
    if (!isOpen) { setError(''); return; }
    setForm({
      allocationDetails:  String(tx?.allocationDetails ?? ''),
      allocationCurrency: String(tx?.currency ?? 'GBP'),
      allocationAmount:   tx?.allocationAmount ? String(tx.allocationAmount) : '',
      payerName:          String(tx?.payerName ?? ''),
      otherInfo:          String(tx?.otherInfo ?? ''),
      returnToSource:     String(tx?.returnToSource ?? 'No'),
      ledgerRef:          String(tx?.ledgerRef ?? ''),
      bankStatementDate:  String(tx?.bankStatementDate ?? ''),
      bankStatementRef:   String(tx?.bankStatementRef ?? ''),
      voidCancelReverse:  String(tx?.voidCancelReverse ?? 'No'),
      reason:             String(tx?.reason ?? ''),
      notes:              '',
    });
  }, [isOpen]);

  const set = (k: keyof FormState, v: string) => setForm(f => ({ ...f, [k]: v }));

  const isBank     = tx?.type === 'Bank';
  const isPartial  = tx?.type === 'Partial';
  const isCashbook = tx?.type === 'Cashbook';
  const isCcSup    = tx?.type === 'CC/SUP';
  const needsAllocation = isBank || isPartial;

  const buildPayload = () => {
    const base = { notes: form.notes };
    if (isBank)     return { ...base, allocationDetails: form.allocationDetails, allocationCurrency: form.allocationCurrency, allocationAmount: form.allocationAmount, payerName: form.payerName, otherInfo: form.otherInfo, returnToSource: form.returnToSource };
    if (isPartial)  return { ...base, allocationDetails: form.allocationDetails, allocationCurrency: form.allocationCurrency, allocationAmount: form.allocationAmount, returnToSource: form.returnToSource };
    if (isCashbook) return { ...base, ledgerRef: form.ledgerRef, bankStatementDate: form.bankStatementDate, bankStatementRef: form.bankStatementRef, voidCancelReverse: form.voidCancelReverse, reason: form.voidCancelReverse === 'Yes' ? form.reason : '' };
    if (isCcSup)    return { ...base, ledgerRef: form.ledgerRef, bankStatementDate: form.bankStatementDate, bankStatementRef: form.bankStatementRef };
    return base;
  };

  const handleSubmit = async () => {
    if (needsAllocation) {
      if (!form.allocationDetails.trim()) { setError('Allocation details are required.'); return; }
      if (!form.allocationAmount || isNaN(parseFloat(form.allocationAmount))) { setError('Please enter a valid allocation amount.'); return; }
    }
    if (isCashbook && form.voidCancelReverse === 'Yes' && !form.reason.trim()) {
      setError('Please provide a reason for void / cancel / reverse.'); return;
    }
    setSubmitting(true); setError('');
    try {
      if (tx.workflowStatus === 'ALLOCATED') await startInvestigation(tx.id, currentUser);
      const updated = await submitInvestigation(tx.id, buildPayload(), currentUser);
      onSuccess?.(updated);
      onClose();
    } catch (e: any) { setError(e.message); }
    finally { setSubmitting(false); }
  };

  const totalAmt = (tx?.totalAmount ?? tx?.amount ?? 0) as number;

  return (
    <UiDialog isOpen={isOpen} onOpenChange={open => { if (!open) onClose(); }}>
      <div className="flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Submit Investigation</h2>
            <p className="text-sm text-gray-500 mt-0.5">{tx.taskId} · {String(tx.narrative ?? tx.description ?? '')}</p>
          </div>
          <UiButton onPress={onClose} variant="ghost" className="p-2 border-0"><XClose className="w-5 h-5" /></UiButton>
        </div>

        {/* Summary banner */}
        <div className="mx-6 mt-4 p-3 rounded-lg bg-gray-50 border border-gray-200 grid grid-cols-3 gap-3">
          <div>
            <p className="text-xs text-gray-500">Amount</p>
            <p className="text-sm font-semibold text-gray-900">
              {new Intl.NumberFormat('en-US', { minimumFractionDigits: 2 }).format(totalAmt)} {tx.currency as string}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Type</p>
            <p className="text-sm font-medium text-gray-900">{tx.type as string}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Date</p>
            <p className="text-sm font-medium text-gray-900">{tx.date as string}</p>
          </div>
        </div>

        <div className="px-6 pt-4 pb-2 flex-1 overflow-y-auto space-y-4">

          {/* ── Bank & Partial fields ── */}
          {needsAllocation && (<>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                {isPartial ? 'Allocation Details / Matching Reference' : 'Allocation Details'}
                <span className="text-red-500 ml-0.5">*</span>
              </label>
              <textarea value={form.allocationDetails} onChange={e => set('allocationDetails', e.target.value)} rows={3}
                placeholder={isPartial ? 'Matching criteria or variance explanation…' : 'Policy number, invoice ref, GL code, matching criteria…'}
                className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div className="flex gap-3">
              <div className="w-32">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Currency</label>
                <select value={form.allocationCurrency} onChange={e => set('allocationCurrency', e.target.value)}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white">
                  {CURRENCIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Allocation Amount <span className="text-red-500">*</span>
                </label>
                <input type="number" min="0" step="0.01" value={form.allocationAmount}
                  onChange={e => set('allocationAmount', e.target.value)}
                  placeholder={String(totalAmt)}
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
            </div>

            {isBank && (<>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Payer Name</label>
                <input value={form.payerName} onChange={e => set('payerName', e.target.value)}
                  placeholder="Confirm or update payer name…"
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Additional Information from Other Sources</label>
                <textarea value={form.otherInfo} onChange={e => set('otherInfo', e.target.value)} rows={2}
                  placeholder="Any additional context from other sources…"
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
            </>)}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Return to Source</label>
              <select value={form.returnToSource} onChange={e => set('returnToSource', e.target.value)}
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white">
                <option>No</option>
                <option>Yes</option>
              </select>
            </div>
          </>)}

          {/* ── Cashbook & CC/SUP fields ── */}
          {(isCashbook || isCcSup) && (<>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Policy / Claim / Invoice No. / Ledger Allocation Reference</label>
              <input value={form.ledgerRef} onChange={e => set('ledgerRef', e.target.value)}
                placeholder="e.g. POL-XXXX / CLM-XXXX / INV-XXXX"
                className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div className="flex gap-3">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Bank Statement Date</label>
                <input type="date" value={form.bankStatementDate} onChange={e => set('bankStatementDate', e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Bank Statement Reference</label>
                <input value={form.bankStatementRef} onChange={e => set('bankStatementRef', e.target.value)}
                  placeholder="Bank statement reference…"
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
            </div>

            {isCashbook && (<>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Void / Cancel / Reverse?</label>
                <select value={form.voidCancelReverse} onChange={e => set('voidCancelReverse', e.target.value)}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white">
                  <option>No</option>
                  <option>Yes</option>
                </select>
              </div>
              {form.voidCancelReverse === 'Yes' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Reason <span className="text-red-500">*</span>
                  </label>
                  <textarea value={form.reason} onChange={e => set('reason', e.target.value)} rows={2}
                    placeholder="Reason for void / cancel / reverse…"
                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              )}
            </>)}
          </>)}

          {/* ── Common notes ── */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Notes <span className="font-normal text-gray-400">(optional)</span>
            </label>
            <textarea value={form.notes} onChange={e => set('notes', e.target.value)} rows={2}
              placeholder="Any additional comments…"
              className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
        </div>

        {error && <p className="px-6 pt-1 text-sm text-red-600">{error}</p>}

        <div className="px-6 py-4 border-t border-gray-100 flex gap-3">
          <UiButton onPress={onClose} variant="secondary" className="flex-1">Cancel</UiButton>
          <UiButton onPress={handleSubmit} variant="primary" isDisabled={submitting} className="flex-1 bg-green-600 border-green-600 hover:bg-green-700">
            <CheckCircle className="w-4 h-4" />
            {submitting ? 'Submitting…' : 'Submit & Resolve'}
          </UiButton>
        </div>
      </div>
    </UiDialog>
  );
}
