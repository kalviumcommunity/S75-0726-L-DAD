import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/layout/Layout';
import { AuthProvider } from './context/auth/AuthContext';
import LoginPage from './features/auth/pages/LoginPage';
import AuditLogsPage from './features/audit-logs/pages/AuditLogsPage';
import DashboardPage from './features/dashboard/pages/DashboardPage';
import DelayReportsPage from './features/delay-reports/pages/DelayReportsPage';
import NotFoundPage from './features/not-found/pages/NotFoundPage';
import AccessDeniedPage from './features/not-found/pages/AccessDeniedPage';
import ProfilePage from './features/profile/pages/ProfilePage';
import ReportsPage from './features/reports/pages/ReportsPage';
import SearchResultsPage from './features/search/pages/SearchResultsPage';
import ShipmentsPage from './features/shipments/pages/ShipmentsPage';
import ShipmentTimelinePage from './features/shipments/pages/ShipmentTimelinePage';
import WarehouseTransfersPage from './features/warehouse-transfers/pages/WarehouseTransfersPage';
import WarehouseAnalyticsPage from './features/warehouse-analytics/pages/WarehouseAnalyticsPage';
import UserManagementPage from './features/users/pages/UserManagementPage';
import ProtectedRoute from './routing/protected-routes/ProtectedRoute';
import { USER_ROLES } from './utils/permissions';

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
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
            </Route>
          </Route>
        </Route>
        <Route path="/access-denied" element={<AccessDeniedPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </AuthProvider>
  );
}

export default App;
