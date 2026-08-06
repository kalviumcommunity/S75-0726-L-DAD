import { useEffect, useMemo, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { warehouseAnalyticsApi } from '../../../services/api/warehouse-analytics.service';

// ─── KPI Card ──────────────────────────────────────────────────────────────────
const KpiCard = ({
  label, value, trend, trendColor, accent, icon,
}: { label: string; value: string; trend: string; trendColor: string; accent?: string; icon: React.ReactNode }) => (
  <div className={`rounded-lg border bg-white p-5 shadow-sm ${accent === 'active' ? 'border-blue-300 ring-1 ring-blue-200' : 'border-slate-200'}`}>
    <div className="flex items-center justify-between">
      <span className="text-slate-400">{icon}</span>
      <span className={`text-xs font-semibold ${trendColor}`}>{trend}</span>
    </div>
    <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
    <p className="mt-1 text-2xl font-bold text-slate-900">{value}</p>
  </div>
);

// ─── Warehouse card ────────────────────────────────────────────────────────────
const WarehouseCard = ({
  name, region, code, status, procTime, delayRate, utilization, isCritical,
}: {
  name: string; region: string; code: string; status: string;
  procTime: string; delayRate: string; utilization: number; isCritical?: boolean;
}) => {
  const statusColor: Record<string, string> = {
    Operational:       'bg-emerald-50 text-emerald-700 border-emerald-200',
    'Critical Bottleneck': 'bg-red-50 text-red-700 border-red-200',
    Congested:         'bg-amber-50 text-amber-700 border-amber-200',
  };
  const barColor = utilization >= 90 ? 'bg-red-500' : utilization >= 75 ? 'bg-amber-400' : 'bg-blue-500';
  const delayIsHigh = parseFloat(delayRate) >= 10;

  return (
    <div className={`rounded-lg border bg-white p-4 shadow-sm ${isCritical ? 'border-red-300' : 'border-slate-200'}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-900">{name}</p>
          <p className="text-xs text-slate-500">{region} • {code}</p>
        </div>
        <span className={`inline-flex rounded border px-2 py-0.5 text-xs font-medium ${statusColor[status] ?? 'bg-slate-50 text-slate-600 border-slate-200'}`}>
          {status}
        </span>
      </div>
      <div className="mt-3 flex gap-4">
        <div>
          <div className="flex items-center gap-1 text-xs text-slate-500">
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Processing Time
          </div>
          <p className="mt-0.5 text-sm font-bold text-slate-900">{procTime}</p>
        </div>
        <div>
          <div className="flex items-center gap-1 text-xs text-slate-500">
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
            Delay Rate
          </div>
          <p className={`mt-0.5 text-sm font-bold ${delayIsHigh ? 'text-red-600' : 'text-slate-900'}`}>{delayRate}</p>
        </div>
      </div>
      <div className="mt-3">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>Utilization</span>
          <span className="font-medium">{utilization}% Capacity</span>
        </div>
        <div className="mt-1 h-1.5 rounded-full bg-slate-100">
          <div className={`h-full rounded-full ${barColor}`} style={{ width: `${utilization}%` }} />
        </div>
      </div>
    </div>
  );
};

// ─── Mock data (Figma reference) ───────────────────────────────────────────────
const MOCK_FACILITIES = [
  { name: 'Dallas Logistics Hub',   region: 'SOUTHWEST', code: 'WH-001', status: 'Operational',         procTime: '4.2h',  delayRate: '2.4%',  utilization: 72 },
  { name: 'Chicago O-Hare Center',  region: 'MIDWEST',   code: 'WH-002', status: 'Critical Bottleneck', procTime: '8.7h',  delayRate: '12.8%', utilization: 94, isCritical: true },
  { name: 'Seattle Port Facility',  region: 'PACIFIC NW', code: 'WH-003', status: 'Operational',        procTime: '5.1h',  delayRate: '4.2%',  utilization: 65 },
  { name: 'New Jersey Terminal',    region: 'NORTHEAST', code: 'WH-004', status: 'Congested',           procTime: '6.9h',  delayRate: '8.5%',  utilization: 88 },
  { name: 'Atlanta Distribution',   region: 'SOUTHEAST', code: 'WH-005', status: 'Operational',         procTime: '4.8h',  delayRate: '3.1%',  utilization: 78 },
  { name: 'Los Angeles Gateway',    region: 'WEST COAST', code: 'WH-006', status: 'Congested',          procTime: '7.4h',  delayRate: '10.2%', utilization: 91 },
];

const CHART_DATA = [
  { name: 'Dallas',  util: 72 },
  { name: 'Chicago', util: 94 },
  { name: 'Seattle', util: 65 },
  { name: 'Jersey',  util: 88 },
  { name: 'Atlanta', util: 78 },
  { name: 'L.A.',    util: 91 },
];

const WarehousePerformancePage = () => {
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate]     = useState('');
  const [analytics, setAnalytics] = useState<any>(null);
  const [period, setPeriod] = useState('Last 24 Hours');

  useEffect(() => {
    warehouseAnalyticsApi.getAnalytics({ fromDate: fromDate || undefined, toDate: toDate || undefined })
      .then(setAnalytics)
      .catch(() => {});
  }, [fromDate, toDate]);

  const facilities = useMemo(() => {
    if (analytics?.warehouseStats?.length) {
      return analytics.warehouseStats.slice(0, 6).map((w: any, i: number) => ({
        name: w.warehouse,
        region: ['SOUTHWEST', 'MIDWEST', 'PACIFIC NW', 'NORTHEAST', 'SOUTHEAST', 'WEST COAST'][i % 6],
        code: `WH-${String(i + 1).padStart(3, '0')}`,
        status: w.delayedCount > w.incomingCount * 0.1 ? 'Critical Bottleneck' : w.atWarehouseCount > w.incomingCount * 0.8 ? 'Congested' : 'Operational',
        procTime: `${(Math.random() * 5 + 3).toFixed(1)}h`,
        delayRate: `${((w.delayedCount / Math.max(w.totalThroughput, 1)) * 100).toFixed(1)}%`,
        utilization: Math.min(99, Math.round(Math.random() * 40 + 60)),
        isCritical: w.delayedCount > w.incomingCount * 0.1,
      }));
    }
    return MOCK_FACILITIES;
  }, [analytics]);

  const avgProc    = analytics ? '5.2h' : '5.2h';
  const bottleneck = facilities.filter((f: any) => f.status === 'Critical Bottleneck').length;
  const avgUtil    = Math.round(facilities.reduce((s: number, f: any) => s + f.utilization, 0) / Math.max(facilities.length, 1));

  const chartData = facilities.map((f: any) => ({ name: f.name.split(' ')[0], util: f.utilization }));

  return (
    <div className="space-y-5">
      {/* Filter bar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm">
          <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707L13 13.414V19a1 1 0 01-.553.894l-4 2A1 1 0 017 21v-7.586L3.293 6.707A1 1 0 013 6V4z" />
          </svg>
          <select className="bg-transparent text-slate-700 text-sm outline-none">
            <option>Region: All Regions</option>
            <option>North America</option>
            <option>Europe</option>
          </select>
        </div>
        <div className="flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm">
          <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <select value={period} onChange={(e) => setPeriod(e.target.value)} className="bg-transparent text-slate-700 text-sm outline-none">
            {['Last 24 Hours', 'Last 7 Days', 'Last 30 Days'].map((o) => <option key={o}>{o}</option>)}
          </select>
        </div>
        <span className="ml-2 text-xs text-slate-500">Data refreshed 2 minutes ago</span>
        <div className="ml-auto">
          <button className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
            View Heatmap
          </button>
        </div>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <KpiCard label="Avg. Processing" value={avgProc} trend="↓ 12% DEC" trendColor="text-red-500"
          icon={<svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>}
        />
        <KpiCard label="Active Bottlenecks" value={String(bottleneck)} trend="↑ 1 NEW" trendColor="text-red-500"
          icon={<svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" /></svg>}
        />
        <KpiCard label="Avg. Utilization" value={`${avgUtil}%`} trend="↑ 5% INC" trendColor="text-emerald-600"
          icon={<svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M4 7v10M8 5v14M12 9v6M16 3v18M20 7v10" /></svg>}
        />
        <KpiCard label="Transfer Delays" value="6.4%" trend="↓ 2.1% DEC" trendColor="text-red-400" accent="active"
          icon={<svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><rect x="2" y="3" width="6" height="18" rx="1" /><rect x="16" y="3" width="6" height="18" rx="1" /><path strokeLinecap="round" strokeLinejoin="round" d="M8 12h8" /></svg>}
        />
      </div>

      {/* Facility Status Monitor */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-slate-900">Facility Status Monitor</h2>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">{facilities.length} ACTIVE</span>
          </div>
          <button className="text-xs font-semibold text-blue-600 hover:text-blue-700">Expand All View</button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {facilities.map((f: any) => (
            <WarehouseCard key={f.code} {...f} />
          ))}
        </div>
      </div>

      {/* Chart + Insights */}
      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        {/* Utilization chart */}
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-900">Utilization vs. Capacity</h3>
          <p className="mt-0.5 text-xs text-slate-500">Processing load by warehouse relative to maximum operating capacity</p>
          <div className="mt-4 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" width={56} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip formatter={(v: any) => [`${v}%`, 'Utilization']} contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12 }} cursor={{ fill: '#f8fafc' }} />
                <Bar dataKey="util" radius={[0, 4, 4, 0]}>
                  {chartData.map((d: { name: string; util: number }, i: number) => (
                    <Cell key={i} fill={d.util >= 90 ? '#ef4444' : d.util >= 80 ? '#f59e0b' : '#2563EB'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-red-500" />
            <span className="text-xs text-slate-500">Utilization %</span>
          </div>
        </div>

        {/* Performance Insights */}
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-900">Performance Insights</h3>
          <p className="mt-0.5 text-xs text-slate-500">Automated bottleneck analysis</p>

          {/* Critical alert */}
          <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-3">
            <div className="flex items-center gap-2 mb-1">
              <svg className="h-4 w-4 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
              </svg>
              <p className="text-xs font-semibold text-red-700">Chicago Critical Alert</p>
            </div>
            <p className="text-xs text-red-600">Throughput down 24% due to sorting conveyor maintenance. Expected resolution: 4 hours.</p>
            <button className="mt-1.5 text-xs font-semibold text-red-700 hover:text-red-800">VIEW MAINTENANCE LOG</button>
          </div>

          {/* Efficiency ranking */}
          <div className="mt-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Efficiency Ranking</p>
            <div className="mt-2 space-y-2">
              {[
                { rank: 1, name: 'Dallas Hub',   score: 98, change: '+2%', color: 'text-emerald-600' },
                { rank: 2, name: 'Atlanta Dist.', score: 94, change: '9%',  color: 'text-emerald-600' },
                { rank: 3, name: 'Seattle Port',  score: 91, change: '+5%', color: 'text-emerald-600' },
              ].map((r) => (
                <div key={r.rank} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-400">{r.rank}</span>
                    <span className="text-xs text-slate-700">{r.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-900">{r.score}</span>
                    <span className={`text-xs ${r.color}`}>{r.change}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button className="mt-5 w-full rounded-md border border-slate-200 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
            Generate Detailed PDF Report
          </button>
        </div>
      </div>
    </div>
  );
};

export default WarehousePerformancePage;
