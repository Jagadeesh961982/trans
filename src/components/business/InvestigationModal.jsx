import { useState } from 'react';
import { XClose, CheckCircle, FileSearch01 } from '@untitledui/icons';
import { UiButton, UiTextField, UiDialog } from '../ui/controls';
import { submitInvestigation, startInvestigation } from '../../services/mockApi';
import { useAuth } from '../../context/AuthContext';

const CURRENCIES = ['GBP', 'EUR', 'USD', 'CHF', 'JPY'];

export default function InvestigationModal({ transaction: tx, isOpen, onClose, onSuccess }) {
  const { currentUser } = useAuth();
  const [form, setForm] = useState({ allocationDetails: '', allocationCurrency: tx?.currency || 'GBP', allocationAmount: '', allocationReference: '', notes: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError]           = useState('');

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async () => {
    if (!form.allocationDetails.trim()) { setError('Allocation details are required.'); return; }
    if (!form.allocationAmount || isNaN(parseFloat(form.allocationAmount))) { setError('Please enter a valid allocation amount.'); return; }
    if (!form.allocationReference.trim()) { setError('Allocation reference is required.'); return; }
    setSubmitting(true); setError('');
    try {
      if (tx.workflowStatus === 'ALLOCATED') await startInvestigation(tx.id, currentUser);
      const updated = await submitInvestigation(tx.id, { ...form }, currentUser);
      onSuccess?.(updated);
      onClose();
    } catch (e) { setError(e.message); }
    finally { setSubmitting(false); }
  };

  if (!tx) return null;

  return (
    <UiDialog isOpen={isOpen} onOpenChange={open => { if (!open) onClose(); }}>
      <div className="flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Submit Investigation</h2>
            <p className="text-sm text-gray-500 mt-0.5">{tx.taskId} · {tx.narrative || tx.description}</p>
          </div>
          <UiButton onPress={onClose} variant="ghost" className="p-2 border-0"><XClose className="w-5 h-5" /></UiButton>
        </div>

        {/* Transaction summary */}
        <div className="mx-6 mt-4 p-3 rounded-lg bg-gray-50 border border-gray-200 grid grid-cols-3 gap-3">
          <div><p className="text-xs text-gray-500">Amount</p><p className="text-sm font-semibold text-gray-900">{new Intl.NumberFormat('en-US', { minimumFractionDigits: 2 }).format(tx.totalAmount)} {tx.currency}</p></div>
          <div><p className="text-xs text-gray-500">Payer</p><p className="text-sm font-medium text-gray-900 truncate">{tx.payerName || '—'}</p></div>
          <div><p className="text-xs text-gray-500">Date</p><p className="text-sm font-medium text-gray-900">{tx.date}</p></div>
        </div>

        <div className="px-6 pt-4 pb-2 flex-1 overflow-y-auto space-y-4">
          {/* Allocation details */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Allocation Details <span className="text-red-500">*</span></label>
            <textarea value={form.allocationDetails} onChange={e => set('allocationDetails', e.target.value)} rows={3}
              placeholder="Describe the allocation – policy number, invoice ref, GL code, matching criteria…"
              className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-brand-500" />
          </div>

          {/* Currency + Amount */}
          <div className="flex gap-3">
            <div className="w-32">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Currency</label>
              <select value={form.allocationCurrency} onChange={e => set('allocationCurrency', e.target.value)}
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white">
                {CURRENCIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Allocation Amount <span className="text-red-500">*</span></label>
              <input type="number" min="0" step="0.01" value={form.allocationAmount} onChange={e => set('allocationAmount', e.target.value)}
                placeholder={String(tx.totalAmount)}
                className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
            </div>
          </div>

          {/* Reference */}
          <UiTextField label="Allocation Reference *" value={form.allocationReference} onChange={v => set('allocationReference', v)}
            placeholder="e.g. RECON-2026-XXXX / INV-XXXX / POL-XXXX" />

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Additional Notes <span className="font-normal text-gray-400">(optional)</span></label>
            <textarea value={form.notes} onChange={e => set('notes', e.target.value)} rows={2}
              placeholder="Any additional comments or context…"
              className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-brand-500" />
          </div>
        </div>

        {error && <p className="px-6 pt-1 text-sm text-red-600">{error}</p>}

        <div className="px-6 py-4 border-t border-gray-100 flex gap-3">
          <UiButton onPress={onClose} variant="secondary" className="flex-1">Cancel</UiButton>
          <UiButton onPress={handleSubmit} variant="primary" disabled={submitting} className="flex-1 bg-green-600 border-green-600 hover:bg-green-700">
            <CheckCircle className="w-4 h-4" />
            {submitting ? 'Submitting…' : 'Submit & Resolve'}
          </UiButton>
        </div>
      </div>
    </UiDialog>
  );
}
