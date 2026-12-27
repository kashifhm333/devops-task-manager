import { useEffect, useState } from 'react';
import { Lock, Save, User } from 'lucide-react';
import { userService } from '../services/userService';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { formatDate, getApiErrorMessage, getInitials } from '../utils/formatters';
import { validateEmail, validatePassword } from '../utils/validators';
import { Button } from '../components/common/Button';
import { LoadingSpinner } from '../components/common/LoadingSpinner';

export function ProfilePage() {
  const { updateUser } = useAuth();
  const { toast } = useToast();

  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    jobTitle: '',
    bio: '',
    createdAt: '',
  });
  const [stats, setStats] = useState(null);
  const [profileErrors, setProfileErrors] = useState({});
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await userService.getProfile();
        setProfile({
          name: data.user.name || '',
          email: data.user.email || '',
          jobTitle: data.user.jobTitle || '',
          bio: data.user.bio || '',
          createdAt: data.user.createdAt || '',
        });
        setStats(data.stats);
      } catch (err) {
        toast.error(getApiErrorMessage(err, 'Failed to load profile.'));
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [toast]);

  const handleSaveProfile = async (event) => {
    event.preventDefault();
    const errors = {};
    if (!profile.name.trim() || profile.name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters.';
    }
    const emailError = validateEmail(profile.email);
    if (emailError) errors.email = emailError;

    if (Object.keys(errors).length > 0) {
      setProfileErrors(errors);
      return;
    }

    setSavingProfile(true);
    setProfileErrors({});
    try {
      const updatedUser = await userService.updateProfile({
        name: profile.name.trim(),
        email: profile.email.trim(),
        jobTitle: profile.jobTitle.trim(),
        bio: profile.bio.trim(),
      });
      updateUser(updatedUser);
      setProfile((prev) => ({
        ...prev,
        name: updatedUser.name,
        email: updatedUser.email,
        jobTitle: updatedUser.jobTitle || '',
        bio: updatedUser.bio || '',
      }));
      toast.success('Profile updated successfully.');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to update profile.'));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (event) => {
    event.preventDefault();
    const errors = {};
    if (!passwords.currentPassword) {
      errors.currentPassword = 'Current password is required.';
    }
    const newPasswordError = validatePassword(passwords.newPassword, 'New password');
    if (newPasswordError) errors.newPassword = newPasswordError;
    if (passwords.confirmPassword !== passwords.newPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }

    if (Object.keys(errors).length > 0) {
      setPasswordErrors(errors);
      return;
    }

    setSavingPassword(true);
    setPasswordErrors({});
    try {
      await userService.updateProfile({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast.success('Password changed successfully.');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to change password.'));
    } finally {
      setSavingPassword(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading profile..." />;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Profile</h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your account information and security preferences.
        </p>
      </div>

      {/* Summary card */}
      <div className="flex flex-col items-start gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-xl font-bold text-white shadow-sm">
            {getInitials(profile.name)}
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">{profile.name}</h2>
            <p className="text-sm text-slate-500">{profile.email}</p>
            <p className="mt-1 text-xs text-slate-400">
              {profile.jobTitle ? `${profile.jobTitle} · ` : ''}
              Member since {formatDate(profile.createdAt)}
            </p>
          </div>
        </div>

        {stats && (
          <div className="flex items-center gap-6 border-t border-slate-100 pt-4 sm:border-t-0 sm:pt-0">
            <div className="text-center">
              <p className="text-2xl font-bold text-slate-900">{stats.total}</p>
              <p className="text-xs font-medium text-slate-500">Total Tasks</p>
            </div>
            <div className="h-8 w-px bg-slate-200" />
            <div className="text-center">
              <p className="text-2xl font-bold text-emerald-600">{stats.completed}</p>
              <p className="text-xs font-medium text-slate-500">Completed</p>
            </div>
            <div className="h-8 w-px bg-slate-200" />
            <div className="text-center">
              <p className="text-2xl font-bold text-indigo-600">{stats.completionRate}%</p>
              <p className="text-xs font-medium text-slate-500">Done Rate</p>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Personal details form */}
        <form
          onSubmit={handleSaveProfile}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
          noValidate
        >
          <div className="mb-5 flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <User className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-900">Personal information</h3>
              <p className="text-xs text-slate-500">Update how your profile appears in TaskFlow</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label htmlFor="profile-name" className="mb-1.5 block text-sm font-medium text-slate-700">
                Full name
              </label>
              <input
                id="profile-name"
                type="text"
                value={profile.name}
                onChange={(e) => {
                  setProfile((prev) => ({ ...prev, name: e.target.value }));
                  if (profileErrors.name) setProfileErrors((prev) => ({ ...prev, name: '' }));
                }}
                className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 focus:ring-2 focus:outline-none ${
                  profileErrors.name
                    ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/20'
                }`}
              />
              {profileErrors.name && (
                <p className="mt-1 text-xs font-medium text-rose-600">{profileErrors.name}</p>
              )}
            </div>

            <div>
              <label htmlFor="profile-email" className="mb-1.5 block text-sm font-medium text-slate-700">
                Email address
              </label>
              <input
                id="profile-email"
                type="email"
                value={profile.email}
                onChange={(e) => {
                  setProfile((prev) => ({ ...prev, email: e.target.value }));
                  if (profileErrors.email) setProfileErrors((prev) => ({ ...prev, email: '' }));
                }}
                className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 focus:ring-2 focus:outline-none ${
                  profileErrors.email
                    ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/20'
                }`}
              />
              {profileErrors.email && (
                <p className="mt-1 text-xs font-medium text-rose-600">{profileErrors.email}</p>
              )}
            </div>

            <div>
              <label htmlFor="profile-title" className="mb-1.5 block text-sm font-medium text-slate-700">
                Role / Job title
              </label>
              <input
                id="profile-title"
                type="text"
                value={profile.jobTitle}
                onChange={(e) => setProfile((prev) => ({ ...prev, jobTitle: e.target.value }))}
                placeholder="e.g., Software Engineer"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="profile-bio" className="mb-1.5 block text-sm font-medium text-slate-700">
                Bio
              </label>
              <textarea
                id="profile-bio"
                rows={3}
                maxLength={250}
                value={profile.bio}
                onChange={(e) => setProfile((prev) => ({ ...prev, bio: e.target.value }))}
                placeholder="Write a short note about what you work on..."
                className="w-full resize-none rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              />
            </div>

            <div className="pt-2">
              <Button type="submit" loading={savingProfile}>
                <Save className="h-4 w-4" />
                Save changes
              </Button>
            </div>
          </div>
        </form>

        {/* Password form */}
        <form
          onSubmit={handleChangePassword}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
          noValidate
        >
          <div className="mb-5 flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
              <Lock className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-900">Change password</h3>
              <p className="text-xs text-slate-500">Use a strong password to keep your account safe</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label
                htmlFor="current-password"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Current password
              </label>
              <input
                id="current-password"
                type="password"
                value={passwords.currentPassword}
                onChange={(e) => {
                  setPasswords((prev) => ({ ...prev, currentPassword: e.target.value }));
                  if (passwordErrors.currentPassword) {
                    setPasswordErrors((prev) => ({ ...prev, currentPassword: '' }));
                  }
                }}
                className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 focus:ring-2 focus:outline-none ${
                  passwordErrors.currentPassword
                    ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/20'
                }`}
              />
              {passwordErrors.currentPassword && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {passwordErrors.currentPassword}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="new-password"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                New password
              </label>
              <input
                id="new-password"
                type="password"
                value={passwords.newPassword}
                onChange={(e) => {
                  setPasswords((prev) => ({ ...prev, newPassword: e.target.value }));
                  if (passwordErrors.newPassword) {
                    setPasswordErrors((prev) => ({ ...prev, newPassword: '' }));
                  }
                }}
                placeholder="Min. 8 chars, upper, lower & number"
                className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:outline-none ${
                  passwordErrors.newPassword
                    ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/20'
                }`}
              />
              {passwordErrors.newPassword && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {passwordErrors.newPassword}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="confirm-new-password"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Confirm new password
              </label>
              <input
                id="confirm-new-password"
                type="password"
                value={passwords.confirmPassword}
                onChange={(e) => {
                  setPasswords((prev) => ({ ...prev, confirmPassword: e.target.value }));
                  if (passwordErrors.confirmPassword) {
                    setPasswordErrors((prev) => ({ ...prev, confirmPassword: '' }));
                  }
                }}
                className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 focus:ring-2 focus:outline-none ${
                  passwordErrors.confirmPassword
                    ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/20'
                }`}
              />
              {passwordErrors.confirmPassword && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {passwordErrors.confirmPassword}
                </p>
              )}
            </div>

            <div className="pt-2">
              <Button type="submit" variant="secondary" loading={savingPassword}>
                Update password
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

