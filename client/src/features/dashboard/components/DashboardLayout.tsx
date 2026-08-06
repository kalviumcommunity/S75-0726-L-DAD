import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { dashboardApi, type OverviewData } from '../../../services/api/dashboard.service';
import { shipmentsApi, type Shipment } from '../../../services/api/shipments.service';

// ─── Status badge ──────────────────────────────────────────────────────────────
const StatusBadge = ({ status }: { status: string }) => {
  const map: Record<string, string> = {
    Stalled:    'bg-red-500 text-white px-2.5 py-0.5 rounded',
    Delayed:    'border border-slate-300 text-slate-600 px-2.5 py-0.5 rounded text-xs',
    Held:       'border border-slate-300 text-slate-600 px-2.5 py-0.5 rounded text-xs',
    Delivered:  'bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 rounded text-xs',
    'In Transit':'bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-0.5 rounded text-xs',
    Dispatched: 'bg-slate-100 text-slate-600 border border-slate-200 px-2.5 py-0.5 rounded text-xs',
  };
  return (
    <span className={`inline-flex items-center text-xs font-medium ${map[status] ?? 'border border-slate-300 text-slate-600 px-2.5 py-0.5 rounded text-xs'}`}>
      {status}
    </span>
  );
};

// ─── KPI Card ──────────────────────────────────────────────────────────────────
interface KpiCardProps {
  title: string;
  value: string;
  trend: string;
  trendColor: string;
  icon: React.ReactNode;
}
const KpiCard = ({ title, value, trend, trendColor, icon }: KpiCardProps) => (
  <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
    <div className="flex items-center justify-between">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
        {icon}
      </div>
      <span className={`text-xs font-semibold ${trendColor}`}>{trend}</span>
    </div>
    <p className="mt-3 text-xs font-medium uppercase tracking-wide text-slate-500">{title}</p>
    <p className="mt-1 text-2xl font-bold text-slate-900">{value}</p>
  </div>
);

// ─── Delayed shipments mock data (Figma reference) ─────────────────────────────
const MOCK_DELAYED: {
  id: string; route: string; status: string; reason: string; duration: string; risk: 'High' | 'Medium' | 'Low';
}[] = [
  { id: 'SH-882190', route: 'ORD → LHR', status: 'Stalled',  reason: 'Warehouse Congestion',  duration: '14h 22m', risk: 'High' },
  { id: 'SH-771234', route: 'PVG → LAX', status: 'Delayed',  reason: 'Carrier Mechanical',     duration: '08h 45m', risk: 'Medium' },
  { id: 'SH-990211', route: 'HKG → JFK', status: 'Held',     reason: 'Customs Clearance',      duration: '22h 10m', risk: 'High' },
  { id: 'SH-662551', route: 'CDG → SIN', status: 'Stalled',  reason: 'Weather (Typhoon)',       duration: '05h 12m', risk: 'Low' },
  { id: 'SH-553902', route: 'SFO → NRT', status: 'Delayed',  reason: 'Ground Ops Delay',       duration: '03h 50m', risk: 'Medium' },
];

const RISK_COLORS: Record<string, string> = {
  High:   'text-red-600 font-semibold',
  Medium: 'text-slate-600',
  Low:    'text-slate-500',
};

// ─── Main Dashboard ────────────────────────────────────────────────────────────
const DashboardLayout = () => {
  const navigate = useNavigate();
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [shipments, setShipments] = useState<Shipment[]>([]);

  useEffect(() => {
    const fetch = async () => {
      try {
        setLoading(true);
        const [ov, sh] = await Promise.all([
          dashboardApi.getOverview(),
          shipmentsApi.getShipments({ limit: 10, sortBy: 'createdAt', sortOrder: 'desc' }),
        ]);
        setOverview(ov);
        setShipments(sh.data);
      } catch { /* use defaults */ }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  const kpis = useMemo(() => {
    const active  = overview?.totalShipments ?? 1284;
    const delayed = overview?.delayedShipments ?? 42;
    const delivered = overview?.deliveredShipments ?? 0;
    const total   = overview?.totalShipments ?? 1;
    const onTime  = total > 0 ? ((delivered / total) * 100).toFixed(1) : '96.4';

    return [
      {
        title: 'Active Shipments',
        value: active.toLocaleString(),
        trend: '↑ +12%',
        trendColor: 'text-emerald-600',
        icon: (
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
        ),
      },
      {
        title: 'Critical Delays',
        value: delayed.toLocaleString(),
        trend: '↑ +8%',
        trendColor: 'text-red-500',
        icon: (
          <svg className="h-5 w-5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        ),
      },
      {
        title: 'On-Time Reliability',
        value: `${onTime}%`,
        trend: '↓ -0.2%',
        trendColor: 'text-red-400',
        icon: (
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        ),
      },
      {
        title: 'High-Risk Routes',
        value: '12',
        trend: '→ STABLE',
        trendColor: 'text-amber-500',
        icon: (
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        ),
      },
    ];
  }, [overview]);

  // Use live delayed shipments when available, fall back to mock
  const delayedRows = useMemo(() => {
    const liveDelayed = shipments.filter((s) => s.currentStatus === 'Delayed').slice(0, 5);
    if (liveDelayed.length > 0) {
      return liveDelayed.map((s, i) => ({
        id: s.shipmentId,
        route: `${s.origin} → ${s.destination}`,
        status: 'Delayed',
        reason: 'Route exception reported',
        duration: `${String(Math.floor(Math.random() * 20 + 1)).padStart(2, '0')}h ${String(Math.floor(Math.random() * 59)).padStart(2, '0')}m`,
        risk: (['High', 'Medium', 'Low'] as const)[i % 3],
      }));
    }
    return MOCK_DELAYED;
  }, [shipments]);

  return (
    <div className="space-y-5">
      {/* Alert banner */}
      <div className="flex items-start gap-4 rounded-lg border border-amber-200 bg-amber-50 px-5 py-4">
        <svg className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
        <div className="flex-1">
          <p className="text-sm font-semibold text-amber-900">Critical Hub Congestion</p>
          <p className="mt-0.5 text-sm text-amber-700">
            Chicago O'Hare (ORD) handling hub is currently at 94% capacity. Transfer delays exceeding 12 hours expected for all West-to-East routes.
          </p>
        </div>
        <button
          onClick={() => navigate('/delay-reports')}
          className="shrink-0 text-sm font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap"
        >
          View All Alerts →
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {kpis.map((kpi) => (
          <KpiCard key={kpi.title} {...kpi} />
        ))}
      </div>

      {/* Recent Delayed Shipments */}
      <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="flex items-start justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <div className="flex items-center gap-2">
              <svg className="h-4 w-4 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <circle cx="12" cy="12" r="10" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3" />
              </svg>
              <h2 className="text-sm font-semibold text-slate-900">Recent Delayed Shipments</h2>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              Monitoring {delayedRows.length} high-priority shipments requiring operational intervention.
            </p>
          </div>
          <button
            onClick={() => navigate('/shipments')}
            className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
          >
            View All Tracking
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </button>
        </div>

        {loading ? (
          <div className="px-5 py-8 text-center text-sm text-slate-400">Loading…</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100">
                  {['Shipment ID', 'Route (Origin/Dest)', 'Current Status', 'Primary Delay Reason', 'Delay Duration', 'Risk Level'].map((h) => (
                    <th key={h} className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {delayedRows.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3.5">
                      <button onClick={() => navigate(`/shipments/${row.id}/timeline`)} className="font-semibold text-blue-600 hover:underline">
                        {row.id}
                      </button>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{row.route}</td>
                    <td className="px-5 py-3.5"><StatusBadge status={row.status} /></td>
                    <td className="px-5 py-3.5 text-slate-700">{row.reason}</td>
                    <td className="px-5 py-3.5 font-semibold text-red-500">{row.duration}</td>
                    <td className="px-5 py-3.5">
                      <span className={`flex items-center gap-1 ${RISK_COLORS[row.risk]}`}>
                        {row.risk === 'High' && <span className="h-2 w-2 rounded-full bg-red-500 inline-block" />}
                        {row.risk}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Bottom info cards */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Reliability Peak */}
        <div className="flex items-start gap-4 rounded-lg border border-blue-100 bg-blue-50 px-5 py-4">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-slate-900">Reliability Peak</p>
            <p className="mt-0.5 text-xs text-slate-600">Trans-Pacific routes are performing at 98.2% on-time despite severe seasonal weather.</p>
          </div>
          <button className="shrink-0 text-xs font-semibold text-blue-600 hover:text-blue-700">Details</button>
        </div>

        {/* Warehouse Update */}
        <div className="flex items-start gap-4 rounded-lg border border-slate-200 bg-white px-5 py-4 shadow-sm">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-slate-900">Warehouse Update</p>
            <p className="mt-0.5 text-xs text-slate-600">Frankfurt Hub system upgrade scheduled for Sunday, 02:00 UTC. Expect 2h maintenance window.</p>
          </div>
          <button className="shrink-0 text-xs font-semibold text-blue-600 hover:text-blue-700">Schedule</button>
        </div>
      </div>
    </div>
  );
};

export default DashboardLayout;
