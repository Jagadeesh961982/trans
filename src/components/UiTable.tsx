import React, { ReactNode } from 'react';
import { Button } from './ui/Button';
import { Select } from './ui/Select';
import { Avatar } from './ui/Avatar';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from './ui/Table';
import type { DslColumn, Transaction } from '../types';

export { Avatar as Avatar };

// ─── Table-local checkbox ─────────────────────────────────────────────────────
// Uses UntitledUI's visual CheckboxBase but avoids react-aria's AriaCheckbox,
// which requires slot="selection" when rendered inside a react-aria AriaTable.
// onPointerDown stopPropagation prevents react-aria's row press (onAction) from
// firing when the checkbox is clicked.
function TableCheckbox({ checked, onChange }: { checked: boolean | 'indeterminate'; onChange: () => void }) {
  const isIndeterminate = checked === 'indeterminate';
  const isChecked = checked === true;

  return (
    <div
      role="checkbox"
      aria-checked={isIndeterminate ? 'mixed' : isChecked}
      onClick={e => { e.stopPropagation(); onChange(); }}
      onPointerDown={e => e.stopPropagation()}
      className="cursor-pointer flex items-center justify-center"
    >
      <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
        isChecked || isIndeterminate ? 'bg-brand-600 border-brand-600' : 'bg-white border-gray-300 hover:border-brand-400'
      }`}>
        {isIndeterminate ? (
          <svg width="10" height="2" viewBox="0 0 10 2" fill="none">
            <rect x={0} y={0} width={10} height={2} rx={1} fill="white" />
          </svg>
        ) : isChecked ? (
          <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
            <path d="M1 4l3 3 5-6" stroke="white" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : null}
      </div>
    </div>
  );
}

// ─── Sort icons ───────────────────────────────────────────────────────────────

function SortArrows({ colKey, sortKey, sortDir }: { colKey: string; sortKey?: string; sortDir?: string }) {
  const active = sortKey === colKey;
  return (
    <span className="inline-flex flex-col gap-[1px] ml-1">
      <svg width="7" height="5" viewBox="0 0 7 5" fill={active && sortDir === 'asc' ? '#374151' : '#c0c4ce'}>
        <path d="M3.5 0L7 5H0z" />
      </svg>
      <svg width="7" height="5" viewBox="0 0 7 5" fill={active && sortDir === 'desc' ? '#374151' : '#c0c4ce'} style={{ transform: 'rotate(180deg)' }}>
        <path d="M3.5 0L7 5H0z" />
      </svg>
    </span>
  );
}

// ─── Empty state ──────────────────────────────────────────────────────────────

function EmptyRow({ colSpan }: { colSpan: number }) {
  return (
    <TableRow>
      <TableCell colSpan={colSpan} className="px-6 py-16 text-center">
        <div className="flex flex-col items-center gap-2">
          <svg className="w-10 h-10 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 9.776c.112-.017.227-.026.344-.026h15.812c.117 0 .232.009.344.026m-16.5 0a2.25 2.25 0 00-1.883 2.542l.857 6a2.25 2.25 0 002.227 1.932H19.05a2.25 2.25 0 002.227-1.932l.857-6a2.25 2.25 0 00-1.883-2.542m-16.5 0V6A2.25 2.25 0 016 3.75h3.879a1.5 1.5 0 011.06.44l2.122 2.12a1.5 1.5 0 001.06.44H18A2.25 2.25 0 0120.25 9v.776" />
          </svg>
          <p className="text-sm font-medium text-gray-700">No transactions found</p>
          <p className="text-xs text-gray-400">Try adjusting your search or filters</p>
        </div>
      </TableCell>
    </TableRow>
  );
}

// ─── Loading skeleton ─────────────────────────────────────────────────────────

function SkeletonRow({ colSpan }: { colSpan: number }) {
  return (
    <TableRow className="border-b border-[#eef0f3]">
      {Array.from({ length: colSpan }).map((_, i) => (
        <TableCell key={i} className="px-3 py-[10px]">
          <div className="h-4 bg-gray-100 rounded animate-pulse" style={{ width: i === 0 ? '36px' : `${60 + (i * 13) % 40}%` }} />
        </TableCell>
      ))}
    </TableRow>
  );
}

// ─── Props ────────────────────────────────────────────────────────────────────

export interface UiTableProps {
  transactions: Transaction[];
  columns: DslColumn[];
  onSelect: (tx: Transaction, index: number) => void;
  sortKey?: string;
  sortDir?: 'asc' | 'desc';
  onSort: (key: string) => void;
  page: number;
  pageSize: number;
  totalPages: number;
  totalResults: number;
  onPageChange: (p: number) => void;
  onPageSizeChange: (size: number) => void;
  loading?: boolean;
  selectedIds: Set<string>;
  onToggleRow: (id: string) => void;
  onToggleAll: () => void;
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function UiTable({
  transactions,
  columns,
  onSelect,
  sortKey,
  sortDir,
  onSort,
  page,
  pageSize,
  totalPages,
  totalResults,
  onPageChange,
  onPageSizeChange,
  loading,
  selectedIds,
  onToggleRow,
  onToggleAll,
}: UiTableProps) {

  const visibleCols = columns.filter(c => c.isHeader !== false);
  const colSpan = visibleCols.length + 2;

  const allChecked  = transactions.length > 0 && transactions.every(r => selectedIds.has(r.taskId));
  const someChecked = transactions.some(r => selectedIds.has(r.taskId));

  const startRow = totalResults > 0 ? (page - 1) * pageSize + 1 : 0;
  const endRow   = Math.min(page * pageSize, totalResults);

  return (
    <div className="flex flex-col flex-1 min-h-0" style={{ fontFamily: "'DM Sans', sans-serif" }}>

      {/* ── Scrollable table ── */}
      <div className="flex-1 overflow-auto">
        <Table className="w-full border-collapse text-[12.5px]" style={{ minWidth: 'max-content' }}>

          <TableHeader>
            <TableRow className="border-b border-[#e3e6ea]" style={{ background: '#f3f4f6' }}>

              <TableHead className="w-9 px-3 py-[10px] border-r border-[#eef0f3]">
                <TableCheckbox
                  checked={allChecked ? true : someChecked ? 'indeterminate' : false}
                  onChange={onToggleAll}
                />
              </TableHead>

              {visibleCols.map(col => (
                <TableHead
                  key={col.key}
                  title={col.description || undefined}
                  onClick={col.sortable ? () => onSort(col.dataKey ?? col.key) : undefined}
                  className={`px-3 py-[10px] text-left font-semibold text-[12px] text-[#6b7280] whitespace-nowrap border-r border-[#eef0f3] last:border-r-0 select-none ${col.sortable ? 'cursor-pointer hover:bg-gray-100 transition-colors' : ''} ${col.align === 'right' ? 'text-right' : ''}`}
                >
                  <div className={`flex items-center gap-[5px] ${col.align === 'right' ? 'justify-end' : ''}`}>
                    <span className="text-[#9ca3af] text-[10px]">☰</span>
                    {col.label}
                    {col.sortable && (
                      <SortArrows colKey={col.dataKey ?? col.key} sortKey={sortKey} sortDir={sortDir} />
                    )}
                  </div>
                </TableHead>
              ))}

              <TableHead className="w-9" />
            </TableRow>
          </TableHeader>

          <TableBody>
            {loading ? (
              Array.from({ length: 8 }).map((_, i) => <SkeletonRow key={i} colSpan={colSpan} />)
            ) : transactions.length === 0 ? (
              <EmptyRow colSpan={colSpan} />
            ) : (
              transactions.map((tx, rowIdx) => {
                const isSelected = selectedIds.has(tx.taskId);
                return (
                  <TableRow
                    key={tx.taskId}
                    className={`border-b border-[#eef0f3] cursor-pointer transition-colors ${isSelected ? 'bg-[#eff6ff]' : 'hover:bg-[#f9fafb]'}`}
                    onClick={() => onSelect(tx, rowIdx)}
                  >
                    <TableCell
                      className="w-9 px-3 py-[10px] border-r border-[#eef0f3]"
                    >
                      <TableCheckbox
                        checked={isSelected}
                        onChange={() => onToggleRow(tx.taskId)}
                      />
                    </TableCell>

                    {visibleCols.map(col => (
                      <TableCell
                        key={col.key}
                        className={`px-3 py-[10px] whitespace-nowrap ${col.align === 'right' ? 'text-right' : ''}`}
                      >
                        {col.render
                          ? col.render(tx)
                          : <span className="text-[#1a1d23]">{String(tx[col.dataKey ?? col.key] ?? '—')}</span>
                        }
                      </TableCell>
                    ))}

                    <TableCell className="w-9" />
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* ── Pagination ── */}
      <div className="flex items-center justify-end gap-3 px-5 py-3 border-t border-[#e3e6ea] text-[12.5px] text-[#6b7280] bg-white flex-shrink-0">

        <div className="flex items-center gap-1.5">
          <span>Page size</span>
          <Select
            value={pageSize}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => onPageSizeChange(Number(e.target.value))}
            className="pl-2 pr-6 py-[3px] border border-[#e3e6ea] rounded-[5px] text-[12px] text-[#1a1d23] bg-white cursor-pointer appearance-none w-auto"
            style={{
              backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M0 0l5 6 5-6z' fill='%236b7280'/%3E%3C/svg%3E\")",
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'right 6px center',
            }}
          >
            <option value="10">10</option>
            <option value="20">20</option>
            <option value="50">50</option>
            <option value="100">100</option>
          </Select>
        </div>

        <span>
          {totalResults > 0 ? `${startRow} to ${endRow} of ${totalResults}` : '0 results'}
        </span>

        <div className="flex items-center gap-[2px]">
          <PagBtn onClick={() => onPageChange(1)} disabled={page <= 1} title="First">
            <svg width="10" height="10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M11 19l-7-7 7-7M20 19l-7-7 7-7" />
            </svg>
          </PagBtn>
          <PagBtn onClick={() => onPageChange(page - 1)} disabled={page <= 1} title="Previous">
            <svg width="10" height="10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </PagBtn>
          <span className="px-2 text-[12.5px] text-[#6b7280]">Page {page} of {totalPages}</span>
          <PagBtn onClick={() => onPageChange(page + 1)} disabled={page >= totalPages} title="Next">
            <svg width="10" height="10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </PagBtn>
          <PagBtn onClick={() => onPageChange(totalPages)} disabled={page >= totalPages} title="Last">
            <svg width="10" height="10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 5l7 7-7 7M4 5l7 7-7 7" />
            </svg>
          </PagBtn>
        </div>
      </div>
    </div>
  );
}

// ─── Pagination button ────────────────────────────────────────────────────────

function PagBtn({ onClick, disabled, title, children }: { onClick: () => void; disabled: boolean; title?: string; children: ReactNode }) {
  return (
    <Button
      onClick={onClick}
      isDisabled={disabled}
      title={title}
      variant="ghost"
      className="w-[26px] h-[26px] flex items-center justify-center rounded-[4px] border border-[#e3e6ea] bg-white text-[#6b7280] hover:bg-[#f3f4f6] disabled:opacity-40 disabled:cursor-default cursor-pointer transition-colors p-0"
    >
      {children}
    </Button>
  );
}
