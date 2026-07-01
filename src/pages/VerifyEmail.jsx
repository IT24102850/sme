import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Mail, ShieldCheck } from 'lucide-react';
import { Card, Button } from '../components/ui.jsx';
import { api } from '../lib/api.js';

export default function VerifyEmailPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const [loading, setLoading] = useState(Boolean(token));
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [onboardingToken, setOnboardingToken] = useState('');

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    api.verifyEmail(token)
      .then((response) => {
        if (!active) return;
        setOnboardingToken(response.onboardingToken || '');
        setDone(true);
        if (response.onboardingToken) {
          navigate(`/auth/onboarding?token=${encodeURIComponent(response.onboardingToken)}`, { replace: true });
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Could not verify email');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [navigate, token]);

  return (
    <div className="min-h-screen bg-paper px-4 py-8 md:px-8 md:py-12">
      <div className="mx-auto max-w-3xl">
        <Card className="overflow-hidden p-6 md:p-8">
          <div className="grid gap-6 md:grid-cols-[0.95fr_1.05fr] md:items-center">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-line bg-white/80 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-ink2 shadow-card">
                <Mail size={14} /> Verify email
              </div>
              <h1 className="font-display text-3xl font-semibold text-ink">Finish the verification step.</h1>
              <p className="text-sm leading-7 text-ink2">
                We verify the inbox first, then open onboarding so the trial starts only after the account is ready.
              </p>
              <div className="rounded-2xl border border-line bg-paper2 p-4 text-sm text-ink2">
                <p className="font-semibold text-ink">What happens next</p>
                <ul className="mt-2 space-y-1">
                  <li>• Email is confirmed</li>
                  <li>• Onboarding opens with business details</li>
                  <li>• Trial starts once setup is complete</li>
                </ul>
              </div>
            </div>

            <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
              {loading ? (
                <div className="space-y-3 text-sm text-ink2">
                  <div className="h-3 w-2/3 rounded-full bg-paper2 animate-pulse" />
                  <div className="h-3 w-full rounded-full bg-paper2 animate-pulse" />
                  <div className="h-3 w-5/6 rounded-full bg-paper2 animate-pulse" />
                  <p>Verifying your link...</p>
                </div>
              ) : done ? (
                <div className="space-y-4">
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-teal/10 text-teal">
                    <CheckCircle2 size={24} />
                  </div>
                  <div>
                    <p className="font-semibold text-ink">Email verified.</p>
                    <p className="mt-1 text-sm text-ink2">Opening onboarding now.</p>
                  </div>
                  {!onboardingToken && (
                    <Button type="button" onClick={() => navigate('/auth')} className="w-full justify-center">
                      Return to login
                    </Button>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-marigold/20 text-marigolddark">
                    <ShieldCheck size={24} />
                  </div>
                  <div>
                    <p className="font-semibold text-ink">Waiting for a verification link.</p>
                    <p className="mt-1 text-sm text-ink2">Open the email sent to your inbox to continue.</p>
                  </div>
                  <Button type="button" onClick={() => navigate('/auth')} className="w-full justify-center">
                    Back to sign in
                  </Button>
                </div>
              )}

              {error && <p className="mt-4 rounded-lg border border-terracotta/30 bg-terracotta/10 px-3 py-2 text-sm text-terracotta">{error}</p>}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
