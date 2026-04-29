import { useState, useEffect } from 'react';
import {
  ArrowNarrowUp, ArrowNarrowDown,
  DotsHorizontal, Eye, ArrowRight,
  MessageTextCircle01, FilterLines,
  UserPlus01, Download01,
  Database01, CpuChip01, Edit01, Sliders01, Columns01,
} from '@untitledui/icons';
import { UiButton, UiCheckbox } from './ui/controls';
import CriteriaSearch from './CriteriaSearch';

const PAGE_SIZE = 8;

/* ─── Source-type metadata ───────────────────────────────── */
const SOURCE_CFG = {
  system:             { Icon: Database01, cls: 'text-gray-400',    tip: 'Auto-populated from system / LiveCube Explorer' },
  tagging:            { Icon: CpuChip01,  cls: 'text-blue-400',    tip: 'Filled by tagging engine based on bank account' },
  manual:             { Icon: Edit01,     cls: 'text-emerald-500', tip: 'Manually editable by users' },
  'manual-banking':   { Icon: Edit01,     cls: 'text-orange-400',  tip: 'Editable by Banking Users only' },
  'manual-supervisor':{ Icon: Edit01,     cls: 'text-purple-400',  tip: 'Editable by Supervisors only' },
  dropdown:           { Icon: Sliders01,  cls: 'text-indigo-400',  tip: 'Select from dropdown list' },
};

function SourceIcon({ source }) {
  const cfg = SOURCE_CFG[source];
  if (!cfg) return null;
  const { Icon, cls, tip } = cfg;
  return <Icon className={`w-3 h-3 ${cls} flex-shrink-0`} title={tip} />;
}

/* ─── Legend strip ───────────────────────────────────────── */
function SourceLegend() {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2 border-t border-gray-100">
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider w-full mb-0.5">Field source legend</p>
      {Object.entries(SOURCE_CFG).map(([key, { Icon, cls, tip }]) => (
        <span key={key} className="flex items-center gap-1.5 text-xs text-gray-500">
          <Icon className={`w-3.5 h-3.5 ${cls}`} /> {tip}
        </span>
      ))}
    </div>
  );
}

/* ─── Column toggle row ──────────────────────────────────── */
function ColToggleRow({ col, checked, onToggle }) {
  return (
    <label className="flex items-start gap-3 px-4 py-2 hover:bg-gray-50 cursor-pointer">
      <input
        type="checkbox"
        checked={checked}
        onChange={onToggle}
        className="mt-0.5 w-4 h-4 rounded border-gray-300 text-brand-600 cursor-pointer focus:ring-brand-500 flex-shrink-0"
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="text-sm text-gray-700 font-medium">{col.label}</span>
          {col.mandatory && (
            <span className="text-red-500 text-xs font-bold" title="Mandatory field">*</span>
          )}
          <SourceIcon source={col.source} />
        </div>
        {col.description && (
          <p className="text-xs text-gray-400 mt-0.5 leading-snug line-clamp-2">{col.description}</p>
        )}
      </div>
    </label>
  );
}

/* ─── Columns toggle popover ─────────────────────────────── */
function ColumnsToggle({ columns, visibleKeys, onToggleKey, onSetAll }) {
  const [open, setOpen] = useState(false);
  const headerCols = columns.filter(c => c.isHeader !== false);
  const extraCols   = columns.filter(c => c.isHeader === false);

  return (
    <div className="relative">
      <UiButton
        onPress={() => setOpen(o => !o)}
        className="flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-gray-600 bg-white shadow-xs"
      >
        <Columns01 className="w-4 h-4" />
        Columns
        <span className="text-xs bg-brand-50 text-brand-600 font-semibold px-1.5 py-0.5 rounded-full">
          {visibleKeys.size}/{columns.length}
        </span>
      </UiButton>

      {open && (
        <>
          <div className="fixed inset-0 z-20" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-30 mt-1 w-80 bg-white rounded-xl shadow-xl ring-1 ring-gray-200 overflow-hidden flex flex-col" style={{ maxHeight: '520px' }}>
            {/* Header */}
            <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between flex-shrink-0">
              <p className="text-sm font-semibold text-gray-900">Column visibility</p>
              <div className="flex items-center gap-2">
                <button
                  className="text-xs text-gray-500 hover:text-gray-700 font-medium cursor-pointer"
                  onClick={() => onSetAll(new Set(columns.filter(c => c.isHeader !== false).map(c => c.key)))}
                >
                  Reset
                </button>
                <button
                  className="text-xs text-brand-600 hover:text-brand-700 font-medium cursor-pointer"
                  onClick={() => onSetAll(new Set(columns.map(c => c.key)))}
                >
                  Show all
                </button>
              </div>
            </div>

            {/* Column list */}
            <div className="overflow-y-auto flex-1">
              {headerCols.length > 0 && (
                <>
                  <p className="px-4 pt-3 pb-1 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Default fields
                  </p>
                  {headerCols.map(col => (
                    <ColToggleRow
                      key={col.key}
                      col={col}
                      checked={visibleKeys.has(col.key)}
                      onToggle={() => onToggleKey(col.key)}
                    />
                  ))}
                </>
              )}
              {extraCols.length > 0 && (
                <>
                  <div className="my-1 mx-4 border-t border-gray-100" />
                  <p className="px-4 pt-2 pb-1 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Additional fields
                  </p>
                  {extraCols.map(col => (
                    <ColToggleRow
                      key={col.key}
                      col={col}
                      checked={visibleKeys.has(col.key)}
                      onToggle={() => onToggleKey(col.key)}
                    />
                  ))}
                </>
              )}
            </div>

            {/* Legend */}
            <div className="flex-shrink-0">
              <SourceLegend />
            </div>
          </div>
        </>
      )}
    </div>
  );
}

/* ─── Avatar ─────────────────────────────────────────────── */
export function Avatar({ name = '?' }) {
  const initials = name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
  const palette = [
    'bg-violet-100 text-violet-700', 'bg-blue-100 text-blue-700',
    'bg-cyan-100 text-cyan-700',     'bg-green-100 text-green-700',
    'bg-yellow-100 text-yellow-700', 'bg-pink-100 text-pink-700',
  ];
  const color = palette[name.charCodeAt(0) % palette.length];
  return (
    <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-xs font-semibold flex-shrink-0 ${color}`}>
      {initials}
    </span>
  );
}

/* ─── Checkbox ───────────────────────────────────────────── */
function Checkbox({ checked, indeterminate, onChange }) {
  return (
    <UiCheckbox
      isSelected={checked}
      isIndeterminate={indeterminate}
      onChange={onChange}
      className="[&_div]:h-4 [&_div]:w-4"
    />
  );
}

/* ─── Row action menu ─────────────────────────────────────── */
function ActionMenu({ onView }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <UiButton
        onClick={(e) => { e.stopPropagation(); setOpen(o => !o); }}
        className="p-1.5 rounded-md border-0 text-gray-400 hover:text-gray-600 hover:bg-gray-100"
        variant="ghost"
      >
        <DotsHorizontal className="w-4 h-4" />
      </UiButton>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-20 mt-1 w-48 bg-white rounded-lg shadow-lg ring-1 ring-gray-200 py-1 text-sm">
            {[
              { icon: Eye,                  label: 'View details', action: onView },
              { icon: UserPlus01,           label: 'Allocate',     action: () => {} },
              { icon: ArrowRight,           label: 'Reassign',     action: () => {} },
            ].map(({ icon: Icon, label, action }) => (
              <button
                key={label}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-gray-700 hover:bg-gray-50 cursor-pointer"
                onClick={e => { e.stopPropagation(); setOpen(false); action?.(); }}
              >
                <Icon className="w-4 h-4 text-gray-400" /> {label}
              </button>
            ))}
            <div className="my-1 border-t border-gray-100" />
            <button
              className="w-full flex items-center gap-2.5 px-3 py-2 text-gray-700 hover:bg-gray-50 cursor-pointer"
              onClick={e => { e.stopPropagation(); setOpen(false); }}
            >
              <MessageTextCircle01 className="w-4 h-4 text-gray-400" /> Add comment
            </button>
          </div>
        </>
      )}
    </div>
  );
}

/* ─── Sort icon ───────────────────────────────────────────── */
function SortIcon({ colKey, sortKey, sortDir }) {
  if (sortKey !== colKey)
    return <ArrowNarrowUp className="w-3.5 h-3.5 text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity" />;
  return sortDir === 'asc'
    ? <ArrowNarrowUp className="w-3.5 h-3.5 text-brand-500" />
    : <ArrowNarrowDown className="w-3.5 h-3.5 text-brand-500" />;
}

/* ─────────────────────────────────────────────────────────── */
/*  Main component                                             */
/* ─────────────────────────────────────────────────────────── */
export default function UiTable({
  transactions = [],
  columns = [],
  onSelect,
  sortKey,
  sortDir,
  onSort,
  title = 'Transactions',
  page: controlledPage,
  totalPages: controlledTotalPages,
  totalResults,
  onPageChange,
  loading,
  filters = [],
  onFiltersChange,
}) {
  const [selected, setSelected]     = useState(new Set());
  const [localPage, setLocalPage]   = useState(1);
  const [visibleKeys, setVisibleKeys] = useState(
    () => new Set(columns.filter(c => c.isHeader !== false).map(c => c.key))
  );

  // Sync visible columns whenever the column config changes (e.g. after DSL fetch)
  useEffect(() => {
    setVisibleKeys(new Set(columns.filter(c => c.isHeader !== false).map(c => c.key)));
  }, [columns]);

  const isControlledPaging = typeof controlledPage === 'number' && typeof controlledTotalPages === 'number' && typeof onPageChange === 'function';
  const page = isControlledPaging ? controlledPage : localPage;
  const visibleCols   = columns.filter(c => visibleKeys.has(c.key));
  const totalPages    = isControlledPaging ? Math.max(1, controlledTotalPages) : Math.max(1, Math.ceil(transactions.length / PAGE_SIZE));
  const pageRows      = isControlledPaging ? transactions : transactions.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const allChecked    = pageRows.length > 0 && pageRows.every(r => selected.has(r.taskId));
  const someChecked   = pageRows.some(r => selected.has(r.taskId));

  function toggleAll() {
    setSelected(prev => {
      const next = new Set(prev);
      if (allChecked) pageRows.forEach(r => next.delete(r.taskId));
      else            pageRows.forEach(r => next.add(r.taskId));
      return next;
    });
  }

  function toggleRow(id) {
    setSelected(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function toggleColumn(key) {
    setVisibleKeys(prev => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  }

  function handleSort(key) {
    if (!isControlledPaging) setLocalPage(1);
    else onPageChange(1);
    onSort(key);
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">

      {/* Toolbar */}
      <div className="px-6 py-4 flex items-center justify-between border-b border-gray-200">
        <div>
          <p className="text-base font-semibold text-gray-900">
            {title}
            <span className="ml-2 text-sm font-medium text-brand-700 bg-brand-50 px-2 py-0.5 rounded-full">
              {transactions.length}
            </span>
          </p>
          {selected.size > 0 && (
            <p className="text-xs text-gray-500 mt-0.5">{selected.size} row{selected.size > 1 ? 's' : ''} selected</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <UiButton className="flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-gray-600 bg-white shadow-xs">
            <Download01 className="w-4 h-4" /> Export
          </UiButton>
          <CriteriaSearch
            columns={columns}
            filters={filters}
            onFiltersChange={onFiltersChange ?? (() => {})}
          />
          <ColumnsToggle
            columns={columns}
            visibleKeys={visibleKeys}
            onToggleKey={toggleColumn}
            onSetAll={setVisibleKeys}
          />
          <UiButton className="flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-white bg-brand-600 border-brand-600 hover:bg-brand-700 shadow-xs" variant="primary">
            <UserPlus01 className="w-4 h-4" /> Allocate
          </UiButton>
        </div>
      </div>

      {/* Scrollable table */}
      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full text-sm" style={{ minWidth: 'max-content' }}>

          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              {/* Checkbox */}
              <th className="sticky left-0 z-10 bg-gray-50 px-4 py-3 w-10 border-r border-gray-200">
                <Checkbox checked={allChecked} indeterminate={!allChecked && someChecked} onChange={toggleAll} />
              </th>

              {visibleCols.map(col => (
                <th
                  key={col.key}
                  title={col.description}
                  className={`px-3 py-3 whitespace-nowrap text-xs font-medium text-gray-500 uppercase tracking-wide group
                    ${col.sortable ? 'cursor-pointer select-none hover:text-gray-700' : ''}
                    ${col.align === 'right' ? 'text-right' : 'text-left'}`}
                  onClick={col.sortable ? () => handleSort(col.dataKey ?? col.key) : undefined}
                >
                  <div className={`inline-flex items-center gap-1 ${col.align === 'right' ? 'flex-row-reverse' : ''}`}>
                    {col.label}
                    {col.mandatory && (
                      <span className="text-red-500 font-bold leading-none" title="Mandatory field">*</span>
                    )}
                    <SourceIcon source={col.source} />
                    {col.sortable && <SortIcon colKey={col.dataKey ?? col.key} sortKey={sortKey} sortDir={sortDir} />}
                  </div>
                </th>
              ))}

              {/* Actions column */}
              <th className="sticky right-0 z-10 bg-gray-50 px-3 py-3 w-12 border-l border-gray-200" />
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {pageRows.length === 0 ? (
              <tr>
                <td colSpan={visibleCols.length + 2} className="px-6 py-16 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                      <FilterLines className="w-5 h-5 text-gray-400" />
                    </div>
                    <p className="text-sm font-medium text-gray-900">No transactions found</p>
                    <p className="text-xs text-gray-500">Try adjusting your search or filters</p>
                  </div>
                </td>
              </tr>
            ) : (
              pageRows.map(tx => {
                const isSelected = selected.has(tx.taskId);
                return (
                  <tr
                    key={tx.taskId}
                    onClick={() => onSelect(tx)}
                    className={`group cursor-pointer transition-colors ${isSelected ? 'bg-brand-25' : 'hover:bg-gray-50'}`}
                  >
                    {/* Checkbox – sticky */}
                    <td
                      className="sticky left-0 z-10 bg-white px-4 py-3.5 border-r border-gray-100 group-hover:bg-gray-50"
                      onClick={e => e.stopPropagation()}
                    >
                      <Checkbox checked={isSelected} onChange={() => toggleRow(tx.taskId)} />
                    </td>

                    {/* Dynamic cells */}
                    {visibleCols.map(col => (
                      <td
                        key={col.key}
                        className={`px-3 py-3.5 whitespace-nowrap ${col.align === 'right' ? 'text-right' : ''}`}
                        onClick={col.stopPropagation ? e => e.stopPropagation() : undefined}
                      >
                        {col.render ? col.render(tx) : (
                          <span className="text-sm text-gray-600">{tx[col.dataKey ?? col.key] ?? '—'}</span>
                        )}
                      </td>
                    ))}

                    {/* Actions – sticky */}
                    <td
                      className="sticky right-0 z-10 bg-white px-3 py-3.5 border-l border-gray-100 group-hover:bg-gray-50"
                      onClick={e => e.stopPropagation()}
                    >
                      <ActionMenu onView={() => onSelect(tx)} />
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="px-6 py-3.5 border-t border-gray-200 flex items-center justify-between">
        <p className="text-sm text-gray-600">
          Page <span className="font-medium text-gray-900">{page}</span> of{' '}
          <span className="font-medium text-gray-900">{totalPages}</span>
          <span className="mx-2 text-gray-300">·</span>
          <span className="font-medium text-gray-900">{totalResults ?? transactions.length}</span> results
        </p>
        <div className="flex items-center gap-2">
          <UiButton
            isDisabled={page <= 1}
            onPress={() => (isControlledPaging ? onPageChange(Math.max(1, page - 1)) : setLocalPage(p => Math.max(1, p - 1)))}
            className="px-3.5 py-2 text-sm font-medium text-gray-600 bg-white disabled:opacity-40 disabled:cursor-not-allowed shadow-xs"
          >
            Previous
          </UiButton>
          <div className="flex items-center gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
              <UiButton
                key={p}
                onPress={() => (isControlledPaging ? onPageChange(p) : setLocalPage(p))}
                className={`w-9 h-9 text-sm font-medium rounded-lg cursor-pointer transition-colors ${
                  p === page ? 'bg-brand-50 text-brand-600 border border-brand-200' : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {p}
              </UiButton>
            ))}
          </div>
          <UiButton
            isDisabled={page >= totalPages}
            onPress={() => (isControlledPaging ? onPageChange(Math.min(totalPages, page + 1)) : setLocalPage(p => Math.min(totalPages, p + 1)))}
            className="px-3.5 py-2 text-sm font-medium text-gray-600 bg-white disabled:opacity-40 disabled:cursor-not-allowed shadow-xs"
          >
            Next
          </UiButton>
        </div>
      </div>
    </div>
  );
}
