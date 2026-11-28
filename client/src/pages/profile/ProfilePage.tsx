import React, { useState } from 'react';
import { useAuthStore } from '../../store/useAuthStore.js';
import { api } from '../../lib/api.js';
import { Card } from '../../components/ui/Card.js';
import { Button } from '../../components/ui/Button.js';
import { Input } from '../../components/ui/Input.js';
import { Badge } from '../../components/ui/Badge.js';
import {
  User as UserIcon,
  Mail,
  Shield,
  Flame,
  Zap,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  Save,
} from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const { user, updateUser } = useAuthStore();

  const [activeTab, setActiveTab] = useState<'details' | 'security'>('details');

  // Profile Form state
  const [name, setName] = useState(user?.name || '');
  const [headline, setHeadline] = useState(user?.headline || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Password Form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isChangingPass, setIsChangingPass] = useState(false);
  const [passSuccess, setPassSuccess] = useState<string | null>(null);
  const [passError, setPassError] = useState<string | null>(null);

  if (!user) return null;

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSuccess(null);
    setProfileError(null);
    setIsSavingProfile(true);

    try {
      const res = await api.put<{ user: any }>('/auth/profile', {
        name,
        headline,
        bio,
        avatarUrl,
      });
      updateUser(res.user);
      setProfileSuccess('Profile updated successfully.');
    } catch (err: any) {
      setProfileError(err.message || 'Failed to update profile.');
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassSuccess(null);
    setPassError(null);

    if (newPassword.length < 6) {
      setPassError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPassError('New passwords do not match.');
      return;
    }

    setIsChangingPass(true);
    try {
      const res = await api.put<{ message: string }>('/auth/change-password', {
        currentPassword,
        newPassword,
      });
      setPassSuccess(res.message || 'Password changed successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setPassError(err.message || 'Failed to update password.');
    } finally {
      setIsChangingPass(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header Banner */}
      <div className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg p-6 mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-primary/10 dark:bg-primary-dark/20 flex items-center justify-center text-primary dark:text-primary-dark font-serif text-2xl font-bold overflow-hidden border border-border-light dark:border-border-dark">
            {user.avatarUrl ? (
              <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
            ) : (
              user.name.charAt(0).toUpperCase()
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-serif font-bold text-ink-light dark:text-ink-dark">
                {user.name}
              </h1>
              <Badge variant={user.role === 'admin' ? 'danger' : user.role === 'teacher' ? 'accent' : 'primary'} size="sm">
                {user.role.toUpperCase()}
              </Badge>
              {user.isEmailVerified ? (
                <Badge variant="success" size="sm">
                  Verified
                </Badge>
              ) : (
                <Badge variant="outline" size="sm">
                  Unverified
                </Badge>
              )}
            </div>
            <p className="text-xs text-muted-light dark:text-muted-dark mt-0.5">{user.email}</p>
            {user.headline && (
              <p className="text-xs text-ink-light/80 dark:text-ink-dark/80 mt-1 italic">
                {user.headline}
              </p>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-4 text-xs">
          <div className="text-center p-2.5 px-4 bg-canvas-light dark:bg-canvas-dark rounded-md border border-border-light dark:border-border-dark">
            <div className="flex items-center justify-center gap-1 font-bold text-sm text-primary dark:text-primary-dark">
              <Zap className="w-4 h-4 fill-primary/20" />
              <span>{user.xp}</span>
            </div>
            <span className="text-[11px] text-muted-light dark:text-muted-dark">Total XP</span>
          </div>
          <div className="text-center p-2.5 px-4 bg-canvas-light dark:bg-canvas-dark rounded-md border border-border-light dark:border-border-dark">
            <div className="flex items-center justify-center gap-1 font-bold text-sm text-amber-600 dark:text-accent-dark">
              <Flame className="w-4 h-4 fill-amber-500/20" />
              <span>{user.streakCount}d</span>
            </div>
            <span className="text-[11px] text-muted-light dark:text-muted-dark">Current Streak</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border-light dark:border-border-dark mb-6 gap-6 text-sm font-medium">
        <button
          onClick={() => setActiveTab('details')}
          className={`pb-3 transition-colors border-b-2 -mb-px ${
            activeTab === 'details'
              ? 'border-primary text-primary dark:text-primary-dark font-semibold'
              : 'border-transparent text-muted-light hover:text-ink-light'
          }`}
        >
          Profile Information
        </button>
        <button
          onClick={() => setActiveTab('security')}
          className={`pb-3 transition-colors border-b-2 -mb-px ${
            activeTab === 'security'
              ? 'border-primary text-primary dark:text-primary-dark font-semibold'
              : 'border-transparent text-muted-light hover:text-ink-light'
          }`}
        >
          Security & Password
        </button>
      </div>

      {activeTab === 'details' ? (
        <Card>
          {profileSuccess && (
            <div className="mb-4 p-3 bg-success-surface dark:bg-success/20 border border-success/30 rounded-md flex items-center gap-2 text-success dark:text-success-dark text-xs">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{profileSuccess}</span>
            </div>
          )}
          {profileError && (
            <div className="mb-4 p-3 bg-danger-surface dark:bg-danger/20 border border-danger/30 rounded-md flex items-center gap-2 text-danger text-xs">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{profileError}</span>
            </div>
          )}

          <form onSubmit={handleProfileSubmit} className="space-y-4">
            <Input
              label="Full Name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <Input
              label="Professional / Academic Headline"
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="e.g. Full-Stack Developer & CS Enthusiast"
            />

            <Input
              label="Avatar Image URL"
              type="url"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="https://example.com/avatar.jpg"
              helperText="Provide a direct link to an avatar image (Unsplash, GitHub, Gravatar)"
            />

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted-light dark:text-muted-dark">
                About / Bio
              </label>
              <textarea
                rows={4}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Share your learning goals, background, or teaching focus..."
                className="w-full p-3 text-sm bg-surface-light dark:bg-surface-dark text-ink-light dark:text-ink-dark border border-border-light dark:border-border-dark rounded-md focus:outline-none focus:ring-2 focus:ring-primary placeholder:text-muted-light/60"
              />
            </div>

            <div className="pt-2 flex justify-end">
              <Button type="submit" isLoading={isSavingProfile} leftIcon={<Save className="w-4 h-4" />}>
                Save Changes
              </Button>
            </div>
          </form>
        </Card>
      ) : (
        <Card>
          {passSuccess && (
            <div className="mb-4 p-3 bg-success-surface dark:bg-success/20 border border-success/30 rounded-md flex items-center gap-2 text-success dark:text-success-dark text-xs">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{passSuccess}</span>
            </div>
          )}
          {passError && (
            <div className="mb-4 p-3 bg-danger-surface dark:bg-danger/20 border border-danger/30 rounded-md flex items-center gap-2 text-danger text-xs">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{passError}</span>
            </div>
          )}

          <form onSubmit={handlePasswordSubmit} className="space-y-4 max-w-md">
            <Input
              label="Current Password"
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              leftIcon={<KeyRound className="w-4 h-4" />}
            />

            <Input
              label="New Password"
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="At least 6 characters"
              leftIcon={<KeyRound className="w-4 h-4" />}
            />

            <Input
              label="Confirm New Password"
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repeat new password"
              leftIcon={<KeyRound className="w-4 h-4" />}
            />

            <div className="pt-2">
              <Button type="submit" isLoading={isChangingPass}>
                Update Password
              </Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
};

