import Card from '../common/Card';

const SolutionSection = () => {
  const categories = [
    { title: 'Shipment Scans', desc: 'Real-time intake tracking' },
    { title: 'Warehouse Transfers', desc: 'Internal hub movement audits' },
    { title: 'Delay Reports', desc: 'Root-cause delay categorization' },
    { title: 'Shipment Status', desc: 'Live transit state monitoring' },
    { title: 'Route Performance', desc: 'Average transit duration metrics' },
    { title: 'Operational Reports', desc: 'Actionable exportable summaries' },
  ];

  return (
    <section className="py-20 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-600 block">The Solution</span>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            One Platform. Complete Operational Visibility.
          </h2>
          <p className="text-base text-slate-500">
            L-DAD unifies all data streams into a single source of truth, empowering teams to act quickly on operational exceptions.
          </p>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-16">
          {categories.map((cat, idx) => (
            <div key={idx} className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4 text-center">
              <span className="block text-sm font-semibold text-slate-900">{cat.title}</span>
              <span className="block text-xs text-slate-500 mt-0.5">{cat.desc}</span>
            </div>
          ))}
        </div>

        {/* Visual Workflow Diagram */}
        <div className="rounded-[28px] border border-slate-200 bg-slate-50 p-8 shadow-sm">
          <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500 text-center mb-8">
            Operational Workflow
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-center">
            
            {/* Step 1: Input Data */}
            <div className="flex flex-col items-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600 border border-blue-100 font-bold text-sm">
                01
              </div>
              <h4 className="mt-3 font-semibold text-slate-900">Shipment Data</h4>
              <p className="mt-1 text-xs text-slate-500">Carrier scans, routes, transfers, and delay logs.</p>
            </div>

            {/* Arrow/Separator (Desktop) */}
            <div className="hidden md:flex flex-col items-center text-slate-300">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </div>

            {/* Step 2: Processing Center */}
            <div className="flex flex-col items-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-600 text-white font-bold text-sm">
                02
              </div>
              <h4 className="mt-3 font-semibold text-slate-900">Centralized L-DAD</h4>
              <p className="mt-1 text-xs text-slate-500">Real-time processing, anomaly detection, and analytics engine.</p>
            </div>

            {/* Arrow/Separator (Desktop) */}
            <div className="hidden md:flex flex-col items-center text-slate-300">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </div>

            {/* Step 3: Visual output */}
            <div className="flex flex-col items-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600 border border-blue-100 font-bold text-sm">
                03
              </div>
              <h4 className="mt-3 font-semibold text-slate-900">Dashboard & Reports</h4>
              <p className="mt-1 text-xs text-slate-500">Visual charts, KPI summaries, and exportable data files.</p>
            </div>

            {/* Arrow/Separator (Desktop) */}
            <div className="hidden md:flex flex-col items-center text-slate-300">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </div>

            {/* Step 4: Decision */}
            <div className="flex flex-col items-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100 font-bold text-sm">
                04
              </div>
              <h4 className="mt-3 font-semibold text-slate-900">Operational Decisions</h4>
              <p className="mt-1 text-xs text-slate-500">Reroute shipments, assign drivers, and resolve bottlenecks.</p>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
};

export default SolutionSection;
