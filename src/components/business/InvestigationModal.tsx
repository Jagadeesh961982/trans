import React, { useState, useEffect } from 'react';
import { XClose, CheckCircle } from '@untitledui/icons';
import { HighradiusButton } from '../ui/HighradiusButton';
import { HighradiusInput } from '../ui/HighradiusInput';
import { HighradiusTextarea } from '../ui/HighradiusTextarea';
import { HighradiusSelect } from '../ui/HighradiusSelect';
import { HighradiusDialog } from '../ui/HighradiusDialog';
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
    <HighradiusDialog isOpen={isOpen} onOpenChange={open => { if (!open) onClose(); }}>
      <div className="flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Submit Investigation</h2>
            <p className="text-sm text-gray-500 mt-0.5">{tx.taskId} · {String(tx.narrative ?? tx.description ?? '')}</p>
          </div>
          <HighradiusButton onPress={onClose} variant="ghost" className="p-2 border-0"><XClose className="w-5 h-5" /></HighradiusButton>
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
            <HighradiusTextarea
              label={`${isPartial ? 'Allocation Details / Matching Reference' : 'Allocation Details'} *`}
              value={form.allocationDetails}
              onChange={e => set('allocationDetails', e.target.value)}
              rows={3}
              placeholder={isPartial ? 'Matching criteria or variance explanation…' : 'Policy number, invoice ref, GL code, matching criteria…'}
            />

            <div className="flex gap-3">
              <HighradiusSelect
                label="Currency"
                value={form.allocationCurrency}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => set('allocationCurrency', e.target.value)}
                className="w-32"
              >
                {CURRENCIES.map(c => <option key={c}>{c}</option>)}
              </HighradiusSelect>
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Allocation Amount <span className="text-red-500">*</span>
                </label>
                <HighradiusInput
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.allocationAmount}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => set('allocationAmount', e.target.value)}
                  placeholder={String(totalAmt)}
                />
              </div>
            </div>

            {isBank && (<>
              <HighradiusInput
                label="Payer Name"
                value={form.payerName}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => set('payerName', e.target.value)}
                placeholder="Confirm or update payer name…"
              />
              <HighradiusTextarea
                label="Additional Information from Other Sources"
                value={form.otherInfo}
                onChange={e => set('otherInfo', e.target.value)}
                rows={2}
                placeholder="Any additional context from other sources…"
              />
            </>)}

            <HighradiusSelect
              label="Return to Source"
              value={form.returnToSource}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => set('returnToSource', e.target.value)}
            >
              <option>No</option>
              <option>Yes</option>
            </HighradiusSelect>
          </>)}

          {/* ── Cashbook & CC/SUP fields ── */}
          {(isCashbook || isCcSup) && (<>
            <HighradiusInput
              label="Policy / Claim / Invoice No. / Ledger Allocation Reference"
              value={form.ledgerRef}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => set('ledgerRef', e.target.value)}
              placeholder="e.g. POL-XXXX / CLM-XXXX / INV-XXXX"
            />

            <div className="flex gap-3">
              <HighradiusInput
                label="Bank Statement Date"
                type="date"
                value={form.bankStatementDate}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => set('bankStatementDate', e.target.value)}
                className="flex-1"
              />
              <HighradiusInput
                label="Bank Statement Reference"
                value={form.bankStatementRef}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => set('bankStatementRef', e.target.value)}
                placeholder="Bank statement reference…"
                className="flex-1"
              />
            </div>

            {isCashbook && (<>
              <HighradiusSelect
                label="Void / Cancel / Reverse?"
                value={form.voidCancelReverse}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => set('voidCancelReverse', e.target.value)}
              >
                <option>No</option>
                <option>Yes</option>
              </HighradiusSelect>
              {form.voidCancelReverse === 'Yes' && (
                <HighradiusTextarea
                  label="Reason *"
                  value={form.reason}
                  onChange={e => set('reason', e.target.value)}
                  rows={2}
                  placeholder="Reason for void / cancel / reverse…"
                />
              )}
            </>)}
          </>)}

          {/* ── Common notes ── */}
          <HighradiusTextarea
            label="Notes (optional)"
            value={form.notes}
            onChange={e => set('notes', e.target.value)}
            rows={2}
            placeholder="Any additional comments…"
          />
        </div>

        {error && <p className="px-6 pt-1 text-sm text-red-600">{error}</p>}

        <div className="px-6 py-4 border-t border-gray-100 flex gap-3">
          <HighradiusButton onPress={onClose} variant="secondary" className="flex-1">Cancel</HighradiusButton>
          <HighradiusButton onPress={handleSubmit} variant="primary" isDisabled={submitting} className="flex-1 bg-green-600 border-green-600 hover:bg-green-700">
            <CheckCircle className="w-4 h-4" />
            {submitting ? 'Submitting…' : 'Submit & Resolve'}
          </HighradiusButton>
        </div>
      </div>
    </HighradiusDialog>
  );
}
