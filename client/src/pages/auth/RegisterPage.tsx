import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore.js';
import { Button } from '../../components/ui/Button.js';
import { Input } from '../../components/ui/Input.js';
import { Card } from '../../components/ui/Card.js';
import { Logo } from '../../components/ui/Logo.js';
import { Badge } from '../../components/ui/Badge.js';
import { Mail, Lock, User as UserIcon, BookOpen, GraduationCap, AlertCircle, Info } from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const { register, isLoading, error, clearError } = useAuthStore();
  const navigate = useNavigate();

  const [role, setRole] = useState<'student' | 'teacher'>('student');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [headline, setHeadline] = useState('');
  const [bio, setBio] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    clearError();

    if (!name || !email || !password) {
      setFormError('Please fill in all required fields.');
      return;
    }

    if (password.length < 6) {
      setFormError('Password must be at least 6 characters.');
      return;
    }

    try {
      await register({
        name,
        email,
        password,
        role,
        headline: headline.trim() || undefined,
        bio: bio.trim() || undefined,
      });
      navigate('/');
    } catch (err: any) {
      setFormError(err.message || 'Failed to create account.');
    }
  };

  return (
    <div className="min-h-[85vh] flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <Logo size="lg" className="justify-center mb-2" />
          <h2 className="text-2xl font-serif font-bold text-ink-light dark:text-ink-dark mt-4">
            Create your Account
          </h2>
          <p className="text-xs text-muted-light dark:text-muted-dark mt-1">
            Join the CollabLearn academic community
          </p>
        </div>

        <Card className="space-y-6">
          {/* Role Selection Tabs */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted-light dark:text-muted-dark">
              Registering As
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRole('student')}
                className={`flex items-center justify-center gap-2 py-2 px-3 rounded-md border text-xs font-medium transition-all ${
                  role === 'student'
                    ? 'border-primary bg-primary-surface dark:bg-primary-darkSurface text-primary dark:text-primary-dark ring-1 ring-primary'
                    : 'border-border-light dark:border-border-dark text-muted-light hover:bg-canvas-light'
                }`}
              >
                <BookOpen className="w-4 h-4" />
                <span>Student</span>
              </button>
              <button
                type="button"
                onClick={() => setRole('teacher')}
                className={`flex items-center justify-center gap-2 py-2 px-3 rounded-md border text-xs font-medium transition-all ${
                  role === 'teacher'
                    ? 'border-primary bg-primary-surface dark:bg-primary-darkSurface text-primary dark:text-primary-dark ring-1 ring-primary'
                    : 'border-border-light dark:border-border-dark text-muted-light hover:bg-canvas-light'
                }`}
              >
                <GraduationCap className="w-4 h-4" />
                <span>Instructor</span>
              </button>
            </div>
            {role === 'teacher' && (
              <div className="p-2.5 bg-accent-surface dark:bg-accent-darkSurface border border-accent/30 rounded-md flex items-start gap-2 text-[11px] text-amber-900 dark:text-accent-dark">
                <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>
                  Instructor accounts undergo administrative approval before courses and live classes can be published.
                </span>
              </div>
            )}
          </div>

          {(formError || error) && (
            <div className="p-3 bg-danger-surface dark:bg-danger/20 border border-danger/30 rounded-md flex items-start gap-2.5 text-danger dark:text-danger-dark text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{formError || error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Full Name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Maya Patel"
              leftIcon={<UserIcon className="w-4 h-4" />}
            />

            <Input
              label="Email Address"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@domain.com"
              leftIcon={<Mail className="w-4 h-4" />}
            />

            <Input
              label="Password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              leftIcon={<Lock className="w-4 h-4" />}
            />

            <Input
              label="Headline (Optional)"
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder={
                role === 'teacher'
                  ? 'e.g. Distributed Systems Researcher & Educator'
                  : 'e.g. 3rd Year Computer Engineering Student'
              }
            />

            <Button type="submit" fullWidth isLoading={isLoading} size="md">
              Create {role === 'teacher' ? 'Instructor' : 'Student'} Account
            </Button>
          </form>
        </Card>

        <p className="text-center text-xs text-muted-light dark:text-muted-dark">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-medium text-primary dark:text-primary-dark hover:underline"
          >
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};

