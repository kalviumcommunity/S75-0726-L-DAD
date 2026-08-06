import { useEffect, useMemo, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import { dashboardApi, type RoutePerformanceItem } from '../../../services/api/dashboard.service';

// ─── KPI Card ──────────────────────────────────────────────────────────────────
const KpiCard = ({
  label, value, trend, trendColor, icon,
}: { label: string; value: string; trend: string; trendColor: string; icon: React.ReactNode }) => (
  <div className="rounded-lg border border-slate-200 bg-white px-5 py-4 shadow-sm">
    <div className="flex items-center gap-2 text-slate-400">
      {icon}
      <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</span>
    </div>
    <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
    <p className={`mt-1 text-xs font-medium ${trendColor}`}>{trend}</p>
  </div>
);

// ─── Risk Badge ────────────────────────────────────────────────────────────────
const RiskBadge = ({ level }: { level: string }) => {
  const map: Record<string, string> = {
    High:   'bg-red-50 text-red-600 border border-red-200',
    Medium: 'text-slate-600',
    Low:    'text-emerald-600',
  };
  if (level === 'High') {
    return <span className={`inline-flex rounded px-2 py-0.5 text-xs font-semibold ${map[level]}`}>{level}</span>;
  }
  return <span className={`text-xs font-medium ${map[level] ?? 'text-slate-500'}`}>{level}</span>;
};

// ─── Reliability bar ───────────────────────────────────────────────────────────
const ReliabilityBar = ({ value }: { value: number }) => {
  const color = value >= 85 ? 'bg-emerald-500' : value >= 70 ? 'bg-amber-400' : 'bg-red-500';
  return (
    <div className="flex items-center gap-2">
      <div className="h-2 w-20 rounded-full bg-slate-100 overflow-hidden">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${value}%` }} />
      </div>
      <span className={`text-xs font-semibold ${value >= 85 ? 'text-slate-700' : value >= 70 ? 'text-amber-600' : 'text-red-600'}`}>
        {value}%
      </span>
    </div>
  );
};

// ─── Mock data (Figma reference) ───────────────────────────────────────────────
const MOCK_CHART = [
  { route: 'LAX-ORD', hours: 42.5 },
  { route: 'IAH-EWR', hours: 36.8 },
  { route: 'SEA-JFK', hours: 31.2 },
  { route: 'BOS-CLT', hours: 24.6 },
  { route: 'ORD-MIA', hours: 19.3 },
];

const MOCK_ROUTES = [
  { id: 'R-101', origin: 'LAX', dest: 'ORD', transit: '42.5h', delayFreq: 34, reliability: 62, risk: 'High' },
  { id: 'R-102', origin: 'SEA', dest: 'JFK', transit: '54.2h', delayFreq: 21, reliability: 78, risk: 'Medium' },
  { id: 'R-103', origin: 'MIA', dest: 'DFW', transit: '31.8h', delayFreq:  8, reliability: 94, risk: 'Low' },
  { id: 'R-104', origin: 'SFO', dest: 'ATL', transit: '48.1h', delayFreq: 12, reliability: 89, risk: 'Low' },
  { id: 'R-105', origin: 'PHX', dest: 'DEN', transit: '22.4h', delayFreq:  5, reliability: 96, risk: 'Low' },
  { id: 'R-106', origin: 'BOS', dest: 'CLT', transit: '29.7h', delayFreq: 28, reliability: 71, risk: 'Medium' },
  { id: 'R-107', origin: 'IAH', dest: 'EWR', transit: '45.3h', delayFreq: 41, reliability: 58, risk: 'High' },
];

const RoutePerformancePage = () => {
  const [routes, setRoutes] = useState<RoutePerformanceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('Last 7 Days');
  const [region, setRegion] = useState('All Regions');
  const [filterText, setFilterText] = useState('');
  const [page, setPage] = useState(1);
  const perPage = 7;

  useEffect(() => {
    dashboardApi.getDeliveryPerformanceByRoute()
      .then(setRoutes)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Build chart data from live routes or mock
  const chartData = useMemo(() => {
    if (routes.length > 0) {
      return routes
        .sort((a, b) => b.averageDeliveryHours - a.averageDeliveryHours)
        .slice(0, 5)
        .map((r) => ({ route: r.route, hours: parseFloat(r.averageDeliveryHours.toFixed(1)) }));
    }
    return MOCK_CHART;
  }, [routes]);

  // Build table data from live routes or mock
  const tableData = useMemo(() => {
    if (routes.length > 0) {
      return routes.map((r, i) => ({
        id: `R-${101 + i}`,
        origin: r.origin,
        dest: r.destination,
        transit: `${r.averageDeliveryHours.toFixed(1)}h`,
        delayFreq: Math.round(((r.delayedShipments) / Math.max(r.shipmentCount, 1)) * 100),
        reliability: Math.round(r.onTimeRate),
        risk: r.onTimeRate >= 85 ? 'Low' : r.onTimeRate >= 70 ? 'Medium' : 'High',
      }));
    }
    return MOCK_ROUTES;
  }, [routes]);

  const filtered = tableData.filter(
    (r) => !filterText || r.id.toLowerCase().includes(filterText.toLowerCase())
      || r.origin.toLowerCase().includes(filterText.toLowerCase())
      || r.dest.toLowerCase().includes(filterText.toLowerCase()),
  );

  const totalPages = Math.ceil(filtered.length / perPage);
  const paged = filtered.slice((page - 1) * perPage, page * perPage);

  // KPIs
  const avgDelay  = routes.length ? (routes.reduce((s, r) => s + r.averageDeliveryHours, 0) / routes.length).toFixed(1) : '4.2';
  const onTimeAvg = routes.length ? (routes.reduce((s, r) => s + r.onTimeRate, 0) / routes.length).toFixed(1) : '84.6';
  const highRisk  = tableData.filter((r) => r.risk === 'High').length || 12;
  const netEff    = routes.length ? Math.min(100, parseFloat(onTimeAvg) * 1.08).toFixed(1) : '91.2';

  return (
    <div className="space-y-5">
      {/* Filter bar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm">
          <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <select value={period} onChange={(e) => setPeriod(e.target.value)} className="bg-transparent text-slate-700 text-sm outline-none">
            {['Last 7 Days', 'Last 30 Days', 'Last 90 Days'].map((o) => <option key={o}>{o}</option>)}
          </select>
        </div>
        <div className="flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm">
          <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <circle cx="12" cy="12" r="10" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3" />
          </svg>
          <select value={region} onChange={(e) => setRegion(e.target.value)} className="bg-transparent text-slate-700 text-sm outline-none">
            {['All Regions', 'North America', 'Europe', 'Asia Pacific'].map((o) => <option key={o}>{o}</option>)}
          </select>
        </div>
        <div className="ml-auto flex gap-2">
          <button className="flex items-center gap-2 rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Export Report
          </button>
          <button className="flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707L13 13.414V19a1 1 0 01-.553.894l-4 2A1 1 0 017 21v-7.586L3.293 6.707A1 1 0 013 6V4z" />
            </svg>
            Apply Filters
          </button>
        </div>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <KpiCard label="Avg. Network Delay" value={`${avgDelay}h`} trend="↓ -12%" trendColor="text-emerald-600"
          icon={<svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
        />
        <KpiCard label="On-Time Reliability" value={`${onTimeAvg}%`} trend="↑ +2.4%" trendColor="text-emerald-600"
          icon={<svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
        />
        <KpiCard label="High Risk Routes" value={String(highRisk)} trend="↑ +3" trendColor="text-red-500"
          icon={<svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" /></svg>}
        />
        <KpiCard label="Network Efficiency" value={netEff} trend="↑ +0.8%" trendColor="text-emerald-600"
          icon={<svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>}
        />
      </div>

      {/* Chart + Legend */}
      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Top 5 Delayed Routes</h3>
              <p className="text-xs text-slate-500 mt-0.5">Average delay duration in hours per transit event</p>
            </div>
            <span className="rounded bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600">Real-time data</span>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="route" width={72} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(val: any) => [`${val}h`, 'Avg Delay']}
                  contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12 }}
                  cursor={{ fill: '#f8fafc' }}
                />
                <Bar dataKey="hours" radius={[0, 4, 4, 0]}>
                  {chartData.map((_, i) => <Cell key={i} fill="#2563EB" />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-blue-600" />
            <span className="text-xs text-slate-500">Avg Delay (Hrs)</span>
          </div>
        </div>

        {/* Legend & Insight */}
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-900">Legend &amp; Insight</h3>
          <p className="mt-0.5 text-xs text-slate-500">Network scoring benchmarks</p>

          <div className="mt-4 rounded-md border border-slate-200 p-3">
            <div className="flex items-center gap-2 mb-2">
              <span className="h-2 w-2 rounded-full bg-blue-500" />
              <span className="text-xs font-semibold text-slate-700">Score Interpretation</span>
            </div>
            {[
              { range: '85 – 100%', label: 'Optimal', dot: 'bg-emerald-500' },
              { range: '70 – 84%', label: 'Monitoring', dot: 'bg-amber-400' },
              { range: '0 – 69%',  label: 'Critical Risk', dot: 'bg-red-500' },
            ].map((r) => (
              <div key={r.range} className="flex items-center justify-between py-1">
                <div className="flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-full ${r.dot}`} />
                  <span className="text-xs text-slate-600">{r.range}</span>
                </div>
                <span className="text-xs font-medium text-slate-700">{r.label}</span>
              </div>
            ))}
          </div>

          <div className="mt-4">
            <p className="text-xs font-semibold text-slate-700">Operational Action</p>
            <p className="mt-1 text-xs text-slate-500 leading-relaxed">
              Routes flagged as <span className="font-semibold text-red-600">HIGH RISK</span> require immediate carrier performance reviews or route re-optimization to avoid cascading network delays.
            </p>
            <button className="mt-2 text-xs font-semibold text-blue-600 hover:text-blue-700">View Optimization Guide</button>
          </div>
        </div>
      </div>

      {/* Route table */}
      <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="flex items-start justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Comprehensive Route Analysis</h3>
            <p className="mt-0.5 text-xs text-slate-500">Detailed reliability and efficiency breakdown per transit corridor</p>
          </div>
          <div className="relative">
            <svg className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
            </svg>
            <input
              value={filterText}
              onChange={(e) => { setFilterText(e.target.value); setPage(1); }}
              placeholder="Filter by ID..."
              className="rounded-md border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs outline-none focus:border-blue-300 focus:bg-white"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                {['Route ID', 'Origin – Destination', 'Avg. Transit', 'Delay Freq.', 'Reliability Score', 'Risk Level'].map((h) => (
                  <th key={h} className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={6} className="px-5 py-8 text-center text-sm text-slate-400">Loading…</td></tr>
              ) : paged.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3 font-semibold text-blue-600">{r.id}</td>
                  <td className="px-5 py-3 text-slate-700">{r.origin} &nbsp;→&nbsp; {r.dest}</td>
                  <td className="px-5 py-3 font-medium text-slate-900">{r.transit}</td>
                  <td className="px-5 py-3">
                    <span className={`font-semibold ${r.delayFreq > 25 ? 'text-red-500' : 'text-slate-700'}`}>{r.delayFreq}%</span>
                  </td>
                  <td className="px-5 py-3"><ReliabilityBar value={r.reliability} /></td>
                  <td className="px-5 py-3"><RiskBadge level={r.risk} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3">
          <p className="text-xs text-slate-500">Showing {(page - 1) * perPage + 1}–{Math.min(page * perPage, filtered.length)} of {filtered.length} total active routes</p>
          <div className="flex gap-2">
            <button
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
              className="rounded-md border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              onClick={() => setPage(Math.min(totalPages, page + 1))}
              disabled={page >= totalPages}
              className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-40"
            >
              Next Page
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoutePerformancePage;
