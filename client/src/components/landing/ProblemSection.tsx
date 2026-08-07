import Card from '../common/Card';

const ProblemSection = () => {
  const problems = [
    {
      title: 'Delays Identified Too Late',
      description: 'Teams often discover delays only after they affect delivery times, leading to poor customer satisfaction.',
      icon: (
        <svg className="h-6 w-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      ),
    },
    {
      title: 'No Complete Shipment Visibility',
      description: 'Shipment information is spread across multiple siloed software systems, requiring manual compilation.',
      icon: (
        <svg className="h-6 w-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10M13 16h2m-6 0h4m3 0h2m0 0l2-3.333A1 1 0 0020.146 12H17V9a1 1 0 00-1-1h-3" />
        </svg>
      ),
    },
    {
      title: 'Difficult Route Analysis',
      description: 'Repeated delivery problems on specific transit lanes are difficult to identify and analyze without proper tooling.',
      icon: (
        <svg className="h-6 w-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 5.636l-3.536 3.536m0 0A7.5 7.5 0 1110.5 4.5h.5m3.536 4.707L18.364 5.636z" />
        </svg>
      ),
    },
    {
      title: 'Warehouse Bottlenecks',
      description: 'Operational delays inside warehouses are hard to track and quantify, making resource allocation inefficient.',
      icon: (
        <svg className="h-6 w-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
      ),
    },
  ];

  return (
    <section className="py-20 bg-slate-50 border-y border-slate-200">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-red-600 block">The Problem</span>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Stop Managing Logistics Data Across Scattered Systems
          </h2>
          <p className="text-base text-slate-500">
            Logistics coordinators and operations managers struggle daily with fragmented workflows, leading to delays and missed deadlines.
          </p>
        </div>

        {/* Problems Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {problems.map((problem, idx) => (
            <Card key={idx} className="landing-card flex gap-5 bg-white border-slate-200">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-red-50 border border-red-100">
                {problem.icon}
              </div>
              <div className="space-y-1.5">
                <h3 className="text-base font-bold text-slate-900">{problem.title}</h3>
                <p className="text-sm leading-relaxed text-slate-500">{problem.description}</p>
              </div>
            </Card>
          ))}
        </div>

      </div>
    </section>
  );
};

export default ProblemSection;
