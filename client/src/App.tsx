import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/layout/Layout';
import { AuthProvider } from './context/auth/AuthContext';
import AccessDeniedPage from './features/not-found/pages/AccessDeniedPage';
import ProtectedRoute from './routing/protected-routes/ProtectedRoute';
<<<<<<< HEAD
import { USER_ROLES } from './utils/permissions';
=======
import { APP_ROUTE_CONFIG } from './utils/permissions';
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0

// Load feature pages on demand so dashboard charting code is not part of the login bundle.
const LoginPage = lazy(() => import('./features/auth/pages/LoginPage'));
const AuditLogsPage = lazy(() => import('./features/audit-logs/pages/AuditLogsPage'));
const DashboardPage = lazy(() => import('./features/dashboard/pages/DashboardPage'));
const DelayReportsPage = lazy(() => import('./features/delay-reports/pages/DelayReportsPage'));
const NotFoundPage = lazy(() => import('./features/not-found/pages/NotFoundPage'));
const ProfilePage = lazy(() => import('./features/profile/pages/ProfilePage'));
const ReportsPage = lazy(() => import('./features/reports/pages/ReportsPage'));
const SearchResultsPage = lazy(() => import('./features/search/pages/SearchResultsPage'));
const ShipmentsPage = lazy(() => import('./features/shipments/pages/ShipmentsPage'));
const ShipmentTimelinePage = lazy(() => import('./features/shipments/pages/ShipmentTimelinePage'));
const WarehouseTransfersPage = lazy(() => import('./features/warehouse-transfers/pages/WarehouseTransfersPage'));
const WarehouseAnalyticsPage = lazy(() => import('./features/warehouse-analytics/pages/WarehouseAnalyticsPage'));
const UserManagementPage = lazy(() => import('./features/users/pages/UserManagementPage'));

function App() {
  return (
    <AuthProvider>
      <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-600">Loading application…</div>}>
        <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
<<<<<<< HEAD
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route element={<ProtectedRoute allowedRoles={[USER_ROLES.MANAGER, USER_ROLES.COORDINATOR]} />}>
              <Route path="/shipments" element={<ShipmentsPage />} />
              <Route path="/shipments/:id/timeline" element={<ShipmentTimelinePage />} />
            </Route>
            <Route element={<ProtectedRoute allowedRoles={[USER_ROLES.MANAGER, USER_ROLES.COORDINATOR]} />}>
              <Route path="/warehouse-transfers" element={<WarehouseTransfersPage />} />
            </Route>
            <Route element={<ProtectedRoute allowedRoles={[USER_ROLES.MANAGER, USER_ROLES.ANALYST]} />}>
              <Route path="/warehouse-analytics" element={<WarehouseAnalyticsPage />} />
            </Route>
            <Route element={<ProtectedRoute allowedRoles={[USER_ROLES.MANAGER, USER_ROLES.COORDINATOR]} />}>
              <Route path="/delay-reports" element={<DelayReportsPage />} />
            </Route>
            <Route element={<ProtectedRoute allowedRoles={[USER_ROLES.MANAGER, USER_ROLES.ANALYST]} />}>
              <Route path="/reports" element={<ReportsPage />} />
            </Route>
            <Route path="/search" element={<SearchResultsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route element={<ProtectedRoute allowedRoles={[USER_ROLES.MANAGER]} />}>
              <Route path="/audit-logs" element={<AuditLogsPage />} />
            </Route>
            <Route element={<ProtectedRoute allowedRoles={[USER_ROLES.MANAGER]} />}>
              <Route path="/users" element={<UserManagementPage />} />
=======
            <Route path="/" element={<Navigate to={APP_ROUTE_CONFIG.dashboard.path} replace />} />
            <Route path={APP_ROUTE_CONFIG.dashboard.path} element={<DashboardPage />} />
            <Route element={<ProtectedRoute allowedRoles={APP_ROUTE_CONFIG.shipments.allowedRoles} />}>
              <Route path="/shipments" element={<ShipmentsPage />} />
              <Route path="/shipments/:id/timeline" element={<ShipmentTimelinePage />} />
            </Route>
            <Route element={<ProtectedRoute allowedRoles={APP_ROUTE_CONFIG.warehouseTransfers.allowedRoles} />}>
              <Route path={APP_ROUTE_CONFIG.warehouseTransfers.path} element={<WarehouseTransfersPage />} />
            </Route>
            <Route element={<ProtectedRoute allowedRoles={APP_ROUTE_CONFIG.warehouseAnalytics.allowedRoles} />}>
              <Route path={APP_ROUTE_CONFIG.warehouseAnalytics.path} element={<WarehouseAnalyticsPage />} />
            </Route>
            <Route element={<ProtectedRoute allowedRoles={APP_ROUTE_CONFIG.delayReports.allowedRoles} />}>
              <Route path={APP_ROUTE_CONFIG.delayReports.path} element={<DelayReportsPage />} />
            </Route>
            <Route element={<ProtectedRoute allowedRoles={APP_ROUTE_CONFIG.reports.allowedRoles} />}>
              <Route path={APP_ROUTE_CONFIG.reports.path} element={<ReportsPage />} />
            </Route>
            <Route path="/search" element={<SearchResultsPage />} />
            <Route path={APP_ROUTE_CONFIG.profile.path} element={<ProfilePage />} />
            <Route element={<ProtectedRoute allowedRoles={APP_ROUTE_CONFIG.auditLogs.allowedRoles} />}>
              <Route path={APP_ROUTE_CONFIG.auditLogs.path} element={<AuditLogsPage />} />
            </Route>
            <Route element={<ProtectedRoute allowedRoles={APP_ROUTE_CONFIG.users.allowedRoles} />}>
              <Route path={APP_ROUTE_CONFIG.users.path} element={<UserManagementPage />} />
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
            </Route>
          </Route>
        </Route>
        <Route path="/access-denied" element={<AccessDeniedPage />} />
        <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </AuthProvider>
  );
}

export default App;
