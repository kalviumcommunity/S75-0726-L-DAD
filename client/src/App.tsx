import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/layout/Layout';
import { AuthProvider } from './context/auth/AuthContext';
import AccessDeniedPage from './features/not-found/pages/AccessDeniedPage';
import ProtectedRoute from './routing/protected-routes/ProtectedRoute';
import { APP_ROUTE_CONFIG, USER_ROLES } from './utils/permissions';
import ErrorBoundary from './components/common/ErrorBoundary';

const LoginPage              = lazy(() => import('./features/auth/pages/LoginPage'));
const DemoPage               = lazy(() => import('./pages/Demo/Demo'));
const LandingPage            = lazy(() => import('./pages/Landing/Landing'));
const AuditLogsPage          = lazy(() => import('./features/audit-logs/pages/AuditLogsPage'));
const DashboardPage          = lazy(() => import('./features/dashboard/pages/DashboardPage'));
const DelayReportsPage       = lazy(() => import('./features/delay-reports/pages/DelayReportsPage'));
const NotFoundPage           = lazy(() => import('./features/not-found/pages/NotFoundPage'));
const ProfilePage            = lazy(() => import('./features/profile/pages/ProfilePage'));
const ReportsPage            = lazy(() => import('./features/reports/pages/ReportsPage'));
const RoutePerformancePage   = lazy(() => import('./features/routes/pages/RoutePerformancePage'));
const SearchResultsPage      = lazy(() => import('./features/search/pages/SearchResultsPage'));
const ShipmentsPage          = lazy(() => import('./features/shipments/pages/ShipmentsPage'));
const ShipmentTimelinePage   = lazy(() => import('./features/shipments/pages/ShipmentTimelinePage'));
const WarehouseTransfersPage = lazy(() => import('./features/warehouse-transfers/pages/WarehouseTransfersPage'));
const WarehouseAnalyticsPage = lazy(() => import('./features/warehouse-analytics/pages/WarehouseAnalyticsPage'));
const WarehousePerformancePage = lazy(() => import('./features/warehouses/pages/WarehousePerformancePage'));
const UserManagementPage     = lazy(() => import('./features/users/pages/UserManagementPage'));

const Loader = () => (
  <div className="flex h-screen items-center justify-center bg-[#F1F5F9] text-sm text-slate-500">
    Loading…
  </div>
);

function App() {
  return (
    <AuthProvider>
      <ErrorBoundary>
        <Suspense fallback={<Loader />}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/demo" element={<DemoPage />} />
            <Route path="/" element={<LandingPage />} />
            <Route element={<ProtectedRoute />}>
              <Route element={<Layout />}>
                <Route path={APP_ROUTE_CONFIG.dashboard.path} element={<DashboardPage />} />

                {/* Figma nav: Shipments */}
                <Route element={<ProtectedRoute allowedRoles={APP_ROUTE_CONFIG.shipments.allowedRoles} />}>
                  <Route path="/shipments" element={<ShipmentsPage />} />
                  <Route path="/shipments/:id/timeline" element={<ShipmentTimelinePage />} />
                </Route>

                {/* Figma nav: Routes */}
                <Route element={<ProtectedRoute allowedRoles={[USER_ROLES.MANAGER, USER_ROLES.ANALYST]} />}>
                  <Route path="/routes" element={<RoutePerformancePage />} />
                </Route>

                {/* Figma nav: Warehouses */}
                <Route element={<ProtectedRoute allowedRoles={[USER_ROLES.MANAGER, USER_ROLES.ANALYST]} />}>
                  <Route path="/warehouses" element={<WarehousePerformancePage />} />
                </Route>

                {/* Legacy warehouse routes preserved */}
                <Route element={<ProtectedRoute allowedRoles={APP_ROUTE_CONFIG.warehouseTransfers.allowedRoles} />}>
                  <Route path={APP_ROUTE_CONFIG.warehouseTransfers.path} element={<WarehouseTransfersPage />} />
                </Route>
                <Route element={<ProtectedRoute allowedRoles={APP_ROUTE_CONFIG.warehouseAnalytics.allowedRoles} />}>
                  <Route path={APP_ROUTE_CONFIG.warehouseAnalytics.path} element={<WarehouseAnalyticsPage />} />
                </Route>

                {/* Figma nav: Reports */}
                <Route element={<ProtectedRoute allowedRoles={APP_ROUTE_CONFIG.reports.allowedRoles} />}>
                  <Route path={APP_ROUTE_CONFIG.reports.path} element={<ReportsPage />} />
                </Route>

                {/* Figma nav: Alerts (delay reports) */}
                <Route element={<ProtectedRoute allowedRoles={APP_ROUTE_CONFIG.delayReports.allowedRoles} />}>
                  <Route path={APP_ROUTE_CONFIG.delayReports.path} element={<DelayReportsPage />} />
                </Route>

                {/* Figma nav: Integrations (audit logs) */}
                <Route element={<ProtectedRoute allowedRoles={APP_ROUTE_CONFIG.auditLogs.allowedRoles} />}>
                  <Route path={APP_ROUTE_CONFIG.auditLogs.path} element={<AuditLogsPage />} />
                </Route>

                <Route path="/search" element={<SearchResultsPage />} />
                <Route path={APP_ROUTE_CONFIG.profile.path} element={<ProfilePage />} />

                <Route element={<ProtectedRoute allowedRoles={APP_ROUTE_CONFIG.users.allowedRoles} />}>
                  <Route path={APP_ROUTE_CONFIG.users.path} element={<UserManagementPage />} />
                </Route>
              </Route>
            </Route>
            <Route path="/access-denied" element={<AccessDeniedPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </AuthProvider>
  );
}

export default App;
