import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/auth/AuthContext';
import Button from '../../../components/common/Button';
import Card from '../../../components/common/Card';

type DemoRole = 'manager' | 'analyst' | 'coordinator';

const LoginPage = () => {
  const navigate = useNavigate();
  const { login, loading, error, clearError } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<DemoRole | null>(null);

  const demoAccounts = [
    {
      role: 'manager' as DemoRole,
      title: 'Operations Manager',
      email: 'manager@ldad.demo',
      description: 'Full access to operational features',
    },
    {
      role: 'analyst' as DemoRole,
      title: 'Logistics Analyst',
      email: 'analyst@ldad.demo',
      description: 'Analytics and reporting access',
    },
    {
      role: 'coordinator' as DemoRole,
      title: 'Delivery Coordinator',
      email: 'coordinator@ldad.demo',
      description: 'Shipment and transfer access',
    },
  ];

  const handleSelectDemo = (role: DemoRole, demoEmail: string) => {
    setSelectedRole(role);
    setEmail(demoEmail);
    setPassword('Secret123!');
    clearError();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    clearError();
    try {
      const loggedUser = await login(email, password);
      if (loggedUser?.role === 'Coordinator') {
        navigate('/shipments');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      // Error is already set in AuthContext
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-[#090D16] px-4 py-12 transition-colors duration-250">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch animate-page-fade">
        
        {/* Sign In Form */}
        <div className="lg:col-span-5 flex flex-col justify-center rounded-[32px] border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 shadow-sm transition-all duration-200">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-600 dark:text-blue-400">L-DAD</p>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">Welcome back</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">Sign in to access the logistics control center.</p>
          </div>

          {error && (
            <div className="mt-6 rounded-2xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 p-4 text-sm text-red-700 dark:text-red-400 animate-dropdown">
              {error}
            </div>
          )}

          <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 space-y-2">
              Email
              <input
                type="email"
                className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 px-4 py-3 text-slate-900 dark:text-slate-100 outline-none transition duration-200 focus:border-slate-400 dark:focus:border-slate-500 focus:ring-1 focus:ring-slate-400/20"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setSelectedRole(null);
                }}
                placeholder="manager@ldad.demo"
                required
              />
            </label>

            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 space-y-2">
              Password
              <input
                type="password"
                className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 px-4 py-3 text-slate-900 dark:text-slate-100 outline-none transition duration-200 focus:border-slate-400 dark:focus:border-slate-500 focus:ring-1 focus:ring-slate-400/20"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setSelectedRole(null);
                }}
                placeholder="••••••••"
                required
              />
            </label>

            <Button
              className="w-full py-3.5 mt-2 rounded-2xl"
              type="submit"
              loading={loading}
            >
              Sign in
            </Button>
          </form>
        </div>

        {/* Demo Users Section */}
        <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
          <div className="space-y-1">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-600 dark:text-blue-400">Quick Access</span>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Demo Users</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">Select an account below to pre-populate presentation credentials.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-4">
            {demoAccounts.map((account, idx) => {
              const isSelected = selectedRole === account.role;
              return (
                <Card
                  key={account.role}
                  delayIndex={idx}
                  onClick={() => handleSelectDemo(account.role, account.email)}
                  className={`cursor-pointer transition-all duration-300 text-left border flex flex-col justify-between p-6 rounded-[24px]
                    ${isSelected 
                      ? 'border-blue-600 ring-2 ring-blue-100 dark:ring-blue-900/30 bg-blue-50/20 dark:bg-blue-950/10' 
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 w-full">
                    <div className="space-y-1">
                      <span className={`text-[10px] font-bold uppercase tracking-wider ${isSelected ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400'}`}>
                        {account.role} account
                      </span>
                      <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">{account.title}</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{account.description}</p>
                    </div>

                    <button
                      type="button"
                      className={`shrink-0 text-xs font-bold px-4 py-2.5 rounded-xl border transition-all duration-200
                        ${isSelected 
                          ? 'bg-blue-600 text-white border-blue-600' 
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-slate-350 dark:hover:border-slate-600'
                        }`}
                    >
                      {isSelected ? 'Account Selected' : 'Use Demo Account'}
                    </button>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
};

export default LoginPage;
