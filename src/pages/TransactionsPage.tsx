import { useEffect, useMemo, useState, useRef } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import UiTable from '../components/UiTable';
import TransactionDetail from '../components/TransactionDetail';
import CriteriaSearch, { type SavedSearch } from '../components/CriteriaSearch';
import AssignModal from '../components/banking/AssignModal';
import { getTransactions as getTransactionsApi } from '../services/api';
import { getTransactions as getTransactionsMock } from '../services/mockApi';
import { useAuth } from '../context/AuthContext';
import { useDslConfig } from '../context/DslConfigContext';
import type { Transaction, FilterCriterion, Tab } from '../types';

// ─── Fetch with API → mock fallback ──────────────────────────────────────────

async function fetchTransactions(opts: Parameters<typeof getTransactionsMock>[0]) {
  try { return await getTransactionsApi(opts as any); }
  catch { return getTransactionsMock(opts); }
}

// ─── Config per role ──────────────────────────────────────────────────────────

const ROLE_BREADCRUMB: Record<string, string> = {
  banking: 'Transactions', business: 'Transactions', admin: 'Transactions',
};

function getPageTitle(role: string, tab: Tab | undefined): string {
  if (!tab) return 'Transactions';
  if (role === 'business') return 'Assigned to me';
  const map: Record<string, string> = {
    Bank: 'All Bank Transactions', Cashbook: 'All Cashbook Transactions',
    Partial: 'All Partial Matches', 'CC/SUP': 'All CC/SUP Transactions',
  };
  return map[tab.type] ?? `All ${tab.label} Transactions`;
}

function getBreadcrumbSub(tab: Tab | undefined): string {
  return tab?.type ?? '';
}

// ─── Bulk action configs per role ─────────────────────────────────────────────

const BANKING_BULK_ACTIONS = [
  { label: 'Assign banking user', key: 'assign-banking' },
  { label: 'Assign business user', key: 'assign-business' },
  { label: 'Mark as complete', key: 'complete' },
];
const BUSINESS_BULK_ACTIONS = [
  { label: 'Reassign', key: 'reassign' },
  { label: 'Mark as complete', key: 'complete' },
];

// ─── Icon buttons ─────────────────────────────────────────────────────────────

function IconBtn({ title, onClick, children }: { title: string; onClick?: () => void; children: React.ReactNode }) {
  return (
    <button title={title} onClick={onClick}
      className="w-[30px] h-[30px] flex items-center justify-center rounded-[5px] text-[#6b7280] hover:bg-[#f3f4f6] border-0 bg-transparent cursor-pointer transition-colors">
      {children}
    </button>
  );
}

// ─── Filter dropdown ──────────────────────────────────────────────────────────

function FilterDropdown({ label, options, value, onChange }: {
  label: string; options: string[]; value: string; onChange: (v: string) => void;
}) {
  return (
    <div className="relative">
      <select value={value} onChange={e => onChange(e.target.value)}
        className="appearance-none h-8 pl-2 pr-7 border border-[#e3e6ea] rounded-[6px] bg-white text-[12.5px] text-[#1a1d23] cursor-pointer focus:outline-none focus:ring-1 focus:ring-brand-400"
        style={{
          backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M0 0l5 6 5-6z' fill='%236b7280'/%3E%3C/svg%3E\")",
          backgroundRepeat: 'no-repeat', backgroundPosition: 'right 6px center',
        }}>
        <option value="">{label}</option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );
}

const STATUS_OPTIONS = ['New', 'Submitted', 'Closed', 'In Review', 'Rejected', 'Processing'];
const AGEING_OPTIONS = ['< 7 days', '7–14 days', '14–30 days', '> 30 days'];
const BU_OPTIONS     = ['BU-1', 'BU-2', 'BU-3', 'BU-4', 'BU-5', 'BU-6', 'BU-7', 'BU-8', 'BU-9', 'BU-10'];

// ─── Main page ────────────────────────────────────────────────────────────────

export default function TransactionsPage() {
  const { currentUser }  = useAuth();
  const location         = useLocation();
  const [searchParams]   = useSearchParams();
  const { tabs, columnConfigs, loading: configLoading } = useDslConfig();

  const role = currentUser?.role ?? 'admin';

  // ── Tab state — driven by URL ?type= param ──────────────────────────────────
  const [activeTab, setActiveTab] = useState('');

  const typeFromUrl = searchParams.get('type') ?? '';

  useEffect(() => {
    if (!tabs.length) return;
    if (typeFromUrl && tabs.find(t => t.id === typeFromUrl)) {
      setActiveTab(typeFromUrl);
    } else if (!activeTab || !tabs.find(t => t.id === activeTab)) {
      setActiveTab(tabs[0].id);
    }
  }, [tabs, typeFromUrl]);

  // ── Pagination state ────────────────────────────────────────────────────────
  const [page,     setPage]     = useState(1);
  const [pageSize, setPageSize] = useState(20);

  // ── Sort ────────────────────────────────────────────────────────────────────
  const [sortKey, setSortKey] = useState('date');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  // ── Search & filter bar state ───────────────────────────────────────────────
  const [search,       setSearch]       = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [ageingFilter, setAgeingFilter] = useState('');
  const [buFilter,     setBuFilter]     = useState('');
  const [refreshKey,   setRefreshKey]   = useState(0);

  // ── Saved criterion search (one at a time) ──────────────────────────────────
  const [savedSearch, setSavedSearch]           = useState<SavedSearch | null>(null);
  const [searchDropdownOpen, setSearchDropdownOpen] = useState(false);

  // ── Selection state ─────────────────────────────────────────────────────────
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // ── Detail panel ─────────────────────────────────────────────────────────────
  const [selectedTxIndex, setSelectedTxIndex] = useState<number | null>(null);

  // ── Bulk assign modal ────────────────────────────────────────────────────────
  const [showBulkAssign, setShowBulkAssign] = useState(false);

  useEffect(() => {
    setPage(1);
    setSavedSearch(null);
    setSelectedIds(new Set());
    setSelectedTxIndex(null);
  }, [activeTab, location.pathname]);

  useEffect(() => { setPage(1); }, [search, statusFilter, ageingFilter, buFilter]);

  const activeTabObj    = tabs.find(t => t.id === activeTab);
  const enrichedCols    = columnConfigs[activeTab] ?? [];
  const requestedFields = useMemo(() => enrichedCols.map(c => c.fieldId), [enrichedCols]);

  const activeTabTypeRef = useRef('');
  activeTabTypeRef.current = activeTabObj?.type ?? '';

  const scopeFilter = useMemo(() => {
    if (role === 'business') return { assignedToUserId: currentUser?.id ?? '' };
    return {};
  }, [role, currentUser?.id]);

  const combinedFilters = useMemo<FilterCriterion[]>(() => {
    const quick: FilterCriterion[] = [];
    if (statusFilter) quick.push({ fieldId: 'transactionStatusFromSystem', fieldLabel: 'Status', operator: 'EQ', operatorLabel: '=', value: statusFilter, displayValue: statusFilter });
    if (buFilter)     quick.push({ fieldId: 'businessUnit', fieldLabel: 'Business Unit', operator: 'EQ', operatorLabel: '=', value: buFilter, displayValue: buFilter });
    if (savedSearch)  quick.push(savedSearch.criterion);
    return quick;
  }, [statusFilter, buFilter, savedSearch]);

  // ── React Query data fetch ──────────────────────────────────────────────────
  const tabType = activeTabObj?.type ?? '';

  const { data: pagedData, isFetching: loading } = useQuery({
    queryKey: ['transactions', tabType, page, pageSize, search, combinedFilters, scopeFilter, currentUser?.role, refreshKey],
    queryFn:  () => fetchTransactions({
      page, limit: pageSize, search,
      identifier: tabType,
      ...scopeFilter,
      fields: requestedFields,
      appRole: currentUser?.role ?? 'admin',
      filters: combinedFilters,
    }),
    enabled:          !!currentUser && !!tabType && requestedFields.length > 0,
    placeholderData:  keepPreviousData,
    staleTime:        30 * 1000,
  });

  const rows       = (pagedData?.data ?? []) as Transaction[];
  const totalPages = pagedData?.totalPages ?? 1;
  const totalRows  = pagedData?.total ?? 0;

  const sortedRows = useMemo(() => [...rows].sort((a, b) => {
    const av = (a[sortKey] ?? '') as string;
    const bv = (b[sortKey] ?? '') as string;
    return sortDir === 'asc' ? (av < bv ? -1 : av > bv ? 1 : 0) : (av > bv ? -1 : av < bv ? 1 : 0);
  }), [rows, sortKey, sortDir]);

  const handleSort = (k: string) => {
    if (sortKey === k) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(k); setSortDir('desc'); }
  };

  // ── Selection handlers ──────────────────────────────────────────────────────
  const handleToggleRow = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const handleToggleAll = () => {
    setSelectedIds(prev => {
      const allSelected = sortedRows.length > 0 && sortedRows.every(r => prev.has(r.taskId));
      if (allSelected) {
        const next = new Set(prev);
        sortedRows.forEach(r => next.delete(r.taskId));
        return next;
      }
      const next = new Set(prev);
      sortedRows.forEach(r => next.add(r.taskId));
      return next;
    });
  };

  const bulkActions  = role === 'business' ? BUSINESS_BULK_ACTIONS : BANKING_BULK_ACTIONS;
  const pageTitle    = getPageTitle(role, activeTabObj);
  const breadcrumb   = getBreadcrumbSub(activeTabObj);
  const hasSelection = selectedIds.size > 0;

  return (
    <div className="flex flex-col h-full" style={{ fontFamily: "'DM Sans', sans-serif" }}>

      {/* ── Page header ── */}
      <div className="px-5 pt-3 pb-0 bg-white">
        <p className="text-[12px] text-[#9ca3af] mb-1">
          {ROLE_BREADCRUMB[role]}{breadcrumb ? <> / <span className="text-[#6b7280]">{breadcrumb}</span></> : null}
        </p>

        {/* Title + saved-search dropdown */}
        <div className="relative inline-flex items-center gap-1.5 mb-3">
          <h1 className="text-[20px] font-bold text-[#1a1d23] leading-tight">
            {pageTitle}
            {savedSearch && (
              <span className="ml-2 text-[14px] font-normal text-[#6b7280]">
                › {savedSearch.name}
              </span>
            )}
          </h1>

          {/* Chevron — opens saved-search dropdown */}
          <button
            onClick={() => setSearchDropdownOpen(o => !o)}
            className="w-5 h-5 flex items-center justify-center text-[#6b7280] hover:text-[#374151] cursor-pointer"
          >
            <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {searchDropdownOpen && (
            <>
              <div className="fixed inset-0 z-20" onClick={() => setSearchDropdownOpen(false)} />
              <div className="absolute top-full left-0 z-30 mt-1 w-64 bg-white rounded-lg shadow-lg ring-1 ring-[#e3e6ea] py-1 text-sm">
                {savedSearch ? (
                  <>
                    <div className="px-4 py-2 border-b border-[#f3f4f6]">
                      <p className="text-[11px] font-semibold text-[#9ca3af] uppercase tracking-wide mb-1">Saved Search</p>
                      <div className="flex items-center justify-between">
                        <span className="text-[13px] font-medium text-[#1a1d23] truncate">{savedSearch.name}</span>
                        <button
                          onClick={() => { setSavedSearch(null); setSearchDropdownOpen(false); }}
                          className="ml-2 text-[11px] text-red-400 hover:text-red-600 font-medium cursor-pointer flex-shrink-0"
                        >
                          Clear
                        </button>
                      </div>
                      <p className="text-[11px] text-[#9ca3af] mt-0.5">
                        {savedSearch.criterion.fieldLabel} {savedSearch.criterion.operatorLabel} {savedSearch.criterion.displayValue}
                      </p>
                    </div>
                    <button
                      onClick={() => setSearchDropdownOpen(false)}
                      className="w-full text-left px-4 py-2 text-[13px] text-[#6b7280] hover:bg-[#f9fafb]"
                    >
                      Close
                    </button>
                  </>
                ) : (
                  <div className="px-4 py-3 text-[13px] text-[#9ca3af] text-center">
                    No saved searches yet.<br />
                    <span className="text-[12px]">Use the + button to create one.</span>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* ── Filter bar / Selection bar ── */}
      <div className="border-t border-b border-[#e3e6ea] bg-white flex-shrink-0">
        {hasSelection ? (
          <div className="flex items-center gap-3 px-5 py-[10px]">
            <span className="text-[12.5px] text-[#1a1d23]">
              <strong>{selectedIds.size} Transaction{selectedIds.size > 1 ? 's' : ''}</strong> selected out of {totalRows}
            </span>
            <div className="h-4 w-px bg-[#e3e6ea]" />
            <button onClick={handleToggleAll} className="text-[12.5px] font-medium text-[#2563eb] hover:underline cursor-pointer">Select all</button>
            <button onClick={() => setSelectedIds(new Set())} className="text-[12.5px] font-medium text-[#2563eb] hover:underline cursor-pointer">Clear selection</button>
            <div className="h-4 w-px bg-[#e3e6ea]" />
            {bulkActions.map(a => (
              <button key={a.key}
                onClick={() => {
                  if (a.key === 'assign-business' || a.key === 'assign-banking') setShowBulkAssign(true);
                }}
                className="h-8 px-3 text-[12.5px] font-medium text-[#1a1d23] border border-[#e3e6ea] rounded-[6px] bg-white hover:bg-[#f3f4f6] cursor-pointer transition-colors">
                {a.label}
              </button>
            ))}
            <button className="h-8 px-3 text-[12.5px] font-medium text-[#1a1d23] border border-[#e3e6ea] rounded-[6px] bg-white hover:bg-[#f3f4f6] cursor-pointer transition-colors flex items-center gap-1">
              More
              <svg width="10" height="10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2 px-5 py-[10px]">
            {/* Global search */}
            <div className="relative flex items-center h-8 w-[180px] border border-[#e3e6ea] rounded-[6px] bg-white px-2.5 gap-1.5">
              <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="#9ca3af" strokeWidth="2.5" className="flex-shrink-0">
                <circle cx="11" cy="11" r="8" /><path strokeLinecap="round" d="M21 21l-4.35-4.35" />
              </svg>
              <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search"
                className="flex-1 text-[12.5px] text-[#1a1d23] placeholder:text-[#9ca3af] bg-transparent outline-none" />
            </div>

            <FilterDropdown label="Status"        options={STATUS_OPTIONS} value={statusFilter} onChange={setStatusFilter} />
            <FilterDropdown label="Ageing"         options={AGEING_OPTIONS} value={ageingFilter} onChange={setAgeingFilter} />
            <FilterDropdown label="Business Unit" options={BU_OPTIONS}     value={buFilter}     onChange={setBuFilter} />

            {/* Saved search badge */}
            {savedSearch && (
              <span className="inline-flex items-center gap-1.5 h-8 pl-2.5 pr-1.5 border border-brand-200 bg-brand-50 rounded-[6px] text-[12px] font-medium text-brand-700">
                {savedSearch.name}
                <button
                  onClick={() => setSavedSearch(null)}
                  className="flex items-center justify-center w-4 h-4 rounded-full hover:bg-brand-200 text-brand-500 cursor-pointer"
                >
                  ×
                </button>
              </span>
            )}

            {/* Single-criterion search builder */}
            <CriteriaSearch
              columns={enrichedCols}
              savedSearch={savedSearch}
              onSave={s => { setSavedSearch(s); setPage(1); }}
              onClear={() => setSavedSearch(null)}
              triggerLabel="+"
            />

            <div className="ml-auto flex items-center gap-1.5">
              <IconBtn title="Sort">
                <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 16V4m0 0L3 8m4-4l4 4M17 8v12m0 0l4-4m-4 4l-4-4" />
                </svg>
              </IconBtn>
              <IconBtn title="Refresh" onClick={() => setRefreshKey(k => k + 1)}>
                <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </IconBtn>
              <IconBtn title="More options">
                <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="5" r="1" fill="currentColor" />
                  <circle cx="12" cy="12" r="1" fill="currentColor" />
                  <circle cx="12" cy="19" r="1" fill="currentColor" />
                </svg>
              </IconBtn>
            </div>
          </div>
        )}
      </div>

      {/* ── Table ── */}
      <UiTable
        key={`${activeTab}-${refreshKey}`}
        transactions={sortedRows}
        columns={enrichedCols}
        onSelect={(_, idx) => setSelectedTxIndex(idx)}
        sortKey={sortKey}
        sortDir={sortDir}
        onSort={handleSort}
        page={page}
        pageSize={pageSize}
        totalPages={totalPages}
        totalResults={totalRows}
        onPageChange={setPage}
        onPageSizeChange={size => { setPageSize(size); setPage(1); }}
        loading={loading || configLoading}
        selectedIds={selectedIds}
        onToggleRow={handleToggleRow}
        onToggleAll={handleToggleAll}
      />

      {/* ── Detail panel ── */}
      <TransactionDetail
        transactions={sortedRows}
        selectedIndex={selectedTxIndex}
        onIndexChange={setSelectedTxIndex}
        onMutated={() => { setRefreshKey(k => k + 1); setSelectedTxIndex(null); }}
      />

      {/* ── Bulk assign modal ── */}
      {showBulkAssign && (() => {
        const selectedTxns = sortedRows.filter(r => selectedIds.has(r.taskId));
        if (!selectedTxns.length) return null;
        return (
          <AssignModal
            transaction={selectedTxns[0]}
            transactions={selectedTxns}
            isOpen={showBulkAssign}
            onClose={() => setShowBulkAssign(false)}
            onSuccess={() => { setShowBulkAssign(false); setSelectedIds(new Set()); setRefreshKey(k => k + 1); }}
          />
        );
      })()}
    </div>
  );
}
