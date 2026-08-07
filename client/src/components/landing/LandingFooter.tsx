import { useNavigate } from 'react-router-dom';

type LandingFooterProps = {
  isAuthenticated: boolean;
  onViewDashboard: () => void;
};

const LandingFooter = ({ isAuthenticated, onViewDashboard }: LandingFooterProps) => {
  const navigate = useNavigate();

  return (
    <footer className="bg-slate-50 border-t border-slate-200 text-slate-500 py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Navigation Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          
          {/* Logo / Tagline */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600">
                <svg className="h-3.5 w-3.5 text-white" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
              <span className="text-base font-bold text-slate-900 tracking-tight">L-DAD</span>
            </div>
            <p className="text-xs leading-relaxed max-w-xs text-slate-400">
              Logistics Delay Analytics Dashboard
            </p>
            <p className="text-xs text-slate-400">
              Turn logistics data into operational decisions.
            </p>
          </div>

          {/* Links Column 1 */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 mb-4">Navigation</h4>
            <ul className="space-y-2 text-xs">
              <li><a href="#features" className="hover:text-slate-900 transition-colors">Features</a></li>
              {isAuthenticated ? (
                <li><button onClick={onViewDashboard} className="hover:text-slate-900 transition-colors text-left">Get Started</button></li>
              ) : (
                <li><button onClick={() => navigate('/login')} className="hover:text-slate-900 transition-colors text-left">Log In</button></li>
              )}
              <li><button onClick={() => navigate('/login')} className="hover:text-slate-900 transition-colors text-left">Reports</button></li>
              <li><a href="#about" className="hover:text-slate-900 transition-colors">About</a></li>
              <li><a href="#contact" className="hover:text-slate-900 transition-colors">Contact</a></li>
            </ul>
          </div>

          {/* Links Column 2 */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 mb-4">Product</h4>
            <ul className="space-y-2 text-xs">
              <li><button onClick={() => isAuthenticated ? onViewDashboard() : navigate('/login')} className="hover:text-slate-900 transition-colors text-left">Shipment Tracking</button></li>
              <li><button onClick={() => isAuthenticated ? onViewDashboard() : navigate('/login')} className="hover:text-slate-900 transition-colors text-left">Route Performance</button></li>
              <li><button onClick={() => isAuthenticated ? onViewDashboard() : navigate('/login')} className="hover:text-slate-900 transition-colors text-left">Warehouse Analytics</button></li>
              <li><button onClick={() => isAuthenticated ? onViewDashboard() : navigate('/login')} className="hover:text-slate-900 transition-colors text-left">Reports</button></li>
            </ul>
          </div>

          {/* Links Column 3 */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 mb-4">Account</h4>
            <ul className="space-y-2 text-xs">
              <li><button onClick={() => navigate('/login')} className="hover:text-slate-900 transition-colors text-left">Login</button></li>
              <li><button onClick={() => navigate('/login')} className="hover:text-slate-900 transition-colors text-left">Get Started</button></li>
            </ul>
          </div>

        </div>

        {/* Separator / Copyright */}
        <div className="border-t border-slate-200 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© L-DAD. All rights reserved.</p>
          <div className="flex gap-4">
            <span className="cursor-pointer hover:text-slate-600">Privacy Policy</span>
            <span className="cursor-pointer hover:text-slate-600">Terms of Service</span>
          </div>
        </div>

      </div>
    </footer>
  );
};

export default LandingFooter;
