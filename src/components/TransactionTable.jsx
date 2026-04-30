// import { Eye, FilterLines, UserPlus01 } from '@untitledui/icons';
// import Badge from './Badge';
// import { Table, TableCard } from './ui/Table';

// function formatAmount(tx) {
//   const amt = tx.totalAmount ?? tx.amount ?? 0;
//   return new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amt);
// }

// const COLUMNS = [
//   { id: 'taskId',           label: 'Task ID',       isRowHeader: true },
//   { id: 'type',             label: 'Type' },
//   { id: 'businessUnit',     label: 'Business Unit' },
//   { id: 'bankAccount',      label: 'Account' },
//   { id: 'date',             label: 'Date',          allowsSorting: true },
//   { id: 'amount',           label: 'Amount',        allowsSorting: true },
//   { id: 'drCr',             label: 'DR/CR' },
//   { id: 'currency',         label: 'Currency' },
//   { id: 'statusFromSystem', label: 'Status' },
//   { id: 'assignedTo',       label: 'Assigned To' },
//   { id: 'actions',          label: '' },
// ];

// export default function TransactionTable({ transactions, onSelect, sortKey, sortDir, onSort }) {
//   return (
//     <TableCard.Root>
//       {/* Toolbar */}
//       <TableCard.Header
//         title={
//           <><span className="font-semibold text-gray-900">{transactions.length}</span> transactions</>
//         }
//         contentTrailing={
//           <div className="flex items-center gap-2">
//             <button className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer">
//               <FilterLines className="w-4 h-4" />
//               Filters
//             </button>
//             <button className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700 cursor-pointer">
//               <UserPlus01 className="w-4 h-4" />
//               Allocate
//             </button>
//           </div>
//         }
//       />

//       {/* Table */}
//       <Table
//         selectionMode="multiple"
//         selectionBehavior="toggle"
//         sortDescriptor={
//           sortKey
//             ? { column: sortKey, direction: sortDir === 'asc' ? 'ascending' : 'descending' }
//             : undefined
//         }
//         onSortChange={({ column }) => onSort(column)}
//         onAction={(key) => {
//           const tx = transactions.find(t => String(t.taskId) === String(key));
//           if (tx) onSelect(tx);
//         }}
//         aria-label="Transactions"
//       >
//         <Table.Header>
//           {COLUMNS.map(col => (
//             <Table.Head
//               key={col.id}
//               id={col.id}
//               isRowHeader={col.isRowHeader}
//               allowsSorting={col.allowsSorting}
//               label={col.label}
//             />
//           ))}
//         </Table.Header>

//         <Table.Body
//           renderEmptyState={() => (
//             <div className="px-4 py-12 text-center text-sm text-gray-400">
//               No transactions found.
//             </div>
//           )}
//         >
//           {transactions.map((tx) => (
//             <Table.Row key={tx.taskId} id={tx.taskId}>
//               {/* Task ID */}
//               <Table.Cell>
//                 <span className="text-sm font-medium text-brand-600 hover:text-brand-700">
//                   {tx.taskId}
//                 </span>
//               </Table.Cell>

//               {/* Type */}
//               <Table.Cell>
//                 <Badge label={tx.type} variant="type" />
//               </Table.Cell>

//               {/* Business Unit */}
//               <Table.Cell>
//                 <span className="text-sm text-gray-600">{tx.businessUnit}</span>
//               </Table.Cell>

//               {/* Bank Account */}
//               <Table.Cell>
//                 <span className="text-sm text-gray-600 font-mono">{tx.bankAccount}</span>
//               </Table.Cell>

//               {/* Date */}
//               <Table.Cell>
//                 <span className="text-sm text-gray-600">{tx.date}</span>
//               </Table.Cell>

//               {/* Amount */}
//               <Table.Cell>
//                 <span className={`text-sm font-medium ${tx.drCr === 'CR' ? 'text-green-600' : 'text-red-500'}`}>
//                   {tx.drCr === 'CR' ? '+' : '−'}{formatAmount(tx)}
//                 </span>
//               </Table.Cell>

//               {/* DR/CR badge */}
//               <Table.Cell>
//                 <Badge label={tx.drCr} variant="drCr" />
//               </Table.Cell>

//               {/* Currency */}
//               <Table.Cell>
//                 <span className="text-sm text-gray-500 font-medium">{tx.currency}</span>
//               </Table.Cell>

//               {/* Status */}
//               <Table.Cell>
//                 <Badge label={tx.statusFromSystem} variant="status" />
//               </Table.Cell>

//               {/* Assigned To */}
//               <Table.Cell>
//                 <div className="flex items-center gap-2">
//                   <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-xs font-medium text-gray-600 flex-shrink-0">
//                     {(tx.assignedTo || '?').charAt(0).toUpperCase()}
//                   </div>
//                   <span className="text-sm text-gray-600 truncate max-w-[5rem]">{tx.assignedTo}</span>
//                 </div>
//               </Table.Cell>

//               {/* Actions */}
//               <Table.Cell>
//                 <button
//                   onPress={(e) => { e?.stopPropagation?.(); onSelect(tx); }}
//                   onClick={(e) => { e.stopPropagation(); onSelect(tx); }}
//                   className="opacity-0 group-hover:opacity-100 p-1.5 text-gray-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-all cursor-pointer"
//                 >
//                   <Eye className="w-4 h-4" />
//                 </button>
//               </Table.Cell>
//             </Table.Row>
//           ))}
//         </Table.Body>
//       </Table>

//       {/* Pagination */}
//       <div className="px-5 py-3.5 border-t border-gray-200 flex items-center justify-between">
//         {/* <p className="text-sm text-gray-500">
//           Showing{' '}
//           <span className="font-medium text-gray-900">1–{transactions.length}</span>
//           {' '}of{' '}
//           <span className="font-medium text-gray-900">{transactions.length}</span>
//         </p> */}
//         <div className="flex items-center gap-1">
//           <button className="px-3 py-1.5 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-40 cursor-pointer" disabled>
//             Previous
//           </button>
//           <button className="px-3 py-1.5 text-sm font-medium text-white bg-brand-600 rounded-lg cursor-pointer">
//             1
//           </button>
//           <button className="px-3 py-1.5 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-40 cursor-pointer" disabled>
//             Next
//           </button>
//         </div>
//       </div>
//     </TableCard.Root>
//   );
// }



import React, { useState } from 'react';
import { Eye, FilterLines, UserPlus01, ArrowUp, ArrowDown } from '@untitledui/icons'; // Adjust sort icons if needed
import Badge from './Badge';

// Import from your new Untitled UI folder structure
import { 
  Table, 
  TableHeader, 
  TableBody, 
  TableRow, 
  TableHead, 
  TableCell 
} from '@/components/untitleduicomponents/application/table/table';
// Assuming you have these base components based on your screenshot
import { Checkbox } from '@/components/untitleduicomponents/base/checkbox'; 
import { Button } from '@/components/untitleduicomponents/base/buttons'; 

function formatAmount(tx) {
  const amt = tx.totalAmount ?? tx.amount ?? 0;
  return new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amt);
}

const COLUMNS = [
  { id: 'taskId',           label: 'Task ID' },
  { id: 'type',             label: 'Type' },
  { id: 'businessUnit',     label: 'Business Unit' },
  { id: 'bankAccount',      label: 'Account' },
  { id: 'date',             label: 'Date',          allowsSorting: true },
  { id: 'amount',           label: 'Amount',        allowsSorting: true },
  { id: 'drCr',             label: 'DR/CR' },
  { id: 'currency',         label: 'Currency' },
  { id: 'statusFromSystem', label: 'Status' },
  { id: 'assignedTo',       label: 'Assigned To' },
  { id: 'actions',          label: '' },
];

export default function TransactionTable({ transactions, onSelect, sortKey, sortDir, onSort }) {
  // Local state for row selection (since Untitled UI tables are presentational)
  const [selectedIds, setSelectedIds] = useState(new Set());

  const toggleSelectAll = () => {
    if (selectedIds.size === transactions.length && transactions.length > 0) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(transactions.map(tx => tx.taskId)));
    }
  };

  const toggleSelectRow = (taskId) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(taskId)) {
      newSelected.delete(taskId);
    } else {
      newSelected.add(taskId);
    }
    setSelectedIds(newSelected);
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden flex flex-col w-full">
      
      {/* Toolbar / Header */}
      <div className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900">
          {transactions.length} transactions
        </h2>
        <div className="flex items-center gap-3">
          <Button variant="secondary" className="gap-2 text-sm">
            <FilterLines className="w-4 h-4" />
            Filters
          </Button>
          <Button variant="primary" className="gap-2 text-sm bg-brand-600 hover:bg-brand-700 text-white">
            <UserPlus01 className="w-4 h-4" />
            Allocate
          </Button>
        </div>
      </div>

      {/* Table Area */}
      <div className="overflow-x-auto">
        <Table className="min-w-[1000px]">
          <TableHeader>
            <TableRow className="bg-gray-50 border-b border-gray-200">
              {/* Checkbox Header */}
              <TableHead className="w-12 px-6 py-3">
                <Checkbox 
                  checked={selectedIds.size === transactions.length && transactions.length > 0}
                  onCheckedChange={toggleSelectAll}
                  aria-label="Select all transactions"
                />
              </TableHead>

              {/* Data Headers */}
              {COLUMNS.map(col => (
                <TableHead 
                  key={col.id}
                  className={`py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider ${
                    col.allowsSorting ? 'cursor-pointer hover:bg-gray-100 transition-colors' : ''
                  }`}
                  onClick={col.allowsSorting ? () => onSort(col.id) : undefined}
                >
                  <div className="flex items-center gap-1">
                    {col.label}
                    {col.allowsSorting && sortKey === col.id && (
                      <span className="text-gray-400">
                        {sortDir === 'asc' ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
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
                <TableCell colSpan={COLUMNS.length + 1} className="h-32 text-center text-gray-500">
                  No transactions found.
                </TableCell>
              </TableRow>
            ) : (
              transactions.map((tx) => (
                <TableRow 
                  key={tx.taskId} 
                  // Adding the 'group' class here makes the action button appear on hover
                  className={`group cursor-pointer border-b border-gray-100 hover:bg-gray-50 transition-colors ${
                    selectedIds.has(tx.taskId) ? 'bg-brand-50/50' : ''
                  }`}
                  onClick={() => onSelect(tx)}
                >
                  {/* Selection Cell */}
                  <TableCell className="px-6 py-4">
                    <Checkbox 
                      checked={selectedIds.has(tx.taskId)}
                      onCheckedChange={() => toggleSelectRow(tx.taskId)}
                      onClick={(e) => e.stopPropagation()} // Prevent row click when checking box
                    />
                  </TableCell>

                  {/* Task ID */}
                  <TableCell className="px-4 py-4 whitespace-nowrap">
                    <span className="text-sm font-medium text-brand-600 hover:text-brand-700">
                      {tx.taskId}
                    </span>
                  </TableCell>

                  {/* Type */}
                  <TableCell className="px-4 py-4 whitespace-nowrap">
                    <Badge label={tx.type} variant="type" />
                  </TableCell>

                  {/* Business Unit */}
                  <TableCell className="px-4 py-4 whitespace-nowrap">
                    <span className="text-sm text-gray-600">{tx.businessUnit}</span>
                  </TableCell>

                  {/* Bank Account */}
                  <TableCell className="px-4 py-4 whitespace-nowrap">
                    <span className="text-sm text-gray-600 font-mono">{tx.bankAccount}</span>
                  </TableCell>

                  {/* Date */}
                  <TableCell className="px-4 py-4 whitespace-nowrap">
                    <span className="text-sm text-gray-600">{tx.date}</span>
                  </TableCell>

                  {/* Amount */}
                  <TableCell className="px-4 py-4 whitespace-nowrap">
                    <span className={`text-sm font-medium ${tx.drCr === 'CR' ? 'text-green-600' : 'text-red-500'}`}>
                      {tx.drCr === 'CR' ? '+' : '−'}{formatAmount(tx)}
                    </span>
                  </TableCell>

                  {/* DR/CR badge */}
                  <TableCell className="px-4 py-4 whitespace-nowrap">
                    <Badge label={tx.drCr} variant="drCr" />
                  </TableCell>

                  {/* Currency */}
                  <TableCell className="px-4 py-4 whitespace-nowrap">
                    <span className="text-sm text-gray-500 font-medium">{tx.currency}</span>
                  </TableCell>

                  {/* Status */}
                  <TableCell className="px-4 py-4 whitespace-nowrap">
                    <Badge label={tx.statusFromSystem} variant="status" />
                  </TableCell>

                  {/* Assigned To */}
                  <TableCell className="px-4 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-xs font-medium text-gray-600 flex-shrink-0">
                        {(tx.assignedTo || '?').charAt(0).toUpperCase()}
                      </div>
                      <span className="text-sm text-gray-600 truncate max-w-[5rem]">{tx.assignedTo}</span>
                    </div>
                  </TableCell>

                  {/* Actions */}
                  <TableCell className="px-4 py-4 whitespace-nowrap text-right">
                    <button
                      onClick={(e) => { 
                        e.stopPropagation(); 
                        onSelect(tx); 
                      }}
                      // Opacity logic relies on the "group" class added to the TableRow
                      className="opacity-0 group-hover:opacity-100 p-1.5 text-gray-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-all cursor-pointer"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination Footer */}
      <div className="px-5 py-3.5 border-t border-gray-200 flex items-center justify-between bg-white">
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" disabled>
            Previous
          </Button>
          <Button variant="primary" size="sm" className="bg-brand-600 text-white">
            1
          </Button>
          <Button variant="secondary" size="sm" disabled>
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}