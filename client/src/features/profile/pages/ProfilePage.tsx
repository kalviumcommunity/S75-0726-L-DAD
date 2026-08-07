import { useEffect, useMemo, useState } from 'react';
import Button from '../../../components/common/Button';
import PageHeader from '../../../components/common/PageHeader';
import { useAuth } from '../../../context/auth/AuthContext';
import { authApi, type NotificationPreferences } from '../../../services/api/auth.service';

type ThemePreference = 'light' | 'dark';

type ProfileFormState = {
  fullName: string;
  email: string;
};

type PasswordFormState = {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

type SettingsState = {
  theme: ThemePreference;
  emailAlerts: boolean;
  pushNotifications: boolean;
  weeklyDigest: boolean;
};

const emptyProfileForm = (user?: { fullName?: string; email?: string } | null): ProfileFormState => ({
  fullName: user?.fullName || '',
  email: user?.email || '',
});

const defaultPreferences = (user?: { theme?: ThemePreference; notificationPreferences?: NotificationPreferences } | null): SettingsState => ({
  theme: user?.theme || 'light',
  emailAlerts: user?.notificationPreferences?.emailAlerts ?? true,
  pushNotifications: user?.notificationPreferences?.pushNotifications ?? true,
  weeklyDigest: user?.notificationPreferences?.weeklyDigest ?? false,
});

const ProfilePage = () => {
  const { user, updateUser, refreshUser } = useAuth();
  const [profileForm, setProfileForm] = useState<ProfileFormState>(emptyProfileForm(user));
  const [passwordForm, setPasswordForm] = useState<PasswordFormState>({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [preferences, setPreferences] = useState<SettingsState>(defaultPreferences(user));
  const [loading, setLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [profileErrors, setProfileErrors] = useState<string[]>([]);
  const [passwordErrors, setPasswordErrors] = useState<string[]>([]);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    setProfileForm(emptyProfileForm(user));
    setPreferences(defaultPreferences(user));
  }, [user]);

  const roleLabel = useMemo(() => user?.role || 'Coordinator', [user?.role]);

  const validateProfile = () => {
    const nextErrors: string[] = [];
    if (profileForm.fullName.trim().length < 2) nextErrors.push('Full name must be at least 2 characters long');
    if (!/^\S+@\S+\.\S+$/.test(profileForm.email.trim())) nextErrors.push('Please provide a valid email address');
    return nextErrors;
  };

  const validatePassword = () => {
    const nextErrors: string[] = [];
    if (!passwordForm.currentPassword.trim()) nextErrors.push('Current password is required');
    if (passwordForm.newPassword.length < 8) nextErrors.push('New password must be at least 8 characters long');
    if (passwordForm.newPassword !== passwordForm.confirmPassword) nextErrors.push('New password confirmation does not match');
    return nextErrors;
  };

  const handleProfileSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const errors = validateProfile();
    setProfileErrors(errors);
    if (errors.length > 0) return;

    try {
      setLoading(true);
      const updatedUser = await authApi.updateProfile(profileForm.fullName.trim(), profileForm.email.trim().toLowerCase());
      updateUser(updatedUser);
      await refreshUser();
      setSuccessMessage('Profile information updated successfully.');
    } catch (error: any) {
      const details = error.response?.data?.details || [error.response?.data?.message || 'Unable to update profile.'];
      setProfileErrors(Array.isArray(details) ? details : [details]);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const errors = validatePassword();
    setPasswordErrors(errors);
    if (errors.length > 0) return;

    try {
      setPasswordLoading(true);
      await authApi.changePassword(passwordForm.currentPassword, passwordForm.newPassword, passwordForm.confirmPassword);
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setSuccessMessage('Password changed successfully.');
    } catch (error: any) {
      const details = error.response?.data?.details || [error.response?.data?.message || 'Unable to change password.'];
      setPasswordErrors(Array.isArray(details) ? details : [details]);
    } finally {
      setPasswordLoading(false);
    }
  };

  const handlePreferencesSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      setLoading(true);
      const updatedUser = await authApi.updatePreferences(preferences.theme, {
        emailAlerts: preferences.emailAlerts,
        pushNotifications: preferences.pushNotifications,
        weeklyDigest: preferences.weeklyDigest,
      });
      updateUser(updatedUser);
      setSuccessMessage('Notification and theme preferences saved.');
    } catch (error: any) {
      setProfileErrors([error.response?.data?.message || 'Unable to save preferences.']);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Profile & Settings" subtitle="Review your account details, update security, and manage workspace preferences." />

      {successMessage && (
        <div className="rounded-2xl border border-emerald-250 bg-emerald-50 dark:bg-emerald-950/20 dark:border-emerald-850 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-450 animate-dropdown">{successMessage}</div>
      )}

      <div className="rounded-[28px] border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm transition-colors duration-250">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">Account overview</p>
            <h3 className="mt-2 text-xl font-semibold text-slate-900 dark:text-slate-100">{user?.fullName || 'Your profile'}</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{user?.email || 'Manage your own profile details and access level.'}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-3 py-1 text-sm font-semibold text-slate-700 dark:text-slate-350">Role: {roleLabel}</span>
            <span className={`rounded-full px-3 py-1 text-sm font-semibold ${user?.isActive ? 'bg-emerald-105 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400' : 'bg-amber-105 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400'}`}>
              {user?.isActive ? 'Active account' : 'Inactive account'}
            </span>
          </div>
        </div>
        <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">Only your own profile can be edited from this workspace. Changes are validated on both the client and server before they are saved.</p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <form onSubmit={handleProfileSubmit} className="rounded-[28px] border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm transition-colors duration-250">
          <div className="mb-6 flex items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Profile information</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">Keep the account details used across the operations workspace.</p>
            </div>
            <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-3 py-1 text-xs font-semibold text-slate-700 dark:text-slate-350">{roleLabel}</span>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-350">
              Full name
              <input
                value={profileForm.fullName}
                onChange={(event) => setProfileForm((current) => ({ ...current, fullName: event.target.value }))}
                className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 px-4 py-3 text-slate-900 dark:text-slate-100 outline-none transition focus:border-slate-400 dark:focus:border-slate-500"
              />
            </label>
            <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-350">
              Email address
              <input
                type="email"
                value={profileForm.email}
                onChange={(event) => setProfileForm((current) => ({ ...current, email: event.target.value }))}
                className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 px-4 py-3 text-slate-900 dark:text-slate-100 outline-none transition focus:border-slate-400 dark:focus:border-slate-500"
              />
            </label>
          </div>

          {profileErrors.length > 0 && (
            <ul className="mt-4 rounded-2xl bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40 p-3 text-sm text-rose-700 dark:text-rose-400">
              {profileErrors.map((error) => (
                <li key={error}>• {error}</li>
              ))}
            </ul>
          )}

          <div className="mt-6 flex justify-end">
            <Button type="submit" loading={loading}>Save profile</Button>
          </div>
        </form>

        <form onSubmit={handlePasswordSubmit} className="rounded-[28px] border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm transition-colors duration-250">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Change password</h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Use a new password that is at least 8 characters long.</p>

          <div className="mt-6 space-y-4">
            <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-350">
              Current password
              <input
                type="password"
                value={passwordForm.currentPassword}
                onChange={(event) => setPasswordForm((current) => ({ ...current, currentPassword: event.target.value }))}
                className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 px-4 py-3 text-slate-900 dark:text-slate-100 outline-none transition focus:border-slate-400 dark:focus:border-slate-500"
              />
            </label>
            <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-350">
              New password
              <input
                type="password"
                value={passwordForm.newPassword}
                onChange={(event) => setPasswordForm((current) => ({ ...current, newPassword: event.target.value }))}
                className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 px-4 py-3 text-slate-900 dark:text-slate-100 outline-none transition focus:border-slate-400 dark:focus:border-slate-500"
              />
            </label>
            <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-350">
              Confirm new password
              <input
                type="password"
                value={passwordForm.confirmPassword}
                onChange={(event) => setPasswordForm((current) => ({ ...current, confirmPassword: event.target.value }))}
                className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 px-4 py-3 text-slate-900 dark:text-slate-100 outline-none transition focus:border-slate-400 dark:focus:border-slate-500"
              />
            </label>
          </div>

          {passwordErrors.length > 0 && (
            <ul className="mt-4 rounded-2xl bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40 p-3 text-sm text-rose-700 dark:text-rose-400">
              {passwordErrors.map((error) => (
                <li key={error}>• {error}</li>
              ))}
            </ul>
          )}

          <div className="mt-6 flex justify-end">
            <Button type="submit" variant="secondary" loading={passwordLoading}>Update password</Button>
          </div>
        </form>
      </div>

      <form onSubmit={handlePreferencesSubmit} className="rounded-[28px] border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm transition-colors duration-250">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Appearance and notifications</h3>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Set the default theme and decide which alerts you want to receive.</p>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">Theme preference</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {(['light', 'dark'] as ThemePreference[]).map((theme) => (
                <button
                  key={theme}
                  type="button"
                  onClick={() => setPreferences((current) => ({ ...current, theme }))}
                  className={`rounded-2xl border px-4 py-3 text-sm font-medium transition duration-200 hover:scale-[1.01] active:scale-[0.99]
                    ${preferences.theme === theme 
                      ? 'border-slate-950 bg-slate-900 text-white dark:border-blue-600 dark:bg-blue-600' 
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-300 dark:hover:border-slate-650'
                    }`}
                >
                  {theme === 'light' ? 'Light' : 'Dark'}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">Notification preferences</p>
            <label className="flex items-center justify-between rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 px-4 py-3 text-sm text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-650 cursor-pointer">
              Email alerts
              <input
                type="checkbox"
                checked={preferences.emailAlerts}
                onChange={(event) => setPreferences((current) => ({ ...current, emailAlerts: event.target.checked }))}
                className="h-4 w-4 rounded border-gray-300 dark:border-gray-700 text-blue-600 focus:ring-blue-500"
              />
            </label>
            <label className="flex items-center justify-between rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 px-4 py-3 text-sm text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-650 cursor-pointer">
              Push notifications
              <input
                type="checkbox"
                checked={preferences.pushNotifications}
                onChange={(event) => setPreferences((current) => ({ ...current, pushNotifications: event.target.checked }))}
                className="h-4 w-4 rounded border-gray-300 dark:border-gray-700 text-blue-600 focus:ring-blue-500"
              />
            </label>
            <label className="flex items-center justify-between rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 px-4 py-3 text-sm text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-650 cursor-pointer">
              Weekly digest
              <input
                type="checkbox"
                checked={preferences.weeklyDigest}
                onChange={(event) => setPreferences((current) => ({ ...current, weeklyDigest: event.target.checked }))}
                className="h-4 w-4 rounded border-gray-300 dark:border-gray-700 text-blue-600 focus:ring-blue-500"
              />
            </label>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <Button type="submit" variant="secondary" loading={loading}>Save preferences</Button>
        </div>
      </form>
    </div>
  );
};

export default ProfilePage;
