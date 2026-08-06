<<<<<<< HEAD
import { useMemo, useState, type FormEvent } from 'react';
=======
import { useState, type FormEvent } from 'react';
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/auth/AuthContext';
import Loader from '../../../components/common/Loader';

<<<<<<< HEAD
type FormErrors = {
  email?: string;
  password?: string;
};

=======
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
const LoginPage = () => {
  const navigate = useNavigate();
  const { login, loading, error, clearError } = useAuth();
  const [email, setEmail] = useState('manager@ldad.com');
  const [password, setPassword] = useState('Secret123!');
<<<<<<< HEAD
  const [errors, setErrors] = useState<FormErrors>({});

  const isSubmitDisabled = useMemo(() => loading || !email.trim() || !password.trim(), [email, password, loading]);

  const validateForm = () => {
    const nextErrors: FormErrors = {};

    if (!email.trim()) {
      nextErrors.email = 'Email is required.';
    } else if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }

    if (!password.trim()) {
      nextErrors.password = 'Password is required.';
    } else if (password.trim().length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }

    return nextErrors;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validateForm();
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    clearError();
    try {
      await login(email.trim().toLowerCase(), password);
      navigate('/dashboard');
    } catch {
=======

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    clearError();
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
      // Error is already set in AuthContext
    }
  };

  return (
<<<<<<< HEAD
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
=======
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-[32px] border border-slate-200 bg-white p-8 shadow-sm">
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">L-DAD</p>
        <h1 className="mt-3 text-3xl font-semibold text-slate-900">Welcome back</h1>
        <p className="mt-2 text-sm text-slate-500">Sign in to access the logistics control center.</p>

        {error && (
          <div className="mt-6 rounded-2xl bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

<<<<<<< HEAD
        <form className="mt-8 space-y-4" onSubmit={handleSubmit} noValidate>
=======
        <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
          <label className="block text-sm font-medium text-slate-700">
            Email
            <input
              type="email"
<<<<<<< HEAD
              autoComplete="email"
              className={`mt-2 w-full rounded-2xl border px-4 py-3 outline-none transition focus:border-slate-900 ${errors.email ? 'border-red-300' : 'border-slate-200'}`}
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                if (errors.email) setErrors((current) => ({ ...current, email: undefined }));
              }}
            />
            {errors.email && <p className="mt-2 text-sm text-red-600">{errors.email}</p>}
=======
              className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
          </label>

          <label className="block text-sm font-medium text-slate-700">
            Password
            <input
              type="password"
<<<<<<< HEAD
              autoComplete="current-password"
              className={`mt-2 w-full rounded-2xl border px-4 py-3 outline-none transition focus:border-slate-900 ${errors.password ? 'border-red-300' : 'border-slate-200'}`}
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                if (errors.password) setErrors((current) => ({ ...current, password: undefined }));
              }}
            />
            {errors.password && <p className="mt-2 text-sm text-red-600">{errors.password}</p>}
          </label>

          <button
            className="flex w-full items-center justify-center rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
            type="submit"
            disabled={isSubmitDisabled}
=======
              className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>

          <button
            className="flex w-full items-center justify-center rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"
            type="submit"
            disabled={loading}
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
          >
            {loading ? <Loader size="sm" className="mr-2" /> : null}
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;
