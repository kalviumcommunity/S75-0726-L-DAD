import Card from '../common/Card';

const HowItWorks = () => {
  const steps = [
    {
      num: '01',
      title: 'Bring Your Data Together',
      description: 'Import or enter shipment, warehouse transfer, and delay information through our clean dashboard forms or API integration.',
    },
    {
      num: '02',
      title: 'Monitor Operations',
      description: 'View shipment status, delays, warehouse activity, and route performance dynamically updated in your dashboard panels.',
    },
    {
      num: '03',
      title: 'Make Better Decisions',
      description: 'Use real-time operational insights, automated delay reports, and exportable logs to identify bottleneck patterns and respond faster.',
    },
  ];

  return (
    <section id="how-it-works" className="py-20 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-600 block">Workflow</span>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            How It Works
          </h2>
          <p className="text-base text-slate-500">
            L-DAD integrates seamlessly into your daily logistics operations in three straightforward phases.
          </p>
        </div>

        {/* Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          
          {/* Connecting line for desktop */}
          <div className="absolute top-1/2 left-[15%] right-[15%] h-0.5 bg-slate-100 -translate-y-1/2 z-0 hidden md:block" />

          {steps.map((step, idx) => (
            <Card key={idx} className="landing-card bg-slate-50/50 border-slate-100 hover:border-slate-200 text-center relative z-10 p-8">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 text-white font-extrabold text-lg shadow-sm mb-6">
                {step.num}
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-2">{step.title}</h3>
              <p className="text-sm leading-relaxed text-slate-500">{step.description}</p>
            </Card>
          ))}
        </div>

      </div>
    </section>
  );
};

export default HowItWorks;
