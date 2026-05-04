import React, { useState } from 'react';
import { 
  ArrowUp, 
  ArrowDown, 
  RefreshCw01, 
  DotsVertical, 
  Plus, 
  Menu01, 
  Clock 
} from '@untitledui/icons';

import { 
  HighradiusTable as Table, 
  HighradiusTableHeader as TableHeader, 
  HighradiusTableBody as TableBody, 
  HighradiusTableRow as TableRow, 
  HighradiusTableHead as TableHead, 
  HighradiusTableCell as TableCell 
} from './ui/HighradiusTable';
import { HighradiusCheckbox as Checkbox } from './ui/HighradiusCheckbox'; 
import { HighradiusButton as Button } from './ui/HighradiusButton'; 
import { HighradiusBadge as Badge } from './ui/HighradiusBadge';
import { HighradiusSelect as Select } from './ui/HighradiusSelect';
import { HighradiusSearchInput as SearchInput } from './ui/HighradiusSearchInput';

export interface Transaction {
  taskId: string;
  type: string;
  businessUnit: string;
  bankAccount: string;
  date: string;
  amount?: number;
  totalAmount?: number;
  drCr: string;
  currency: string;
  statusFromSystem: string;
  assignedTo: string;
  ageingDays?: number;
}

export interface TransactionTableProps {
  transactions: Transaction[];
  onSelect: (tx: Transaction) => void;
  sortKey?: string;
  sortDir?: 'asc' | 'desc';
  onSort: (columnId: string) => void;
}

function formatAmount(tx: Transaction) {
  const amt = tx.totalAmount ?? tx.amount ?? 0;
  return new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amt);
}

const COLUMNS = [
  { id: 'taskId',           label: 'Transaction ID', allowsSorting: true },
  { id: 'ageing',           label: 'Ageing',         allowsSorting: true },
  { id: 'statusFromSystem', label: 'Status',         allowsSorting: true },
  { id: 'businessUnit',     label: 'Business Unit',  allowsSorting: true },
  { id: 'bankAccount',      label: 'Bank account',   allowsSorting: true },
  { id: 'date',             label: 'Date',           allowsSorting: true },
  { id: 'currency',         label: 'Currency',       allowsSorting: true },
  { id: 'amount',           label: 'Amount',         allowsSorting: true },
  { id: 'type',             label: 'Type',           allowsSorting: true },
  { id: 'assignedTo',       label: 'Assigned to',    allowsSorting: true },
];

export default function TransactionTable({ 
  transactions, 
  onSelect, 
  sortKey, 
  sortDir, 
  onSort 
}: TransactionTableProps) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const toggleSelectAll = () => {
    if (selectedIds.size === transactions.length && transactions.length > 0) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(transactions.map(tx => tx.taskId)));
    }
  };

  const toggleSelectRow = (taskId: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(taskId)) {
      newSelected.delete(taskId);
    } else {
      newSelected.add(taskId);
    }
    setSelectedIds(newSelected);
  };

  const hasSelection = selectedIds.size > 0;

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden flex flex-col w-full font-sans">
      
      {/* Filter / Toolbar Row */}
      <div className="px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-200 bg-white min-h-[64px]">
        {hasSelection ? (
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-4 text-sm">
              <span className="text-gray-900">
                <span className="font-bold">{selectedIds.size} Transaction{selectedIds.size > 1 ? 's' : ''}</span> selected out of {transactions.length}
              </span>
              <div className="h-4 w-px bg-gray-300"></div>
              <button onClick={toggleSelectAll} className="font-medium text-brand-600 hover:text-brand-700 cursor-pointer">
                Select all
              </button>
              <button onClick={() => setSelectedIds(new Set())} className="font-medium text-brand-600 hover:text-brand-700 cursor-pointer">
                Clear selection
              </button>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="secondary" size="sm">Assign banking user</Button>
              <Button variant="secondary" size="sm">Assign business user</Button>
              <Button variant="secondary" size="sm">Mark as complete</Button>
              <Button variant="secondary" size="sm">More ▼</Button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-3">
              <div className="w-[280px]">
                <SearchInput placeholder="Search..." />
              </div>
              <div className="w-[160px]">
                <Select placeholder="Status ▼" options={[]} />
              </div>
              <div className="w-[160px]">
                <Select placeholder="Ageing ▼" options={[]} />
              </div>
              <div className="w-[160px]">
                <Select placeholder="Business Unit ▼" options={[]} />
              </div>
              <Button variant="ghost" size="sm" className="px-2 text-gray-500">
                <Plus className="w-5 h-5" />
              </Button>
            </div>
            <div className="flex items-center gap-2 text-gray-500">
              <button className="p-2 hover:bg-gray-50 rounded-lg cursor-pointer"><ArrowUp className="w-5 h-5" /></button>
              <button className="p-2 hover:bg-gray-50 rounded-lg cursor-pointer"><RefreshCw01 className="w-5 h-5" /></button>
              <button className="p-2 hover:bg-gray-50 rounded-lg cursor-pointer"><DotsVertical className="w-5 h-5" /></button>
            </div>
          </div>
        )}
      </div>

      {/* Table Area */}
      <div className="overflow-x-auto">
        <Table className="min-w-[1200px] w-full border-collapse">
          <TableHeader>
            <TableRow className="bg-[#F9FAFB] border-b border-gray-200 h-11">
              <TableHead className="w-12 px-6 py-3 text-center">
                <Checkbox 
                  checked={selectedIds.size === transactions.length && transactions.length > 0}
                  onCheckedChange={toggleSelectAll}
                  aria-label="Select all transactions"
                />
              </TableHead>

              {COLUMNS.map(col => (
                <TableHead 
                  key={col.id}
                  className={`py-3 px-4 text-left text-xs font-medium text-gray-500 whitespace-nowrap ${
                    col.allowsSorting ? 'cursor-pointer hover:bg-gray-100 transition-colors' : ''
                  }`}
                  onClick={col.allowsSorting ? () => onSort(col.id) : undefined}
                >
                  <div className="flex items-center gap-1.5">
                    <Menu01 className="w-3.5 h-3.5 text-gray-400" />
                    {col.label}
                    {col.allowsSorting && (
                      <span className="text-gray-400 ml-1">
                        {sortKey === col.id ? (
                          sortDir === 'asc' ? <ArrowUp className="w-3.5 h-3.5" /> : <ArrowDown className="w-3.5 h-3.5" />
                        ) : (
                          <ArrowUp className="w-3.5 h-3.5 opacity-0 group-hover:opacity-50" />
                        )}
                      </span>
                    )}
                  </div>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>

          <TableBody>
            {transactions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={COLUMNS.length + 1} className="h-32 text-center text-sm text-gray-500">
                  No transactions found.
                </TableCell>
              </TableRow>
            ) : (
              transactions.map((tx) => {
                const isSelected = selectedIds.has(tx.taskId);
                return (
                  <TableRow 
                    key={tx.taskId} 
                    className={`group cursor-pointer border-b border-[#E4E7EC] hover:bg-gray-50 transition-colors h-12 ${
                      isSelected ? 'bg-[#EFF8FF]' : 'bg-white'
                    }`}
                    onClick={() => onSelect(tx)}
                  >
                    <TableCell className="px-6 py-2">
                      <Checkbox 
                        checked={isSelected}
                        onCheckedChange={() => toggleSelectRow(tx.taskId)}
                        onClick={(e: React.MouseEvent) => e.stopPropagation()} 
                      />
                    </TableCell>

                    <TableCell className="px-4 py-2 whitespace-nowrap">
                      <span className="text-[14px] font-normal text-[#1570EF] hover:underline cursor-pointer">
                        {tx.taskId}
                      </span>
                    </TableCell>

                    <TableCell className="px-4 py-2 whitespace-nowrap">
                      <div className="flex items-center gap-1.5 text-[14px] font-normal text-[#F79009]">
                        <Clock className="w-4 h-4" />
                        {tx.ageingDays ?? 0} days
                      </div>
                    </TableCell>

                    <TableCell className="px-4 py-2 whitespace-nowrap">
                      <Badge status={tx.statusFromSystem} label={tx.statusFromSystem} variant="status" />
                    </TableCell>

                    <TableCell className="px-4 py-2 whitespace-nowrap">
                      <span className="text-[14px] font-normal text-[#101828]">{tx.businessUnit}</span>
                    </TableCell>

                    <TableCell className="px-4 py-2 whitespace-nowrap">
                      <span className="text-[14px] font-normal text-[#101828]">{tx.bankAccount}</span>
                    </TableCell>

                    <TableCell className="px-4 py-2 whitespace-nowrap">
                      <span className="text-[14px] font-normal text-[#101828]">{tx.date}</span>
                    </TableCell>

                    <TableCell className="px-4 py-2 whitespace-nowrap">
                      <span className="text-[14px] font-normal text-[#101828]">{tx.currency}</span>
                    </TableCell>

                    <TableCell className="px-4 py-2 whitespace-nowrap text-right">
                      <span className="text-[14px] font-normal text-[#101828]">
                        {formatAmount(tx)}
                      </span>
                    </TableCell>

                    <TableCell className="px-4 py-2 whitespace-nowrap">
                      <span className="text-[14px] font-normal text-[#101828]">
                        {tx.drCr === 'CR' ? 'Credit' : 'Debit'}
                      </span>
                    </TableCell>

                    <TableCell className="px-4 py-2 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-xs font-medium text-gray-600 flex-shrink-0">
                          {(tx.assignedTo || '?').charAt(0).toUpperCase()}
                        </div>
                        <span className="text-[14px] font-normal text-[#101828] truncate max-w-[150px]">{tx.assignedTo}</span>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination Footer */}
      <div className="px-5 py-4 border-t border-gray-200 flex items-center justify-between bg-white text-sm text-gray-600">
        <div className="flex items-center gap-3">
          <span>Page size:</span>
          <div className="w-[80px]">
            <Select placeholder="20 ▼" options={[]} />
          </div>
        </div>
        <div className="flex items-center gap-8">
          <span>1 to {transactions.length} of {transactions.length}</span>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" disabled>⟨⟨</Button>
            <Button variant="secondary" size="sm" disabled>⟨</Button>
            <span className="px-2 font-medium text-gray-900">Page 1 of 1</span>
            <Button variant="secondary" size="sm" disabled>⟩</Button>
            <Button variant="secondary" size="sm" disabled>⟩⟩</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
