import { useEffect, useState } from 'react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { CreditCardCheck, CheckCircle, AlertCircle, Clock } from '@untitledui/icons';
import Header from '../Header';
import { getDashboardMetrics } from '../../services/mockApi';

const fmt = (n: number) =>
  new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', notation: 'compact', maximumFractionDigits: 1 }).format(n);

const STATUS_COLORS: Record<string, string> = {
  UNMATCHED: '#f97316', ALLOCATED: '#3b82f6', IN_PROGRESS: '#8b5cf6', RESOLVED: '#22c55e', SPLIT: '#6366f1',
};
const TYPE_COLORS = ['#155eef', '#06b6d4', '#f59e0b', '#f43f5e'];

interface MetricCardProps {
  label: string;
  value: string | number;
  sub?: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}

function MetricCard({ label, value, sub, icon: Icon, color }: MetricCardProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm font-medium text-gray-500">{label}</p>
        <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${color}`}>
          <Icon className="w-4.5 h-4.5" />
        </div>
      </div>
      <p className="text-2xl font-semibold text-gray-900">{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  );
}

export default function AdminDashboard() {
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { getDashboardMetrics().then(setMetrics).finally(() => setLoading(false)); }, []);

  if (loading) return (
    <div className="flex flex-col h-full">
      <Header title="Dashboard" subtitle="Operational overview and analytics" />
      <div className="flex-1 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-brand-600 border-t-transparent rounded-full animate-spin" />
      </div>
    </div>
  );

  const { byStatus = {}, byType = [], totalTransactions = 0, avgResolutionDays = 0, last7Days = [] } = metrics || {};

  const statusData = Object.entries(byStatus).map(([name, value]) => ({
    name, value, fill: STATUS_COLORS[name] ?? '#9ca3af',
  }));
  const displayLabel: Record<string, string> = {
    UNMATCHED: 'Unmatched', ALLOCATED: 'Allocated', IN_PROGRESS: 'In Progress', RESOLVED: 'Resolved', SPLIT: 'Split',
  };

  return (
    <div className="flex flex-col h-full">
      <Header title="Dashboard" subtitle="Operational overview and analytics" />

      <div className="flex-1 overflow-y-auto px-8 py-6 space-y-6">
        <div className="grid grid-cols-4 gap-5">
          <MetricCard label="Total Transactions" value={totalTransactions}         icon={CreditCardCheck} color="bg-brand-50 text-brand-600"   sub="All types combined" />
          <MetricCard label="Unmatched"          value={byStatus.UNMATCHED || 0}   icon={AlertCircle}     color="bg-orange-50 text-orange-500" sub="Awaiting allocation" />
          <MetricCard label="Resolved"           value={byStatus.RESOLVED || 0}    icon={CheckCircle}     color="bg-green-50 text-green-600"   sub="Successfully closed" />
          <MetricCard label="Avg. Resolution"    value={`${avgResolutionDays}d`}   icon={Clock}           color="bg-purple-50 text-purple-600" sub="Average days to resolve" />
        </div>

        <div className="grid grid-cols-3 gap-5">
          <div className="col-span-2 bg-white rounded-xl border border-gray-200 p-5">
            <p className="text-sm font-semibold text-gray-900 mb-4">Transactions by Status</p>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={statusData} margin={{ top: 4, right: 8, bottom: 4, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} tickFormatter={(k: string) => displayLabel[k] ?? k} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v: any, n: string) => [v, displayLabel[n] ?? n]} />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {statusData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <p className="text-sm font-semibold text-gray-900 mb-4">Transaction Types</p>
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={byType} dataKey="count" nameKey="type" cx="50%" cy="50%" outerRadius={70}
                  label={({ type, percent }: any) => `${type} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                  {byType.map((_: any, i: number) => <Cell key={i} fill={TYPE_COLORS[i % TYPE_COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v: any, n: string) => [v, n]} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2 justify-center">
              {byType.map((d: any, i: number) => (
                <span key={d.type} className="flex items-center gap-1 text-xs text-gray-500">
                  <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: TYPE_COLORS[i % TYPE_COLORS.length] }} />
                  {d.type}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="text-sm font-semibold text-gray-900 mb-4">Transaction Volume – Last 7 Days</p>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={last7Days} margin={{ top: 4, right: 8, bottom: 4, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={(d: string) => d.slice(5)} />
              <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke="#155eef" strokeWidth={2} dot={{ r: 4, fill: '#155eef' }} name="Transactions" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="grid grid-cols-3 gap-5">
          {statusData.map(s => (
            <div key={s.name} className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: `${s.fill}20` }}>
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: s.fill }} />
              </div>
              <div>
                <p className="text-xl font-semibold text-gray-900">{String(s.value)}</p>
                <p className="text-xs text-gray-500">{displayLabel[s.name] ?? s.name}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
