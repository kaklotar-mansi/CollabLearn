import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { api } from '../../lib/api.js';
import { Card } from '../../components/ui/Card.js';
import { Button } from '../../components/ui/Button.js';
import { Logo } from '../../components/ui/Logo.js';
import { CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

export const VerifyEmailPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!token) {
      setLoading(false);
      setMessage('Missing verification token. Please check the link in your email.');
      return;
    }

    api
      .get(`/auth/verify-email?token=${token}`)
      .then((res: any) => {
        setSuccess(true);
        setMessage(res.message || 'Email successfully verified! You earned 25 XP.');
      })
      .catch((err: any) => {
        setSuccess(false);
        setMessage(err.message || 'Verification token is invalid or has expired.');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [token]);

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center py-12 px-4">
      <div className="max-w-md w-full space-y-6 text-center">
        <Logo size="lg" className="justify-center" />

        <Card className="p-8 space-y-5">
          {loading ? (
            <div className="py-8 space-y-3">
              <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto" />
              <p className="text-xs text-muted-light dark:text-muted-dark">
                Verifying your email address...
              </p>
            </div>
          ) : success ? (
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-full bg-success-surface text-success mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="font-serif font-bold text-xl text-ink-light dark:text-ink-dark">
                Email Verified!
              </h3>
              <p className="text-xs text-muted-light dark:text-muted-dark leading-relaxed">
                {message}
              </p>
              <Link to="/courses" className="inline-block pt-2">
                <Button variant="primary" size="md">
                  Browse Courses
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-full bg-danger-surface text-danger mx-auto flex items-center justify-center">
                <AlertCircle className="w-6 h-6" />
              </div>
              <h3 className="font-serif font-bold text-xl text-ink-light dark:text-ink-dark">
                Verification Failed
              </h3>
              <p className="text-xs text-muted-light dark:text-muted-dark leading-relaxed">
                {message}
              </p>
              <Link to="/login" className="inline-block pt-2">
                <Button variant="secondary" size="md">
                  Return to Sign In
                </Button>
              </Link>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

