import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/auth/AuthContext';
import Loader from '../../components/common/Loader';
<<<<<<< HEAD
import { canAccessRoute } from '../../utils/permissions';

const ProtectedRoute = ({ allowedRoles }: { allowedRoles?: string[] }) => {
=======
import AccessDeniedPage from '../../features/not-found/pages/AccessDeniedPage';
import { canAccessRoute } from '../../utils/permissions';

const ProtectedRoute = ({ allowedRoles }: { allowedRoles?: readonly string[] }) => {
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
  const { isAuthenticated, loading, user } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <Loader size="lg" />
      </div>
    );
  }

  if (!isAuthenticated) return <Navigate to="/login" replace />;
<<<<<<< HEAD
  if (allowedRoles && !canAccessRoute(user?.role, allowedRoles)) return <Navigate to="/access-denied" replace />;
=======
  if (allowedRoles && !canAccessRoute(user?.role, allowedRoles)) return <AccessDeniedPage />;
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
  return <Outlet />;
};

export default ProtectedRoute;
