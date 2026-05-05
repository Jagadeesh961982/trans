import { useState } from 'react';
import { XClose, Plus } from '@untitledui/icons';
import { UiButton } from './ui/controls';
import type { DslColumn, FilterCriterion } from '../types';

interface Props {
  columns: DslColumn[];
  filters: FilterCriterion[];
  onFiltersChange: (f: FilterCriterion[]) => void;
  triggerLabel?: string;
}

const NUMERIC_FIELD_TYPES = new Set(['amount', 'unallocated', 'variance', 'plain-amount', 'alloc-amount']);

const ALL_OPERATORS = [
  { id: 'EQ',     label: '= (Equals)',           multiValue: false },
  { id: 'NEQ',    label: '≠ (Not Equals)',        multiValue: false },
  { id: 'GT',     label: '> (Greater than)',      multiValue: false },
  { id: 'LT',     label: '< (Less than)',         multiValue: false },
  { id: 'GTE',    label: '>= (Greater or equal)', multiValue: false },
  { id: 'LTE',    label: '<= (Less or equal)',    multiValue: false },
  { id: 'IN',     label: 'IN (any of)',            multiValue: true  },
  { id: 'NOT_IN', label: 'NOT IN (none of)',       multiValue: true  },
];

const SELECT_CLS =
  'w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 ' +
  'focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 cursor-pointer';

export default function CriteriaSearch({ columns = [], filters = [], onFiltersChange, triggerLabel }: Props) {
  const [open, setOpen]       = useState(false);
  const [fieldId, setFieldId] = useState('');
  const [operator, setOperator] = useState('EQ');
  const [value, setValue]     = useState('');
  const [error, setError]     = useState('');

  const selectedCol = columns.find(c => c.fieldId === fieldId);
  const isNumeric   = !!selectedCol && NUMERIC_FIELD_TYPES.has(selectedCol.fieldType as string);
  const selectedOp  = ALL_OPERATORS.find(op => op.id === operator) ?? ALL_OPERATORS[0];

  function addCriterion(): boolean {
    setError('');
    if (!fieldId) { setError('Select a field first.'); return false; }
    if (!value.trim()) { setError('Enter a value.'); return false; }

    let parsedValue: string | number | (string | number)[];
    if (selectedOp.multiValue) {
      const parts = value.split(',').map(v => v.trim()).filter(Boolean);
      if (!parts.length) { setError('Enter at least one value.'); return false; }
      parsedValue = isNumeric ? parts.map(Number) : parts;
    } else if (isNumeric) {
      parsedValue = parseFloat(value);
      if (isNaN(parsedValue as number)) { setError('Enter a valid number.'); return false; }
    } else {
      parsedValue = value.trim();
    }

    onFiltersChange([
      ...filters,
      {
        fieldId,
        fieldLabel:    selectedCol?.label ?? fieldId,
        operator,
        operatorLabel: selectedOp.label,
        value:         parsedValue,
        displayValue:  value.trim(),
      },
    ]);
    setValue('');
    setError('');
    return true;
  }

  function handleApply() {
    if (fieldId && value.trim()) {
      const ok = addCriterion();
      if (!ok) return;
    }
    setOpen(false);
  }

  function removeFilter(i: number) { onFiltersChange(filters.filter((_, idx) => idx !== i)); }
  function clearAll() { onFiltersChange([]); }

  return (
    <div className="relative">
      <UiButton
        onPress={() => setOpen(o => !o)}
        className="flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-gray-600 bg-white shadow-xs"
      >
        {triggerLabel ?? 'Search'}
        {filters.length > 0 && (
          <span className="text-xs bg-brand-50 text-brand-600 font-semibold px-1.5 py-0.5 rounded-full">
            {filters.length}
          </span>
        )}
      </UiButton>

      {open && (
        <>
          <div className="fixed inset-0 z-20" onClick={handleApply} />
          <div className="absolute right-0 z-30 mt-1 w-96 bg-white rounded-xl shadow-xl ring-1 ring-gray-200 overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
              <p className="text-sm font-semibold text-gray-900">Search Criteria</p>
              {filters.length > 0 && (
                <button onClick={clearAll} className="text-xs text-gray-500 hover:text-red-500 font-medium cursor-pointer transition-colors">
                  Clear all
                </button>
              )}
            </div>

            <div className="p-4 space-y-3">
              {filters.length > 0 && (
                <div className="flex flex-wrap gap-2 pb-1">
                  {filters.map((f, i) => (
                    <span key={i} className="inline-flex items-center gap-1 pl-2.5 pr-1 py-1 bg-brand-50 text-brand-700 text-xs rounded-full border border-brand-200 font-medium">
                      <span className="max-w-[200px] truncate">{f.fieldLabel} {f.operatorLabel} {f.displayValue}</span>
                      <button onClick={() => removeFilter(i)} className="ml-0.5 w-4 h-4 rounded-full hover:bg-brand-200 flex items-center justify-center transition-colors cursor-pointer flex-shrink-0">
                        <XClose className="w-2.5 h-2.5" />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Field</label>
                <select value={fieldId} onChange={e => setFieldId(e.target.value)} className={SELECT_CLS}>
                  <option value="">Select a field…</option>
                  {columns.map(col => <option key={col.fieldId} value={col.fieldId}>{col.label}</option>)}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Operator</label>
                <select value={operator} onChange={e => setOperator(e.target.value)} className={SELECT_CLS}>
                  {ALL_OPERATORS.map(op => <option key={op.id} value={op.id}>{op.label}</option>)}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                  Value{' '}
                  {selectedOp.multiValue && <span className="text-gray-400 normal-case font-normal">(comma-separated)</span>}
                </label>
                <input
                  type={isNumeric && !selectedOp.multiValue ? 'number' : 'text'}
                  value={value}
                  onChange={e => setValue(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addCriterion(); } }}
                  placeholder={selectedOp.multiValue ? 'e.g. 100, 200, 300' : 'Enter value…'}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                />
              </div>

              {error && <p className="text-xs text-red-500">{error}</p>}

              <button
                onClick={addCriterion}
                className="w-full flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-medium text-brand-600 bg-brand-50 rounded-lg hover:bg-brand-100 border border-brand-200 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Add Another Criterion
              </button>
            </div>

            <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-end gap-2">
              <button onClick={() => { clearAll(); setOpen(false); }} className="px-3 py-1.5 text-sm text-gray-500 hover:text-gray-700 font-medium cursor-pointer">
                Reset
              </button>
              <button onClick={handleApply} className="px-4 py-1.5 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700 transition-colors cursor-pointer">
                Apply
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
