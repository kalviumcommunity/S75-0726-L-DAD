import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopNavbar from './TopNavbar';

const Layout = () => {
  const location = useLocation();

  return (
    <div className="flex h-screen overflow-hidden bg-[#F1F5F9] dark:bg-[#090D16] transition-colors duration-250">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <TopNavbar />
        <main className="flex-1 overflow-y-auto">
          {/* Key triggers animation on path change */}
          <div key={location.pathname} className="p-6 animate-page-fade">
            <Outlet />
          </div>
        </main>
        {/* Footer */}
        <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 py-2.5 text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between transition-colors duration-250">
          <span>© 2026 L-DAD Logistics Systems. All systems operational.</span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            Live Sync Active
          </span>
        </footer>
      </div>
    </div>
  );
};

export default Layout;
