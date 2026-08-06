import { useNavigate } from 'react-router-dom';
import Button from '../common/Button';

type CTASectionProps = {
  isAuthenticated: boolean;
  onViewDashboard: () => void;
};

const CTASection = ({ isAuthenticated, onViewDashboard }: CTASectionProps) => {
  const navigate = useNavigate();

  return (
    <section className="py-20 bg-white border-t border-slate-200">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        
        {/* Banner Card */}
        <div className="rounded-[32px] bg-slate-900 text-white p-8 md:p-16 text-center space-y-6 shadow-xl relative overflow-hidden">
          
          {/* Subtle design accents */}
          <div className="absolute -top-12 -left-12 w-32 h-32 rounded-full bg-slate-800 opacity-50 blur-2xl" />
          <div className="absolute -bottom-12 -right-12 w-48 h-48 rounded-full bg-blue-900 opacity-20 blur-3xl" />

          <div className="relative z-10 space-y-4 max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Bring Your Logistics Operations Into One Place
            </h2>
            <p className="text-base text-slate-400">
              Get a clearer view of shipments, delays, warehouses, and routes with L-DAD.
            </p>
          </div>

          <div className="relative z-10 flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Button
              variant="primary"
              size="lg"
              onClick={() => navigate('/login')}
              className="w-full sm:w-auto bg-white text-slate-900 hover:bg-slate-100 text-sm font-semibold rounded-2xl px-6 py-3.5"
            >
              Get Started
            </Button>
            <Button
              variant="ghost"
              size="lg"
              onClick={onViewDashboard}
              className="w-full sm:w-auto text-white hover:bg-slate-800 border border-slate-700 text-sm font-semibold rounded-2xl px-6 py-3.5"
            >
              {isAuthenticated ? 'View Dashboard' : 'Explore Dashboard'}
            </Button>
          </div>

        </div>

      </div>
    </section>
  );
};

export default CTASection;
