import { useNavigate } from 'react-router-dom';
import Button from '../common/Button';

type HeroProps = {
  isAuthenticated: boolean;
  onViewDashboard: () => void;
};

const Hero = ({ isAuthenticated, onViewDashboard }: HeroProps) => {
  const navigate = useNavigate();

  return (
    <section className="relative overflow-hidden bg-slate-50 py-16 lg:py-24 animate-fade-in">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
          
          {/* Left Column: Text & CTAs */}
          <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
              L-DAD Logistics Platform
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl leading-[1.1]">
              Turn Logistics Data Into Operational Decisions
            </h1>
            <p className="text-base text-slate-500 sm:text-lg max-w-2xl mx-auto lg:mx-0">
              Monitor shipments, identify delays, track warehouse performance, and understand route efficiency from one centralized platform.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <Button
                variant="primary"
                size="lg"
                onClick={() => navigate('/login')}
                className="w-full sm:w-auto bg-slate-900 text-white hover:bg-slate-800 text-sm font-semibold rounded-2xl px-6 py-3.5"
              >
                Get Started
              </Button>
              <Button
                variant="secondary"
                size="lg"
                onClick={onViewDashboard}
                className="w-full sm:w-auto bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-sm font-semibold rounded-2xl px-6 py-3.5"
              >
                View Dashboard
              </Button>
            </div>
          </div>

          {/* Right Column: Premium Supply Chain Map & Dashboard Mockup */}
          <div className="lg:col-span-6 animate-slide-from-right">
            <div className="relative rounded-[28px] border border-slate-200 bg-white p-3 shadow-2xl dashboard-preview-shadow overflow-hidden group select-none animate-float">
              
              {/* Pulse / Scan overlay effect */}
              <div className="scan-line" />
              
              {/* Decorative nodes */}
              <div className="absolute top-6 right-6 flex items-center gap-1.5 rounded-full bg-slate-900/85 backdrop-blur-md px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-blue-400 border border-blue-500/30 z-10">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-400 animate-ping" />
                Live Control Center
              </div>

              {/* Generated Supply Chain Image */}
              <img
                src="/hero-delivery-van.png"
                alt="L-DAD Global Logistics Delivery Control Center"
                className="w-full h-auto rounded-[22px] transition duration-500 group-hover:scale-[1.01] object-cover"
              />
              
              {/* Floating metrics bar */}
              <div className="absolute bottom-6 left-6 right-6 rounded-2xl bg-slate-900/95 backdrop-blur-md border border-slate-800 p-4 shadow-xl flex items-center justify-between text-white z-10 transition duration-300 group-hover:-translate-y-1">
                <div className="space-y-0.5">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Total Active Nodes</span>
                  <span className="block text-base font-extrabold text-blue-400">8,421 Global Paths</span>
                </div>
                <div className="h-8 w-px bg-slate-800" />
                <div className="space-y-0.5">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Avg Response Time</span>
                  <span className="block text-base font-extrabold text-emerald-400">&lt; 3.2 Minutes</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
