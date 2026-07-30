import { Link } from 'react-router-dom';

const AccessDeniedPage = () => {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="max-w-md rounded-[32px] border border-slate-200 bg-white p-8 text-center shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-600">403</p>
        <h1 className="mt-3 text-3xl font-semibold text-slate-900">Access denied</h1>
        <p className="mt-2 text-sm text-slate-500">Your account role does not allow this section. Please contact an Operations Manager if you need access.</p>
        <Link className="mt-6 inline-flex rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white" to="/dashboard">
          Return to dashboard
        </Link>
      </div>
    </div>
  );
};

export default AccessDeniedPage;
