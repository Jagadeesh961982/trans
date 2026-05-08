import React, { useState } from 'react';
import { XClose } from '@untitledui/icons';
import { HighradiusButton } from './ui/HighradiusButton';
import { HighradiusInput } from './ui/HighradiusInput';
import { HighradiusSelect } from './ui/HighradiusSelect';
import type { DslColumn, FilterCriterion } from '../types';

export interface SavedSearch {
  id: string;
  name: string;
  criterion: FilterCriterion;
}

interface Props {
  columns: DslColumn[];
  savedSearch: SavedSearch | null;
  onSave: (search: SavedSearch) => void;
  onClear: () => void;
  triggerLabel?: string;
}

const NUMERIC_FIELD_TYPES = new Set(['amount', 'unallocated', 'variance', 'plain-amount', 'alloc-amount']);
const DATE_FIELD_TYPES    = new Set(['date']);

const ALL_OPERATORS = [
  { id: 'EQ',     label: '= Equals'           },
  { id: 'NEQ',    label: '≠ Not Equals'        },
  { id: 'GT',     label: '> Greater than'      },
  { id: 'LT',     label: '< Less than'         },
  { id: 'GTE',    label: '>= Greater or equal' },
  { id: 'LTE',    label: '<= Less or equal'    },
  { id: 'CONTAINS', label: 'Contains'          },
];

function getInputType(col: DslColumn | undefined): 'text' | 'number' | 'date' {
  if (!col) return 'text';
  if (DATE_FIELD_TYPES.has(col.fieldType as string)) return 'date';
  if (NUMERIC_FIELD_TYPES.has(col.fieldType as string)) return 'number';
  return 'text';
}

export default function CriteriaSearch({ columns = [], savedSearch, onSave, onClear, triggerLabel }: Props) {
  const [open, setOpen]         = useState(false);
  const [name, setName]         = useState('');
  const [fieldId, setFieldId]   = useState('');
  const [operator, setOperator] = useState('EQ');
  const [value, setValue]       = useState('');
  const [error, setError]       = useState('');

  const selectedCol = columns.find(c => c.fieldId === fieldId);
  const inputType   = getInputType(selectedCol);
  const isNumeric   = inputType === 'number';

  function openForm() {
    if (savedSearch) {
      setName(savedSearch.name);
      setFieldId(savedSearch.criterion.fieldId);
      setOperator(savedSearch.criterion.operator);
      setValueFromCriterion(savedSearch.criterion);
    } else {
      setName(''); setFieldId(''); setOperator('EQ'); setValue('');
    }
    setError('');
    setOpen(true);
  }

  function setValueFromCriterion(c: FilterCriterion) {
    setValue(c.displayValue ?? String(c.value ?? ''));
  }

  function handleApply() {
    setError('');
    if (!name.trim()) { setError('Enter a name for this search.'); return; }
    if (!fieldId) { setError('Select a field.'); return; }
    if (!value.trim()) { setError('Enter a value.'); return; }

    let parsedValue: string | number = value.trim();
    if (isNumeric) {
      parsedValue = parseFloat(value);
      if (isNaN(parsedValue)) { setError('Enter a valid number.'); return; }
    }

    const selectedOp = ALL_OPERATORS.find(op => op.id === operator) ?? ALL_OPERATORS[0];

    onSave({
      id: savedSearch?.id ?? String(Date.now()),
      name: name.trim(),
      criterion: {
        fieldId,
        fieldLabel:    selectedCol?.label ?? fieldId,
        operator,
        operatorLabel: selectedOp.label,
        value:         parsedValue,
        displayValue:  value.trim(),
      },
    });
    setOpen(false);
  }

  function handleClear() {
    onClear();
    setOpen(false);
  }

  return (
    <div className="relative">
      <button
        onClick={openForm}
        className="flex items-center justify-center w-8 h-8 rounded-[6px] border border-[#e3e6ea] bg-white text-[#6b7280] hover:bg-[#f3f4f6] transition-colors cursor-pointer text-lg font-medium"
        title="Add search criterion"
      >
        {triggerLabel ?? '+'}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-20" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-30 mt-1 w-80 bg-white rounded-xl shadow-xl ring-1 ring-gray-200 overflow-hidden">

            {/* Header */}
            <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
              <p className="text-sm font-semibold text-gray-900">
                {savedSearch ? 'Edit search' : 'Create search'}
              </p>
              <button onClick={() => setOpen(false)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                <XClose className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-3">

              {/* Name */}
              <div className="space-y-1">
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Search name</label>
                <HighradiusInput
                  type="text"
                  value={name}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
                  placeholder="e.g. High variance items"
                />
              </div>

              {/* Field */}
              <div className="space-y-1">
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Field</label>
                <HighradiusSelect
                  value={fieldId}
                  onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                    setFieldId(e.target.value);
                    setValue('');
                  }}
                >
                  <option value="">Select a field…</option>
                  {columns.map(col => (
                    <option key={col.fieldId} value={col.fieldId}>{col.label}</option>
                  ))}
                </HighradiusSelect>
              </div>

              {/* Operator */}
              <div className="space-y-1">
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Operator</label>
                <HighradiusSelect
                  value={operator}
                  onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setOperator(e.target.value)}
                >
                  {ALL_OPERATORS.map(op => (
                    <option key={op.id} value={op.id}>{op.label}</option>
                  ))}
                </HighradiusSelect>
              </div>

              {/* Value — type-aware */}
              <div className="space-y-1">
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Value</label>
                {inputType === 'date' ? (
                  <input
                    type="date"
                    value={value}
                    onChange={e => setValue(e.target.value)}
                    className="w-full h-9 px-3 border border-[#d1d5db] rounded-lg text-[12.5px] text-[#1a1d23] focus:outline-none focus:ring-1 focus:ring-brand-400 bg-white cursor-pointer"
                  />
                ) : (
                  <HighradiusInput
                    type={inputType}
                    value={value}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setValue(e.target.value)}
                    onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => { if (e.key === 'Enter') { e.preventDefault(); handleApply(); } }}
                    placeholder={isNumeric ? 'Enter number…' : 'Enter value…'}
                  />
                )}
              </div>

              {error && <p className="text-xs text-red-500">{error}</p>}
            </div>

            {/* Footer */}
            <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between gap-2">
              {savedSearch ? (
                <HighradiusButton onPress={handleClear} variant="ghost"
                  className="px-3 py-1.5 text-sm text-red-500 hover:text-red-700 font-medium border-0">
                  Remove
                </HighradiusButton>
              ) : (
                <div />
              )}
              <div className="flex items-center gap-2">
                <HighradiusButton onPress={() => setOpen(false)} variant="ghost"
                  className="px-3 py-1.5 text-sm text-gray-500 hover:text-gray-700 font-medium border-0">
                  Cancel
                </HighradiusButton>
                <HighradiusButton onPress={handleApply} variant="primary" className="px-4 py-1.5 text-sm">
                  Apply
                </HighradiusButton>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
