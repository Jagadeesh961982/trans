import { useEffect, useMemo, useState, useCallback, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import Header from '../components/Header';
import StatsCards from '../components/StatsCards';
import TransactionTable from '../components/TransactionTable';
import TransactionDetail from '../components/TransactionDetail';
import { getTransactions } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useDslConfig } from '../context/DslConfigContext';

const ROLE_TITLE = {
  admin:    { title: 'All Transactions',  subtitle: 'Full view of all transactions across all business units' },
  banking:  { title: 'Transactions',      subtitle: 'Unmatched bank transactions for allocation and investigation' },
  business: { title: 'My Transactions',  subtitle: 'Transactions assigned to you for investigation and resolution' },
};

export default function TransactionsPage() {
  const { currentUser } = useAuth();
  const location        = useLocation();

  // All tab + column config data comes from the context — fetched once on login
  const { tabs, columnConfigs, loading: configLoading } = useDslConfig();

  const [activeTab, setActiveTab]   = useState('');
  const [search, setSearch]         = useState('');
  const [filters, setFilters]       = useState([]);
  const [selectedTx, setSelectedTx] = useState(null);
  const [sortKey, setSortKey]       = useState('date');
  const [sortDir, setSortDir]       = useState('desc');
  const [page, setPage]             = useState(1);
  const [rows, setRows]             = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRows, setTotalRows]   = useState(0);
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  const role = currentUser?.role;
  const { title, subtitle } = ROLE_TITLE[role] || ROLE_TITLE.admin;

  // Set the first tab as active once the context has loaded the tab list
  useEffect(() => {
    if (tabs.length && !activeTab) setActiveTab(tabs[0].id);
  }, [tabs]);

  // Columns for the active tab, already enriched by the context
  const enrichedColumns = columnConfigs[activeTab] ?? [];

  // fieldIds to pass to the data API
  const requestedFields = useMemo(
    () => enrichedColumns.map(c => c.fieldId),
    [enrichedColumns]
  );

  // Ref keeps the current tab type accessible inside loadData without being a dep
  const activeTabTypeRef = useRef('');
  activeTabTypeRef.current = tabs.find(t => t.id === activeTab)?.type || '';

  // Business users see only their transactions; banking users see unmatched
  const scopeFilter = useMemo(() => {
    if (role === 'business') return { assignedToUserId: currentUser.id };
    if (role === 'banking')  return { workflowStatus: 'UNMATCHED' };
    return {};
  }, [role, currentUser?.id]);

  useEffect(() => { setPage(1); setFilters([]); }, [activeTab, location.pathname]);
  useEffect(() => { setPage(1); }, [search]);

  function handleFiltersChange(newFilters) {
    setFilters(newFilters);
    setPage(1);
  }

  // Fetch transaction data — fires only when requestedFields, page, search, etc. change
  const loadData = useCallback(async () => {
    const tabType = activeTabTypeRef.current;
    if (!currentUser || !requestedFields.length || !tabType) return;
    setLoading(true); setError('');
    try {
      const paged = await getTransactions({ page, limit: 10, search, identifier: tabType, ...scopeFilter, fields: requestedFields, appRole: currentUser.role, filters });
      setRows(paged.data || []);
      setTotalPages(paged.totalPages || 1);
      setTotalRows(paged.total || 0);
    } catch (e) { setError(e.message || 'Failed to load transactions'); }
    finally { setLoading(false); }
  }, [currentUser, page, search, scopeFilter, refreshKey, requestedFields, filters]);

  useEffect(() => { loadData(); }, [loadData]);

  const sortedRows = useMemo(() => [...rows].sort((a, b) => {
    const av = a[sortKey] ?? '', bv = b[sortKey] ?? '';
    return sortDir === 'asc' ? (av < bv ? -1 : av > bv ? 1 : 0) : (av > bv ? -1 : av < bv ? 1 : 0);
  }), [rows, sortKey, sortDir]);

  const handleSort = k => {
    if (sortKey === k) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(k); setSortDir('desc'); }
  };

  const tab = tabs.find(t => t.id === activeTab);

  return (
    <div className="flex flex-col h-full">
      <Header title={title} subtitle={subtitle} searchValue={search} onSearchChange={v => setSearch(v)} />

      <div className="flex-1 overflow-y-auto px-8 py-6 space-y-6">
        {/* Stats show 0 until a backend stats endpoint is available */}
        <StatsCards transactions={[]} />

        <div className="space-y-4">
          {/* Tab bar */}
          <div className="flex items-center gap-1 border-b border-gray-200">
            {configLoading
              ? <div className="px-4 py-2.5 text-sm text-gray-400">Loading...</div>
              : tabs.map(t => (
                <button
                  key={t.id}
                  onClick={() => { setActiveTab(t.id); setSortKey('date'); setSortDir('desc'); }}
                  className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors cursor-pointer -mb-px ${
                    activeTab === t.id
                      ? 'border-brand-600 text-brand-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {t.label}
                </button>
              ))
            }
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
