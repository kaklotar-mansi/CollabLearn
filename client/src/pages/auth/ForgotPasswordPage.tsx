import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api.js';
import { Card } from '../../components/ui/Card.js';
import { Button } from '../../components/ui/Button.js';
import { Input } from '../../components/ui/Input.js';
import { Logo } from '../../components/ui/Logo.js';
import { Mail, CheckCircle2, AlertCircle } from 'lucide-react';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    setError(null);

    try {
      await api.post('/auth/forgot-password', { email });
      setSubmitted(true);
    } catch (err: any) {
      setError(err.message || 'Failed to request password reset.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center py-12 px-4">
      <div className="max-w-md w-full space-y-6">
        <div className="text-center">
          <Logo size="lg" className="justify-center mb-2" />
          <h2 className="text-2xl font-serif font-bold text-ink-light dark:text-ink-dark mt-4">
            Reset Password
          </h2>
          <p className="text-xs text-muted-light dark:text-muted-dark mt-1">
            Enter your email to receive recovery instructions
          </p>
        </div>

        <Card className="space-y-6">
          {submitted ? (
            <div className="text-center space-y-4 py-4">
              <div className="w-12 h-12 rounded-full bg-success-surface text-success mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="font-serif font-bold text-lg text-ink-light dark:text-ink-dark">
                Check Your Inbox
              </h3>
              <p className="text-xs text-muted-light dark:text-muted-dark leading-relaxed">
                If an account matches <strong>{email}</strong>, we have dispatched a password reset link. In development, check the server console for Ethereal email previews.
              </p>
              <Link to="/login" className="inline-block pt-2">
                <Button variant="outline" size="sm">
                  Back to Sign In
                </Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 bg-danger-surface dark:bg-danger/20 border border-danger/30 rounded-md flex items-start gap-2.5 text-danger text-xs">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <Input
                label="Email Address"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                leftIcon={<Mail className="w-4 h-4" />}
              />

              <Button type="submit" fullWidth isLoading={loading} size="md">
                Send Reset Instructions
              </Button>
            </form>
          )}
        </Card>

        <p className="text-center text-xs text-muted-light dark:text-muted-dark">
          Remember your credentials?{' '}
          <Link to="/login" className="font-medium text-primary hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};

