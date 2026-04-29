import { useEffect, useMemo, useState, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import Header from '../components/Header';
import StatsCards from '../components/StatsCards';
import UiTable from '../components/UiTable';
import TransactionDetail from '../components/TransactionDetail';
import { getTransactions as getMockTransactions } from '../services/mockApi';
import { getColumnConfig, getTransactions } from '../services/api';
import { enrichColumns } from '../config/columnRenderers';
import { useAuth } from '../context/AuthContext';

const ALL_TABS = [
  { id: 'bank',     label: 'Bank',            type: 'Bank',    title: 'Bank Transactions' },
  { id: 'cashbook', label: 'Cashbook',        type: 'Cashbook',title: 'Cashbook Transactions' },
  { id: 'partial',  label: 'Partial',         type: 'Partial', title: 'Partial Transactions' },
  { id: 'ccSup',    label: 'CC, SUP & Others',type: 'CC/SUP',  title: 'CC, SUP & Others' },
];

const ROLE_TITLE = {
  admin:    { title: 'All Transactions',  subtitle: 'Full view of all transactions across all business units' },
  banking:  { title: 'Transactions',      subtitle: 'Unmatched bank transactions for allocation and investigation' },
  business: { title: 'My Transactions',  subtitle: 'Transactions assigned to you for investigation and resolution' },
};

export default function TransactionsPage() {
  const { currentUser }   = useAuth();
  const location          = useLocation();

  const [activeTab, setActiveTab]     = useState('bank');
  const [search, setSearch]           = useState('');
  const [filters, setFilters]         = useState([]);
  const [selectedTx, setSelectedTx]   = useState(null);
  const [sortKey, setSortKey]         = useState('date');
  const [sortDir, setSortDir]         = useState('desc');
  const [page, setPage]               = useState(1);
  const [rows, setRows]               = useState([]);
  const [totalPages, setTotalPages]   = useState(1);
  const [totalRows, setTotalRows]     = useState(0);
  const [tabCounts, setTabCounts]     = useState({});
  const [statsData, setStatsData]     = useState([]);
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState('');
  const [refreshKey, setRefreshKey]   = useState(0);

  // DSL-driven column config state
  const [columnConfig, setColumnConfig] = useState([]);
  const [configLoading, setConfigLoading] = useState(false);

  const role = currentUser?.role;
  const { title, subtitle } = ROLE_TITLE[role] || ROLE_TITLE.admin;

  // Business users see only their transactions; banking users see unmatched
  const scopeFilter = useMemo(() => {
    if (role === 'business') return { assignedToUserId: currentUser.id };
    if (role === 'banking')  return { workflowStatus: 'UNMATCHED' };
    return {};
  }, [role, currentUser?.id]);

  // Enrich DSL columns with render functions from the registry
  const enrichedColumns = useMemo(() => enrichColumns(columnConfig), [columnConfig]);

  // fieldIds to pass to the data API — backend maps these to dataKeys for projection
  const requestedFields = useMemo(
    () => columnConfig.map(c => c.fieldId),
    [columnConfig]
  );

  // ── Step 1: Fetch column config from backend whenever tab or role changes ──
  useEffect(() => {
    if (!currentUser) return;
    const tabType = ALL_TABS.find(t => t.id === activeTab)?.type || '';
    if (!tabType) return;
    setConfigLoading(true);
    setColumnConfig([]); // clear stale columns while loading
    getColumnConfig(tabType, currentUser.role)
      .then(setColumnConfig)
      .catch(() => setColumnConfig([]))
      .finally(() => setConfigLoading(false));
  }, [activeTab, currentUser?.role]);

  useEffect(() => { setPage(1); setFilters([]); }, [activeTab, location.pathname]);
  useEffect(() => { setPage(1); }, [search]);

  // ── Step 2: Fetch data using the field list from the DSL config ────────────
  function handleFiltersChange(newFilters) {
    setFilters(newFilters);
    setPage(1);
  }

  const loadData = useCallback(async () => {
    if (!currentUser || !requestedFields.length) return;
    setLoading(true); setError('');
    try {
      const tabType = ALL_TABS.find(t => t.id === activeTab)?.type || '';
      const [paged, allStats, ...counts] = await Promise.all([
        // Real API: sends fieldIds so the backend projects only the requested columns
        getTransactions({ page, limit: 10, search, type: tabType, ...scopeFilter, fields: requestedFields, appRole: currentUser.role, filters }),
        // Mock: StatsCards needs the full denormalized object; switch when backend supports it
        getMockTransactions({ page: 1, limit: 500, ...scopeFilter }),
        // Mock: just need totals per tab
        ...ALL_TABS.map(t => getMockTransactions({ page: 1, limit: 1, type: t.type, ...scopeFilter })),
      ]);
      setRows(paged.data || []);
      setTotalPages(paged.totalPages || 1);
      setTotalRows(paged.total || 0);
      setStatsData(allStats.data || []);
      setTabCounts(ALL_TABS.reduce((acc, t, i) => { acc[t.id] = counts[i]?.total || 0; return acc; }, {}));
    } catch (e) { setError(e.message || 'Failed to load transactions'); }
    finally { setLoading(false); }
  }, [activeTab, currentUser, page, search, scopeFilter, refreshKey, requestedFields, filters]);

  useEffect(() => { loadData(); }, [loadData]);

  const sortedRows = useMemo(() => [...rows].sort((a, b) => {
    const av = a[sortKey] ?? '', bv = b[sortKey] ?? '';
    return sortDir === 'asc' ? (av < bv ? -1 : av > bv ? 1 : 0) : (av > bv ? -1 : av < bv ? 1 : 0);
  }), [rows, sortKey, sortDir]);

  const handleSort = k => {
    if (sortKey === k) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(k); setSortDir('desc'); }
  };

  const tab = ALL_TABS.find(t => t.id === activeTab);
  const isColumnsReady = !configLoading && enrichedColumns.length > 0;

  return (
    <div className="flex flex-col h-full">
      <Header title={title} subtitle={subtitle} searchValue={search} onSearchChange={v => setSearch(v)} />

      <div className="flex-1 overflow-y-auto px-8 py-6 space-y-6">
        <StatsCards transactions={statsData} />

        <div className="space-y-4">
          {/* Tab bar */}
          <div className="flex items-center gap-1 border-b border-gray-200">
            {ALL_TABS.map(t => (
              <button
                key={t.id}
                onClick={() => { setActiveTab(t.id); setSortKey('date'); setSortDir('desc'); }}
                className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors cursor-pointer -mb-px ${
                  activeTab === t.id
                    ? 'border-brand-600 text-brand-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {t.label}
                <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${
                  activeTab === t.id ? 'bg-brand-50 text-brand-600' : 'bg-gray-100 text-gray-500'
                }`}>
                  {tabCounts[t.id] ?? 0}
                </span>
              </button>
            ))}
          </div>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <UiTable
            key={`${activeTab}-${refreshKey}`}
            transactions={sortedRows}
            columns={enrichedColumns}
            onSelect={setSelectedTx}
            sortKey={sortKey}
            sortDir={sortDir}
            onSort={handleSort}
            title={tab?.title}
            page={page}
            totalPages={totalPages}
            totalResults={totalRows}
            onPageChange={setPage}
            loading={loading || configLoading}
            filters={filters}
            onFiltersChange={handleFiltersChange}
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
