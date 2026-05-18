import React, { useEffect, useState, useCallback } from 'react';
import { SearchLg, CheckCircle, Clock, UserPlus01, ArrowRight, GitBranch01, MessageTextCircle01, AlertCircle } from '../ui/Icons';
import Header from '../Header';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../ui/Table';
import { getAuditTrail } from '../../services/mockApi';
import type { AuditEntry } from '../../types';

const ACTION_ICON: Record<string, React.ComponentType<{ className?: string }>> = {
  CREATED: CheckCircle, ALLOCATED: UserPlus01, IN_PROGRESS: Clock,
  RESOLVED: CheckCircle, SPLIT: GitBranch01, SPLIT_CREATED: GitBranch01,
  REASSIGNED: ArrowRight, COMMENT: MessageTextCircle01, COMMENT_ADDED: MessageTextCircle01,
};
const ACTION_COLOR: Record<string, string> = {
  CREATED: 'text-gray-400 bg-gray-50', ALLOCATED: 'text-brand-600 bg-brand-50',
  IN_PROGRESS: 'text-yellow-600 bg-yellow-50', RESOLVED: 'text-green-600 bg-green-50',
  SPLIT: 'text-indigo-600 bg-indigo-50', SPLIT_CREATED: 'text-indigo-400 bg-indigo-50',
  REASSIGNED: 'text-orange-600 bg-orange-50', COMMENT: 'text-gray-500 bg-gray-50', COMMENT_ADDED: 'text-gray-500 bg-gray-50',
};
const ACTION_DISPLAY: Record<string, string> = {
  CREATED: 'Created', ALLOCATED: 'Allocated', IN_PROGRESS: 'In Progress', RESOLVED: 'Resolved',
  SPLIT: 'Split', SPLIT_CREATED: 'Sub-tx Created', REASSIGNED: 'Reassigned',
  COMMENT: 'Comment', COMMENT_ADDED: 'Comment Added',
};
const ALL_ACTIONS = Object.keys(ACTION_DISPLAY);
const LIMIT = 15;

export default function AuditTrail() {
  const [entries, setEntries]     = useState<AuditEntry[]>([]);
  const [total, setTotal]         = useState(0);
  const [page, setPage]           = useState(1);
  const [search, setSearch]       = useState('');
  const [action, setAction]       = useState('');
  const [dateFrom, setDateFrom]   = useState('');
  const [dateTo, setDateTo]       = useState('');
  const [loading, setLoading]     = useState(false);
  const [refreshKey]              = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAuditTrail({ page, limit: LIMIT, search, action, dateFrom, dateTo });
      setEntries(res.data); setTotal(res.total);
    } finally { setLoading(false); }
  }, [page, search, action, dateFrom, dateTo, refreshKey]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { setPage(1); }, [search, action, dateFrom, dateTo]);

  const totalPages = Math.ceil(total / LIMIT) || 1;

  return (
    <div className="flex flex-col h-full">
      <Header title="Audit Trail" subtitle="Complete immutable history of all transaction actions" />

      <div className="flex-1 overflow-y-auto px-8 py-6">
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          {/* Filters */}
          <div className="px-6 py-4 border-b border-gray-200 flex items-center gap-3 flex-wrap">
            <div className="relative flex-1 min-w-48">
              <SearchLg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              <Input
                value={search}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
                placeholder="Search by transaction, user, or details…"
                className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <Select
              value={action}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setAction(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 min-w-36"
            >
              <option value="">All Actions</option>
              {ALL_ACTIONS.map(a => <option key={a} value={a}>{ACTION_DISPLAY[a]}</option>)}
            </Select>
            <Input
              type="date"
              value={dateFrom}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setDateFrom(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            <span className="text-sm text-gray-400">→</span>
            <Input
              type="date"
              value={dateTo}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setDateTo(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            {(search || action || dateFrom || dateTo) && (
              <Button onPress={() => { setSearch(''); setAction(''); setDateFrom(''); setDateTo(''); }} variant="ghost" className="text-sm text-gray-500 border-0">
                Clear filters
              </Button>
            )}
            <span className="ml-auto text-sm font-medium text-gray-500">{total} entries</span>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <Table className="w-full text-sm">
              <TableHeader>
                <TableRow className="border-b border-gray-200 bg-gray-50">
                  {['Action', 'Transaction', 'User', 'Timestamp', 'Details'].map(h => (
                    <TableHead key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide whitespace-nowrap">{h}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-gray-100">
                {loading ? (
                  <TableRow><TableCell colSpan={5} className="px-6 py-12 text-center text-sm text-gray-400">Loading audit trail…</TableCell></TableRow>
                ) : entries.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center gap-2">
                        <AlertCircle className="w-8 h-8 text-gray-300" />
                        <p className="text-sm text-gray-400">No audit entries found</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : entries.map((e, i) => {
                  const Icon  = ACTION_ICON[e.action] ?? CheckCircle;
                  const color = ACTION_COLOR[e.action] ?? 'text-gray-400 bg-gray-50';
                  return (
                    <TableRow key={e.id ?? i} className="hover:bg-gray-50 transition-colors">
                      <TableCell className="px-4 py-3.5">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${color}`}>
                          <Icon className="w-3.5 h-3.5" />
                          {ACTION_DISPLAY[e.action] ?? e.action}
                        </span>
                      </TableCell>
                      <TableCell className="px-4 py-3.5">
                        <p className="font-semibold text-brand-700 text-xs">{(e as any).taskId}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{(e as any).transactionId} · {(e as any).transactionType}</p>
                      </TableCell>
                      <TableCell className="px-4 py-3.5">
                        <p className="text-sm font-medium text-gray-800">{e.userName}</p>
                        <p className="text-xs text-gray-400 font-mono">{e.userId}</p>
                      </TableCell>
                      <TableCell className="px-4 py-3.5 whitespace-nowrap">
                        <p className="text-sm text-gray-700">{new Date(e.timestamp).toLocaleDateString()}</p>
                        <p className="text-xs text-gray-400">{new Date(e.timestamp).toLocaleTimeString()}</p>
                      </TableCell>
                      <TableCell className="px-4 py-3.5 max-w-xs">
                        <p className="text-sm text-gray-600 truncate" title={e.details}>{e.details ?? '—'}</p>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          <div className="px-6 py-3.5 border-t border-gray-200 flex items-center justify-between">
            <p className="text-sm text-gray-600">
              Page <span className="font-medium">{page}</span> of <span className="font-medium">{totalPages}</span>{' '}
              · <span className="font-medium">{total}</span> total entries
            </p>
            <div className="flex items-center gap-2">
              <Button isDisabled={page === 1} onPress={() => setPage(p => p - 1)} className="px-3.5 py-2 text-sm text-gray-600 disabled:opacity-40">
                Previous
              </Button>
              <div className="flex gap-1">
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                  const p = Math.max(1, Math.min(totalPages - 4, page - 2)) + i;
                  return (
                    <Button key={p} onPress={() => setPage(p)}
                      className={`w-9 h-9 text-sm font-medium rounded-lg ${p === page ? 'bg-brand-50 text-brand-600 border border-brand-200' : 'text-gray-600 hover:bg-gray-100'}`}>
                      {p}
                    </Button>
                  );
                })}
              </div>
              <Button isDisabled={page === totalPages} onPress={() => setPage(p => p + 1)} className="px-3.5 py-2 text-sm text-gray-600 disabled:opacity-40">
                Next
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
