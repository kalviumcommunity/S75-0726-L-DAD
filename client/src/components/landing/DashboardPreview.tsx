import Card from '../common/Card';

const DashboardPreview = () => {
  return (
    <section id="analytics" className="py-20 bg-slate-50 border-t border-slate-200 overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-600 block">Product Showcase</span>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            See Your Operations Clearly
          </h2>
          <p className="text-base text-slate-500">
            Get an instant overview of your logistics network. Identify delays, view route performance, and monitor warehouse efficiency.
          </p>
        </div>

        {/* Desktop Interface Mockup wrapper */}
        <div className="relative rounded-[28px] border border-slate-200 bg-white shadow-2xl overflow-hidden dashboard-preview-shadow">
          <div className="flex h-[580px] overflow-hidden select-none">
            
            {/* Sidebar (Mocked version of actual sidebar) */}
            <aside className="w-[168px] shrink-0 border-r border-slate-200 bg-white flex flex-col justify-between p-3 hidden sm:flex">
              <div className="space-y-4">
                {/* Logo */}
                <div className="flex items-center gap-2.5 px-2 py-3 border-b border-slate-100">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600">
                    <svg className="h-3.5 w-3.5 text-white" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                    </svg>
                  </div>
                  <span className="text-sm font-bold text-slate-900 tracking-tight">L-DAD</span>
                </div>
                
                {/* Navigation Items */}
                <nav className="space-y-1">
                  {[
                    { label: 'Dashboard', active: true, icon: (
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                        <rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" />
                        <rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" />
                      </svg>
                    )},
                    { label: 'Shipments', icon: (
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                      </svg>
                    )},
                    { label: 'Routes', icon: (
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                      </svg>
                    )},
                    { label: 'Warehouses', icon: (
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                      </svg>
                    )},
                    { label: 'Reports', icon: (
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    )},
                    { label: 'Alerts', icon: (
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                      </svg>
                    )},
                  ].map((item, idx) => (
                    <div
                      key={idx}
                      className={`flex items-center gap-2.5 rounded px-2.5 py-1.5 text-xs font-medium ${
                        item.active
                          ? 'bg-blue-50 text-blue-600'
                          : 'text-slate-600'
                      }`}
                    >
                      <span className={item.active ? 'text-blue-600' : 'text-slate-455'}>{item.icon}</span>
                      {item.label}
                    </div>
                  ))}
                </nav>
              </div>

              {/* Sidebar bottom */}
              <div className="space-y-1 border-t border-slate-100 pt-2">
                <div className="flex items-center gap-2.5 rounded px-2.5 py-1.5 text-xs font-medium text-slate-600">
                  <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  </svg>
                  Settings
                </div>
              </div>
            </aside>

            {/* Mock Dashboard Body */}
            <div className="flex-1 bg-[#F1F5F9] flex flex-col overflow-hidden">
              
              {/* Fake Top Nav */}
              <header className="flex h-11 items-center justify-between border-b border-slate-200 bg-white px-5 shrink-0">
                <span className="text-xs font-bold text-slate-800">Operations Dashboard</span>
                
                {/* Search / User */}
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <svg className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                    </svg>
                    <input disabled type="text" placeholder="Search shipments..." className="h-7 w-44 rounded-md border border-slate-200 bg-slate-50 pl-7 text-[10px] focus:outline-none" />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-semibold text-slate-700 hidden sm:inline">Operations Manager</span>
                    <div className="h-6 w-6 rounded-full bg-slate-200 text-[10px] font-bold text-slate-600 flex items-center justify-center">OM</div>
                  </div>
                </div>
              </header>

              {/* Main Content (Scrollable Mock) */}
              <div className="p-4 space-y-4 overflow-y-auto flex-1">
                
                {/* Alert banner */}
                <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
                  <svg className="h-4 w-4 shrink-0 text-amber-500 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] font-bold text-amber-900 leading-none">Critical Hub Congestion</p>
                    <p className="mt-1 text-[10px] text-amber-700 leading-tight">
                      Chicago O'Hare (ORD) handling hub is currently at 94% capacity. Transfer delays expected.
                    </p>
                  </div>
                  <span className="text-[10px] font-bold text-blue-600 whitespace-nowrap">View Alerts</span>
                </div>

                {/* KPI Cards Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  {[
                    { title: 'Active Shipments', val: '1,284', trend: '↑ +12%', color: 'text-emerald-600' },
                    { title: 'Critical Delays', val: '42', trend: '↑ +8%', color: 'text-red-500' },
                    { title: 'On-Time Reliability', val: '96.4%', trend: '↓ -0.2%', color: 'text-red-400' },
                    { title: 'High-Risk Routes', val: '12', trend: '→ STABLE', color: 'text-amber-500' }
                  ].map((kpi, idx) => (
                    <div key={idx} className="rounded-lg border border-slate-200 bg-white p-3 shadow-xs">
                      <span className="text-[9px] font-semibold text-slate-400 uppercase block leading-none">{kpi.title}</span>
                      <span className="text-base font-bold text-slate-900 mt-1 block leading-none">{kpi.val}</span>
                      <span className={`text-[8px] font-semibold mt-1 block ${kpi.color}`}>{kpi.trend}</span>
                    </div>
                  ))}
                </div>

                {/* Table: Recent Delayed Shipments */}
                <div className="rounded-lg border border-slate-200 bg-white shadow-xs overflow-hidden">
                  <div className="px-4 py-2 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-900">Recent Delayed Shipments</span>
                    <span className="text-[9px] font-semibold text-blue-600">View All Tracking</span>
                  </div>
                  <table className="w-full text-left text-[10px]">
                    <thead>
                      <tr className="border-b border-slate-100 text-slate-400 font-medium">
                        <th className="px-4 py-1.5">Shipment ID</th>
                        <th className="px-4 py-1.5">Route</th>
                        <th className="px-4 py-1.5">Current Status</th>
                        <th className="px-4 py-1.5">Primary Delay Reason</th>
                        <th className="px-4 py-1.5 text-right">Delay Duration</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700">
                      {[
                        { id: 'SH-882190', route: 'ORD → LHR', status: 'Stalled', reason: 'Warehouse Congestion', duration: '14h 22m' },
                        { id: 'SH-771234', route: 'PVG → LAX', status: 'Delayed', reason: 'Carrier Mechanical', duration: '08h 45m' },
                        { id: 'SH-990211', route: 'HKG → JFK', status: 'Held', reason: 'Customs Clearance', duration: '22h 10m' }
                      ].map((row, idx) => (
                        <tr key={idx} className="hover:bg-slate-50">
                          <td className="px-4 py-2 font-bold text-blue-600">{row.id}</td>
                          <td className="px-4 py-2">{row.route}</td>
                          <td className="px-4 py-2">
                            <span className={`px-1.5 py-0.5 rounded text-[8px] font-semibold ${
                              row.status === 'Stalled' ? 'bg-red-500 text-white' :
                              row.status === 'Held' ? 'bg-slate-500 text-white' :
                              'bg-amber-50 text-amber-700 border border-amber-200'
                            }`}>
                              {row.status}
                            </span>
                          </td>
                          <td className="px-4 py-2 text-slate-500">{row.reason}</td>
                          <td className="px-4 py-2 text-right font-bold text-red-500">{row.duration}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

              </div>

              {/* Bottom Sync Footer */}
              <footer className="border-t border-slate-200 bg-white px-4 py-1.5 text-[9px] text-slate-400 flex items-center justify-between shrink-0">
                <span>© 2026 L-DAD Logistics Systems. All systems operational.</span>
                <span className="flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Live Sync Active
                </span>
              </footer>

            </div>
          </div>
        </div>

      </div>
    </section>
  );
};

export default DashboardPreview;
