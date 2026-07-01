import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Field, inputCls, Button } from '../components/ui.jsx';
import { api } from '../lib/api.js';

export default function AuthPage({ onAuthed }) {
  const navigate = useNavigate();
  const [mode, setMode] = useState('signup');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    email: '',
    password: '',
  });

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (mode === 'signup') {
        const response = await api.signup(form);
        navigate(`/auth/verify?token=${encodeURIComponent(response.verificationToken || '')}`, { replace: true });
        return;
      } else {
        const response = await api.login(form);
        onAuthed?.();
        navigate('/app', { replace: true });
        return response;
      }
    } catch (err) {
      if (err?.data?.needsOnboarding && err.data.onboardingToken) {
        navigate(`/auth/onboarding?token=${encodeURIComponent(err.data.onboardingToken)}`, { replace: true });
        return;
      }
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-paper px-4 py-8 md:px-8 md:py-12">
      <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-4">
          <p className="font-mono text-xs uppercase tracking-[0.28em] text-ink2">Kadey account</p>
          <h1 className="font-display text-4xl font-semibold text-ink leading-tight">Start your business ledger in a few minutes.</h1>
          <p className="max-w-xl text-base leading-7 text-ink2">Create a business account, choose your terminology, and move straight into the dashboard with trial access and tenant isolation already in place.</p>
          <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
            <p className="text-sm font-semibold text-ink mb-2">What you get immediately</p>
            <ul className="space-y-2 text-sm text-ink2">
              <li>• 14-day trial with full access</li>
              <li>• Secure login and password reset</li>
              <li>• Business-specific terminology</li>
              <li>• Private data for each account</li>
            </ul>
          </div>
        </div>

        <Card className="p-6 md:p-8">
          <div className="flex gap-2 mb-6">
            <button type="button" onClick={() => setMode('signup')} className={`rounded-full px-4 py-2 text-sm font-semibold ${mode === 'signup' ? 'bg-teal text-white' : 'bg-paper2 text-ink2'}`}>Create account</button>
            <button type="button" onClick={() => setMode('login')} className={`rounded-full px-4 py-2 text-sm font-semibold ${mode === 'login' ? 'bg-teal text-white' : 'bg-paper2 text-ink2'}`}>Log in</button>
          </div>

          <form onSubmit={submit} className="space-y-4">
            {mode === 'signup' && (
              <>
                <div className="rounded-lg border border-line bg-paper2/50 p-4 text-sm text-ink2">
                  Sign up first. Verification and business setup happen in the next two steps.
                </div>
              </>
            )}
            <Field label="Email"><input type="email" className={inputCls} required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
            <Field label="Password"><input type="password" minLength={8} className={inputCls} required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></Field>
            {error && <p className="rounded-lg border border-terracotta/30 bg-terracotta/10 px-3 py-2 text-sm text-terracotta">{error}</p>}
            <Button type="submit" className="w-full justify-center" disabled={loading}>{loading ? 'Working...' : mode === 'signup' ? 'Create account' : 'Log in'}</Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
