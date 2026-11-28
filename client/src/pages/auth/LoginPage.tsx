import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore.js';
import { Button } from '../../components/ui/Button.js';
import { Input } from '../../components/ui/Input.js';
import { Card } from '../../components/ui/Card.js';
import { Logo } from '../../components/ui/Logo.js';
import { Mail, Lock, AlertCircle, CheckCircle2 } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login, isLoading, error, clearError } = useAuthStore();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    clearError();

    if (!email || !password) {
      setFormError('Please fill in both email and password.');
      return;
    }

    try {
      await login(email, password);
      navigate(redirect);
    } catch (err: any) {
      setFormError(err.message || 'Failed to sign in. Please verify your credentials.');
    }
  };

  const handleQuickLogin = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
  };

  return (
    <div className="min-h-[85vh] flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <Logo size="lg" className="justify-center mb-2" />
          <h2 className="text-2xl font-serif font-bold text-ink-light dark:text-ink-dark mt-4">
            Sign In to CollabLearn
          </h2>
          <p className="text-xs text-muted-light dark:text-muted-dark mt-1">
            Access your courses, real-time live classes, and AI doubts
          </p>
        </div>

        <Card className="space-y-6">
          {(formError || error) && (
            <div className="p-3 bg-danger-surface dark:bg-danger/20 border border-danger/30 rounded-md flex items-start gap-2.5 text-danger dark:text-danger-dark text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{formError || error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email Address"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              leftIcon={<Mail className="w-4 h-4" />}
            />

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted-light dark:text-muted-dark">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs text-primary dark:text-primary-dark hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <Input
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                leftIcon={<Lock className="w-4 h-4" />}
              />
            </div>

            <Button type="submit" fullWidth isLoading={isLoading} size="md">
              Sign In
            </Button>
          </form>

          {/* Quick Demo Credentials Panel for Testers */}
          <div className="pt-4 border-t border-border-light dark:border-border-dark">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-light dark:text-muted-dark mb-2">
              Quick Test Credentials:
            </p>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <button
                type="button"
                onClick={() => handleQuickLogin('student@collablearn.local', 'Password123!')}
                className="p-1.5 border border-border-light dark:border-border-dark rounded text-left hover:border-primary/50 text-muted-light dark:text-muted-dark"
              >
                <span className="font-semibold text-ink-light dark:text-ink-dark block">Student</span>
                <span className="text-[10px]">student@...</span>
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin('teacher@collablearn.local', 'Password123!')}
                className="p-1.5 border border-border-light dark:border-border-dark rounded text-left hover:border-primary/50 text-muted-light dark:text-muted-dark"
              >
                <span className="font-semibold text-ink-light dark:text-ink-dark block">Teacher</span>
                <span className="text-[10px]">teacher@...</span>
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin('admin@collablearn.local', 'Password123!')}
                className="p-1.5 border border-border-light dark:border-border-dark rounded text-left hover:border-primary/50 text-muted-light dark:text-muted-dark"
              >
                <span className="font-semibold text-ink-light dark:text-ink-dark block">Admin</span>
                <span className="text-[10px]">admin@...</span>
              </button>
            </div>
          </div>
        </Card>

        <p className="text-center text-xs text-muted-light dark:text-muted-dark">
          Don't have an account yet?{' '}
          <Link
            to="/register"
            className="font-medium text-primary dark:text-primary-dark hover:underline"
          >
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
};

