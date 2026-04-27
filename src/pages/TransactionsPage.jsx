import { useEffect, useMemo, useState, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import Header from '../components/Header';
import StatsCards from '../components/StatsCards';
import UiTable, { Avatar } from '../components/UiTable';
import TransactionDetail from '../components/TransactionDetail';
import Badge from '../components/Badge';
import { getTransactions } from '../services/mockApi';
import { useAuth } from '../context/AuthContext';

const fmt = n => new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);

function AmountCell({ amount, drCr, currency }) {
  return (
    <div className="text-right">
      <span className={`font-semibold tabular-nums ${drCr === 'CR' ? 'text-green-600' : 'text-red-500'}`}>
        {drCr === 'CR' ? '+' : '−'}{fmt(amount)}
      </span>
      <p className="text-xs text-gray-400 mt-0.5">{currency}</p>
    </div>
  );
}

function AssigneeCell({ name, team }) {
  if (!name) return <span className="text-xs text-gray-400 italic">Unassigned</span>;
  return (
    <div className="flex items-center gap-2.5">
      <Avatar name={name} />
      <div>
        <p className="text-sm font-medium text-gray-900 leading-none">{name}</p>
        <p className="text-xs text-gray-500 mt-0.5">{team}</p>
      </div>
    </div>
  );
}

function MonoCell({ value }) { return <span className="font-mono text-xs text-gray-600">{value ?? '—'}</span>; }
function TextCell({ value, sub }) {
  return <div><span className="text-sm text-gray-800">{value ?? '—'}</span>{sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}</div>;
}

// ─── Column definitions (unchanged from user's version) ───────────────────────

const BANK_COLUMNS = [
  { key: 'taskId', label: 'Task ID', sortable: true, isHeader: true, source: 'system', description: 'Composite key: Hash + Data Source Code + Date.', render: tx => <span className="font-semibold text-brand-700 whitespace-nowrap">{tx.taskId}</span> },
  { key: 'type', label: 'Type', isHeader: false, source: 'system', description: 'Transaction type.', render: tx => <Badge label={tx.type} variant="type" /> },
  { key: 'workflowStatus', label: 'Status', sortable: true, isHeader: true, source: 'system', description: 'Workflow status.', render: tx => <Badge label={tx.workflowStatus} variant="status" /> },
  { key: 'erpId', label: 'ERP Identifier', isHeader: false, source: 'system', description: 'Unique identifier from the ERP system.', render: tx => <MonoCell value={tx.erpId} /> },
  { key: 'dataSource', label: 'Data Source', sortable: true, isHeader: true, source: 'system', description: 'Data source identifier.', render: tx => <TextCell value={tx.dataSource} /> },
  { key: 'businessUnit', label: 'Business Unit', sortable: true, isHeader: true, source: 'tagging', description: 'Business unit and entity.', render: tx => <TextCell value={tx.businessUnit} sub={tx.entity} /> },
  { key: 'bankAccount', label: 'Bank Account', isHeader: true, source: 'system', description: 'Bank account number.', render: tx => <MonoCell value={tx.bankAccount} /> },
  { key: 'currency', label: 'Currency', sortable: true, isHeader: false, source: 'system', description: 'Account currency.', render: tx => <span className="text-xs font-semibold text-gray-600 tracking-wide">{tx.currency}</span> },
  { key: 'date', label: 'Date', sortable: true, isHeader: true, source: 'system', description: 'Transaction date.', render: tx => <span className="text-sm text-gray-700">{tx.date}</span> },
  { key: 'totalAmount', label: 'Total Txn Amount', sortable: true, align: 'right', isHeader: true, source: 'system', description: 'Total transaction amount.', render: tx => <AmountCell amount={tx.totalAmount} drCr={tx.drCr} currency={tx.currency} /> },
  { key: 'unallocatedValue', label: 'Open / Unallocated', sortable: true, align: 'right', isHeader: false, source: 'system', description: 'Open/unallocated value.', render: tx => <span className="text-sm font-medium text-orange-600 tabular-nums">{fmt(tx.unallocatedValue)}</span> },
  { key: 'drCr', label: 'DR / CR', isHeader: true, source: 'system', description: 'Debit or Credit.', render: tx => <Badge label={tx.drCr} variant="drCr" /> },
  { key: 'bankRef', label: 'Bank Reference', isHeader: false, source: 'system', description: 'Bank reference number.', render: tx => <MonoCell value={tx.bankRef} /> },
  { key: 'narrative', label: 'Narrative', isHeader: true, source: 'system', description: 'Transaction narrative.', render: tx => <span className="text-sm text-gray-600 max-w-48 block truncate" title={tx.narrative}>{tx.narrative}</span> },
  { key: 'customerRef', label: 'Customer Reference', isHeader: false, source: 'system', description: 'Customer reference.', render: tx => <MonoCell value={tx.customerRef} /> },
  { key: 'trnType', label: 'TRN Type', sortable: true, isHeader: false, source: 'system', description: 'Transaction type code.', render: tx => <TextCell value={tx.trnType} /> },
  { key: 'originCurrency', label: 'Origin Currency', isHeader: false, source: 'manual-supervisor', description: 'Origination currency.', render: tx => <span className="text-xs font-semibold text-gray-500 tracking-wide">{tx.originCurrency}</span> },
  { key: 'payerName', label: 'Payer Name', sortable: true, isHeader: false, source: 'manual', description: 'Payer name.', render: tx => <TextCell value={tx.payerName} /> },
  { key: 'allocationDetails', label: 'Allocation Details', isHeader: false, source: 'manual', mandatory: true, description: 'Allocation details. Required before closure.', render: tx => <span className="text-sm text-gray-600 max-w-40 block truncate" title={tx.allocationDetails}>{tx.allocationDetails ?? '—'}</span> },
  { key: 'allocationCurrency', label: 'Allocation Currency', isHeader: false, source: 'manual', description: 'Allocation currency.', render: tx => <span className="text-xs font-semibold text-gray-500 tracking-wide">{tx.allocationCurrency ?? '—'}</span> },
  { key: 'allocationAmount', label: 'Allocation Amount', sortable: true, align: 'right', isHeader: false, source: 'manual', description: 'Allocation amount.', render: tx => <span className="text-sm font-medium text-gray-700 tabular-nums">{tx.allocationAmount ? `${fmt(tx.allocationAmount)} ${tx.allocationCurrency}` : '—'}</span> },
  { key: 'assignedTo', label: 'Assigned To', sortable: true, isHeader: true, source: 'dropdown', mandatory: true, description: 'Assigned user.', render: tx => <AssigneeCell name={tx.assignedToName} team={tx.assignedToBU} /> },
  { key: 'sysAllocRef', label: 'System Alloc. Ref', isHeader: false, source: 'manual-banking', description: 'System allocation reference.', render: tx => <MonoCell value={tx.sysAllocRef} /> },
  { key: 'returnToSource', label: 'Return to Source', isHeader: false, source: 'manual', description: 'Return to source flag.', render: tx => <TextCell value={tx.returnToSource} /> },
  { key: 'documentNumber', label: 'Document Number', isHeader: false, source: 'system', description: 'Auto-filled after Journal/Receipt creation.', render: tx => <MonoCell value={tx.documentNumber} /> },
];

const CASHBOOK_COLUMNS = [
  { key: 'taskId', label: 'Task ID', sortable: true, isHeader: true, source: 'system', description: 'Composite key.', render: tx => <span className="font-semibold text-brand-700 whitespace-nowrap">{tx.taskId}</span> },
  { key: 'type', label: 'Type', isHeader: false, source: 'system', render: tx => <Badge label={tx.type} variant="type" /> },
  { key: 'workflowStatus', label: 'Status', sortable: true, isHeader: true, source: 'system', render: tx => <Badge label={tx.workflowStatus} variant="status" /> },
  { key: 'transactionId', label: 'Transaction ID', isHeader: false, source: 'system', render: tx => <MonoCell value={tx.transactionId} /> },
  { key: 'dataSource', label: 'Data Source', sortable: true, isHeader: true, source: 'system', render: tx => <TextCell value={tx.dataSource} /> },
  { key: 'businessUnit', label: 'Business Unit', sortable: true, isHeader: true, source: 'tagging', render: tx => <TextCell value={tx.businessUnit} sub={tx.entity} /> },
  { key: 'bankAccount', label: 'Bank Account', isHeader: false, source: 'system', render: tx => <MonoCell value={tx.bankAccount} /> },
  { key: 'bankCode', label: 'Bank Code', isHeader: true, source: 'system', render: tx => <MonoCell value={tx.bankCode} /> },
  { key: 'date', label: 'Transaction Date', sortable: true, isHeader: true, source: 'system', render: tx => <span className="text-sm text-gray-700">{tx.date}</span> },
  { key: 'transactionRef', label: 'Transaction Ref', isHeader: false, source: 'system', render: tx => <MonoCell value={tx.transactionRef} /> },
  { key: 'description', label: 'Description', isHeader: false, source: 'system', render: tx => <span className="text-sm text-gray-600 max-w-48 block truncate" title={tx.description}>{tx.description}</span> },
  { key: 'currency', label: 'Currency', sortable: true, isHeader: true, source: 'system', render: tx => <span className="text-xs font-semibold text-gray-600 tracking-wide">{tx.currency}</span> },
  { key: 'amount', label: 'Amount', sortable: true, align: 'right', isHeader: true, source: 'system', render: tx => <AmountCell amount={tx.amount ?? tx.totalAmount} drCr={tx.drCr} currency={tx.currency} /> },
  { key: 'accountAmount', label: 'Account Amount', sortable: true, align: 'right', isHeader: false, source: 'system', render: tx => <span className="text-sm font-medium text-gray-700 tabular-nums">{fmt(tx.accountAmount ?? tx.totalAmount)}</span> },
  { key: 'drCr', label: 'DR / CR', isHeader: false, source: 'system', render: tx => <Badge label={tx.drCr} variant="drCr" /> },
  { key: 'valueDate', label: 'Value Date', sortable: true, isHeader: false, source: 'system', render: tx => <span className="text-sm text-gray-700">{tx.valueDate}</span> },
  { key: 'transactionMethod', label: 'Transaction Method', sortable: true, isHeader: false, source: 'system', render: tx => <TextCell value={tx.transactionMethod} /> },
  { key: 'transactionType', label: 'Transaction Type', sortable: true, isHeader: false, source: 'system', render: tx => <TextCell value={tx.transactionType} /> },
  { key: 'source', label: 'Source', sortable: true, isHeader: false, source: 'system', render: tx => <TextCell value={tx.source} /> },
  { key: 'allocationDetails', label: 'Allocation Details', isHeader: false, source: 'manual', mandatory: true, render: tx => <span className="text-sm text-gray-600 max-w-48 block truncate">{tx.allocationDetails ?? '—'}</span> },
  { key: 'assignedTo', label: 'Assigned To', sortable: true, isHeader: true, source: 'dropdown', mandatory: true, render: tx => <AssigneeCell name={tx.assignedToName} team={tx.assignedToBU} /> },
  { key: 'statusUserUpdated', label: 'Status (User)', sortable: true, isHeader: false, source: 'manual', render: tx => <span className="text-sm text-gray-600">{tx.statusUserUpdated}</span> },
  { key: 'statusFromSystem', label: 'Status (System)', sortable: true, isHeader: false, source: 'system', render: tx => <Badge label={tx.statusFromSystem} variant="status" /> },
];

const PARTIAL_COLUMNS = [
  { key: 'taskId', label: 'Task ID', sortable: true, isHeader: true, source: 'system', render: tx => <span className="font-semibold text-brand-700 whitespace-nowrap">{tx.taskId}</span> },
  { key: 'type', label: 'Type', isHeader: false, source: 'system', render: tx => <Badge label={tx.type} variant="type" /> },
  { key: 'workflowStatus', label: 'Status', sortable: true, isHeader: true, source: 'system', render: tx => <Badge label={tx.workflowStatus} variant="status" /> },
  { key: 'businessUnit', label: 'Business Unit', sortable: true, isHeader: true, source: 'tagging', render: tx => <TextCell value={tx.businessUnit} sub={tx.entity} /> },
  { key: 'bankAccount', label: 'Bank Account', isHeader: true, source: 'system', render: tx => <MonoCell value={tx.bankAccount} /> },
  { key: 'matchIdRef', label: 'Match ID / Ref', isHeader: true, source: 'system', description: 'Match ID linking bank and cashbook entries.', render: tx => <span className="font-mono text-xs font-semibold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full">{tx.matchIdRef ?? tx.bankRef ?? '—'}</span> },
  { key: 'varianceAmount', label: 'Variance Amount', sortable: true, align: 'right', isHeader: true, source: 'system', render: tx => <span className="text-sm font-semibold text-amber-600 tabular-nums">{fmt(tx.varianceAmount ?? tx.unallocatedValue)}</span> },
  { key: 'date', label: 'Date (Bank)', sortable: true, isHeader: false, source: 'system', render: tx => <span className="text-sm text-gray-700">{tx.date}</span> },
  { key: 'totalAmount', label: 'Total Amount (Bank)', sortable: true, align: 'right', isHeader: false, source: 'system', render: tx => <AmountCell amount={tx.totalAmount} drCr={tx.drCr} currency={tx.currency} /> },
  { key: 'bankRef', label: 'Bank Reference', isHeader: false, source: 'system', render: tx => <MonoCell value={tx.bankRef} /> },
  { key: 'narrative', label: 'Narrative', isHeader: false, source: 'system', render: tx => <span className="text-sm text-gray-600 max-w-48 block truncate">{tx.narrative}</span> },
  { key: 'allocationDetails', label: 'Allocation Details', isHeader: false, source: 'manual', mandatory: true, render: tx => <span className="text-sm text-gray-600 max-w-48 block truncate">{tx.allocationDetails ?? '—'}</span> },
  { key: 'assignedTo', label: 'Assigned To', sortable: true, isHeader: true, source: 'dropdown', mandatory: true, render: tx => <AssigneeCell name={tx.assignedToName} team={tx.assignedToBU} /> },
  { key: 'statusFromSystem', label: 'Status (System)', sortable: true, isHeader: false, source: 'system', render: tx => <Badge label={tx.statusFromSystem} variant="status" /> },
];

const CC_SUP_COLUMNS = [
  { key: 'taskId', label: 'Task ID', sortable: true, isHeader: true, source: 'system', render: tx => <span className="font-semibold text-brand-700 whitespace-nowrap">{tx.taskId}</span> },
  { key: 'type', label: 'Type', isHeader: false, source: 'system', render: tx => <Badge label={tx.type} variant="type" /> },
  { key: 'workflowStatus', label: 'Status', sortable: true, isHeader: true, source: 'system', render: tx => <Badge label={tx.workflowStatus} variant="status" /> },
  { key: 'transactionId', label: 'Transaction ID', isHeader: true, source: 'system', render: tx => <MonoCell value={tx.transactionId} /> },
  { key: 'dataSource', label: 'Data Source', sortable: true, isHeader: false, source: 'system', render: tx => <TextCell value={tx.dataSource} /> },
  { key: 'businessUnit', label: 'Business Unit', sortable: true, isHeader: true, source: 'tagging', render: tx => <TextCell value={tx.businessUnit} sub={tx.entity} /> },
  { key: 'bankAccount', label: 'Bank Account', isHeader: true, source: 'system', render: tx => <MonoCell value={tx.bankAccount} /> },
  { key: 'date', label: 'Transaction Date', sortable: true, isHeader: true, source: 'system', render: tx => <span className="text-sm text-gray-700">{tx.date}</span> },
  { key: 'currency', label: 'Currency', sortable: true, isHeader: true, source: 'system', render: tx => <span className="text-xs font-semibold text-gray-600 tracking-wide">{tx.currency}</span> },
  { key: 'amount', label: 'Amount', sortable: true, align: 'right', isHeader: true, source: 'system', render: tx => <span className="text-sm font-semibold text-gray-800 tabular-nums">{fmt(tx.amount ?? tx.totalAmount)} <span className="text-xs font-normal text-gray-400">{tx.currency}</span></span> },
  { key: 'transactionType', label: 'Transaction Type', sortable: true, isHeader: false, source: 'system', render: tx => <TextCell value={tx.transactionType} /> },
  { key: 'transactionMethod', label: 'Method', sortable: true, isHeader: false, source: 'system', render: tx => <TextCell value={tx.transactionMethod} /> },
  { key: 'allocationDetails', label: 'Allocation Details', isHeader: false, source: 'manual', mandatory: true, render: tx => <span className="text-sm text-gray-600 max-w-40 block truncate">{tx.allocationDetails ?? '—'}</span> },
  { key: 'assignedTo', label: 'Assigned To', sortable: true, isHeader: false, source: 'dropdown', mandatory: true, render: tx => <AssigneeCell name={tx.assignedToName} team={tx.assignedToBU} /> },
  { key: 'statusFromSystem', label: 'Status (System)', sortable: true, isHeader: false, source: 'system', render: tx => <Badge label={tx.statusFromSystem} variant="status" /> },
];

const ALL_TABS = [
  { id: 'bank',     label: 'Bank',     type: 'Bank',     columns: BANK_COLUMNS,     title: 'Bank Transactions' },
  { id: 'cashbook', label: 'Cashbook', type: 'Cashbook', columns: CASHBOOK_COLUMNS, title: 'Cashbook Transactions' },
  { id: 'partial',  label: 'Partial',  type: 'Partial',  columns: PARTIAL_COLUMNS,  title: 'Partial Transactions' },
  { id: 'ccSup',    label: 'CC, SUP & Others', type: 'CC/SUP', columns: CC_SUP_COLUMNS, title: 'CC, SUP & Others' },
];

const ROLE_TITLE = {
  admin:    { title: 'All Transactions',   subtitle: 'Full view of all transactions across all business units' },
  banking:  { title: 'Transactions',       subtitle: 'Unmatched bank transactions for allocation and investigation' },
  business: { title: 'My Transactions',   subtitle: 'Transactions assigned to you for investigation and resolution' },
};

export default function TransactionsPage() {
  const { currentUser }   = useAuth();
  const location          = useLocation();
  const [activeTab, setActiveTab]   = useState('bank');
  const [search, setSearch]         = useState('');
  const [selectedTx, setSelectedTx] = useState(null);
  const [sortKey, setSortKey]       = useState('date');
  const [sortDir, setSortDir]       = useState('desc');
  const [page, setPage]             = useState(1);
  const [rows, setRows]             = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRows, setTotalRows]   = useState(0);
  const [tabCounts, setTabCounts]   = useState({});
  const [statsData, setStatsData]   = useState([]);
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  const role = currentUser?.role;
  const { title, subtitle } = ROLE_TITLE[role] || ROLE_TITLE.admin;

  // Business users see only their transactions; banking users see unmatched
  const scopeFilter = useMemo(() => {
    if (role === 'business') return { assignedToUserId: currentUser.id };
    if (role === 'banking')  return { workflowStatus: 'UNMATCHED' };
    return {};
  }, [role, currentUser?.id]);

  // For admin use all tabs; for banking/business just use bank tab by default
  const TABS = ALL_TABS;

  useEffect(() => { setPage(1); }, [activeTab, search, location.pathname]);

  const loadData = useCallback(async () => {
    if (!currentUser) return;
    setLoading(true); setError('');
    try {
      const tabType = TABS.find(t => t.id === activeTab)?.type || '';
      const [paged, allStats, ...counts] = await Promise.all([
        getTransactions({ page, limit: 8, search, type: tabType, ...scopeFilter }),
        getTransactions({ page: 1, limit: 500, ...scopeFilter }),
        ...TABS.map(t => getTransactions({ page: 1, limit: 1, type: t.type, ...scopeFilter })),
      ]);
      setRows(paged.data || []);
      setTotalPages(paged.totalPages || 1);
      setTotalRows(paged.total || 0);
      setStatsData(allStats.data || []);
      setTabCounts(TABS.reduce((acc, t, i) => { acc[t.id] = counts[i]?.total || 0; return acc; }, {}));
    } catch (e) { setError(e.message || 'Failed to load transactions'); }
    finally { setLoading(false); }
  }, [activeTab, currentUser, page, search, scopeFilter, refreshKey]);

  useEffect(() => { loadData(); }, [loadData]);

  const sortedRows = useMemo(() => [...rows].sort((a, b) => {
    const av = a[sortKey] ?? '', bv = b[sortKey] ?? '';
    return sortDir === 'asc' ? (av < bv ? -1 : av > bv ? 1 : 0) : (av > bv ? -1 : av < bv ? 1 : 0);
  }), [rows, sortKey, sortDir]);

  const handleSort = k => { if (sortKey === k) setSortDir(d => d === 'asc' ? 'desc' : 'asc'); else { setSortKey(k); setSortDir('desc'); } };
  const tab = TABS.find(t => t.id === activeTab);

  return (
    <div className="flex flex-col h-full">
      <Header title={title} subtitle={subtitle} searchValue={search} onSearchChange={v => setSearch(v)} />

      <div className="flex-1 overflow-y-auto px-8 py-6 space-y-6">
        <StatsCards transactions={statsData} />

        <div className="space-y-4">
          {/* Tab bar */}
          <div className="flex items-center gap-1 border-b border-gray-200">
            {TABS.map(t => (
              <button key={t.id} onClick={() => { setActiveTab(t.id); setSortKey('date'); setSortDir('desc'); }}
                className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors cursor-pointer -mb-px ${activeTab === t.id ? 'border-brand-600 text-brand-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}>
                {t.label}
                <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${activeTab === t.id ? 'bg-brand-50 text-brand-600' : 'bg-gray-100 text-gray-500'}`}>
                  {tabCounts[t.id] ?? 0}
                </span>
              </button>
            ))}
          </div>

          {error && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

          <UiTable
            key={`${activeTab}-${refreshKey}`}
            transactions={sortedRows}
            columns={tab.columns}
            onSelect={setSelectedTx}
            sortKey={sortKey}
            sortDir={sortDir}
            onSort={handleSort}
            title={tab.title}
            page={page}
            totalPages={totalPages}
            totalResults={totalRows}
            onPageChange={setPage}
            loading={loading}
          />
        </div>
      </div>

      <TransactionDetail
        transaction={selectedTx}
        onClose={() => setSelectedTx(null)}
        onMutated={() => { setRefreshKey(k => k + 1); setSelectedTx(null); }}
      />
    </div>
  );
}
