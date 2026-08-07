import { useNavigate } from 'react-router-dom';
import Button from '../../../components/common/Button';

const AccessDeniedPage = () => {
  const navigate = useNavigate();
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-[#090D16] px-4 transition-colors duration-200">
      <div className="w-full max-w-md rounded-[32px] border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900 animate-page-fade">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-600">403 RESTRICTED</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Access denied</h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Your account role does not allow this section. Please contact an Operations Manager if you need access.</p>
        <Button className="mt-6 w-full py-3" onClick={() => navigate('/dashboard')}>
          Return to Dashboard
        </Button>
      </div>
    </div>
  );
};

export default AccessDeniedPage;
