import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/auth/AuthContext';
import { searchApi } from '../../services/api/search.service';

const pageTitles: Record<string, string> = {
  '/dashboard': 'Operations Dashboard',
  '/shipments': 'Shipment Tracking',
  '/routes': 'Route Performance',
  '/warehouses': 'Warehouse Performance',
  '/reports': 'Reports',
  '/delay-reports': 'Alerts & Notifications',
  '/audit-logs': 'Integrations',
  '/warehouse-transfers': 'Warehouse Transfers',
  '/warehouse-analytics': 'Warehouse Analytics',
  '/profile': 'Settings',
  '/users': 'User Management',
};

const TopNavbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{ shipments: any[]; transfers: any[]; delayReports: any[] }>({
    shipments: [], transfers: [], delayReports: [],
  });
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const title = pageTitles[location.pathname]
    ?? (location.pathname.startsWith('/shipments/') ? 'Shipment Tracking' : 'L-DAD');

  useEffect(() => {
    const timer = window.setTimeout(async () => {
      if (!query.trim()) {
        setResults({ shipments: [], transfers: [], delayReports: [] });
        setDropdownOpen(false);
        return;
      }
      try {
        const data = await searchApi.globalSearch(query.trim());
        setResults(data);
        setDropdownOpen(true);
      } catch {
        setResults({ shipments: [], transfers: [], delayReports: [] });
      }
    }, 250);
    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const totalResults = results.shipments.length + results.transfers.length + results.delayReports.length;
  const initials = user?.fullName
    ? user.fullName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
    : 'OL';

  return (
    <header className="flex h-14 items-center gap-4 border-b border-slate-200 bg-white px-6 dark:border-slate-850 dark:bg-slate-900 transition-colors duration-250">
      {/* Page title */}
      <h1 className="text-base font-semibold text-slate-900 dark:text-slate-100 shrink-0">{title}</h1>
 
      {/* Search */}
      <div className="relative flex-1 max-w-sm ml-auto" ref={dropdownRef}>
        <div className="relative">
          <svg
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500"
            fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && query.trim()) {
                navigate(`/search?q=${encodeURIComponent(query.trim())}`);
                setDropdownOpen(false);
              }
            }}
            placeholder="Search shipments..."
            className="h-9 w-full rounded-md border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder-slate-400 focus:border-blue-400 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-blue-500 dark:focus:bg-slate-900 dark:focus:ring-blue-800/30 transition-all duration-200"
          />
        </div>
 
        {dropdownOpen && query.trim() && (
          <div className="absolute left-0 right-0 top-full z-20 mt-1 rounded-lg border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-800">
            {totalResults === 0 ? (
              <p className="px-4 py-3 text-sm text-slate-500 dark:text-slate-400">No matches found.</p>
            ) : (
              <div className="py-1">
                {results.shipments.slice(0, 3).map((item) => (
                  <button key={item.id}
                    onClick={() => { navigate(`/search?q=${encodeURIComponent(query.trim())}`); setDropdownOpen(false); }}
                    className="flex w-full items-center justify-between px-4 py-2 text-left text-sm hover:bg-slate-50 dark:hover:bg-slate-700"
                  >
                    <span className="font-medium text-slate-800 dark:text-slate-200">{item.label}</span>
                    <span className="text-xs uppercase text-slate-400 dark:text-slate-500">Shipment</span>
                  </button>
                ))}
                {totalResults > 3 && (
                  <button
                    onClick={() => { navigate(`/search?q=${encodeURIComponent(query.trim())}`); setDropdownOpen(false); }}
                    className="w-full px-4 py-2 text-left text-sm font-medium text-blue-600 dark:text-blue-450 hover:bg-blue-50 dark:hover:bg-blue-950/20"
                  >
                    View all results →
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
 
      {/* User profile */}
      <div className="flex items-center gap-3 shrink-0">
        <div className="text-right hidden sm:block">
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-none">{user?.fullName ?? 'Ops Lead'}</p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-450">L-DAD North America</p>
        </div>
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 text-xs font-bold text-slate-600 dark:bg-slate-850 dark:text-slate-350">
          {initials}
        </div>
      </div>
    </header>
  );
};

export default TopNavbar;
