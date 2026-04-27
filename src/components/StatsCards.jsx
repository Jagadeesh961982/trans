import { ArrowUp, ArrowDown, CreditCardCheck, AlertCircle, CheckCircle, Activity, Clock } from '@untitledui/icons';

function StatCard({ label, value, sub, icon: Icon, iconBg, trend, trendUp }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">{label}</p>
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${iconBg}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
      <div>
        <p className="text-2xl font-semibold text-gray-900">{value}</p>
        {trend && (
          <div className={`flex items-center gap-1 mt-1 text-sm font-medium ${trendUp ? 'text-green-600' : 'text-orange-500'}`}>
            {trendUp ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
            {trend}
            <span className="text-gray-500 font-normal ml-0.5">{sub}</span>
          </div>
        )}
      </div>
    </div>
  );
}

export default function StatsCards({ transactions }) {
  const total      = transactions.length;
  const unmatched  = transactions.filter(t => t.workflowStatus === 'UNMATCHED').length;
  const inProgress = transactions.filter(t => ['ALLOCATED', 'IN_PROGRESS'].includes(t.workflowStatus)).length;
  const resolved   = transactions.filter(t => t.workflowStatus === 'RESOLVED').length;

  return (
    <div className="grid grid-cols-4 gap-5">
      <StatCard label="Total Transactions" value={total}      icon={CreditCardCheck} iconBg="bg-brand-50 text-brand-600"    trend="All types" trendUp={true}  sub="" />
      <StatCard label="Unmatched"          value={unmatched}  icon={AlertCircle}     iconBg="bg-orange-50 text-orange-500"  trend={unmatched > 0 ? 'Action needed' : 'Clear'} trendUp={false} sub="" />
      <StatCard label="In Progress"        value={inProgress} icon={Clock}         iconBg="bg-blue-50 text-blue-600"      trend="Active"    trendUp={true}  sub="in pipeline" />
      <StatCard label="Resolved"           value={resolved}   icon={CheckCircle}     iconBg="bg-green-50 text-green-600"    trend="100%"      trendUp={true}  sub="success rate" />
    </div>
  );
}
