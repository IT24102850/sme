import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, ShieldCheck, Sparkles, ArrowRight } from 'lucide-react';
import { getBusinessPreset, getBusinessTypes } from '../lib/business.js';
import { api } from '../lib/api.js';
import { Button, Card, Field, inputCls } from '../components/ui.jsx';

const initialType = 'generic';

export default function Onboarding() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const businessTypes = useMemo(() => getBusinessTypes(), []);
  const preset = getBusinessPreset(initialType);
  const [form, setForm] = useState({
    businessName: '',
    ownerName: '',
    businessType: initialType,
    currency: 'LKR',
    inventoryEnabled: preset.inventoryEnabled,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const activePreset = getBusinessPreset(form.businessType) || preset;

  const submit = async (event) => {
    event.preventDefault();
    if (!token) {
      setError('Missing onboarding token. Please verify your email again.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await api.completeOnboarding({ token, ...form });
      navigate('/app', { replace: true });
    } catch (err) {
      setError(err.message || 'Could not complete onboarding');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-paper px-4 py-6 md:px-8 md:py-10">
      <div className="mx-auto max-w-6xl grid gap-6 lg:grid-cols-[1.1fr_0.9fr] items-start">
        <section className="space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-line bg-white/80 px-3 py-1 text-xs font-semibold uppercase tracking-[0.25em] text-ink2 shadow-card">
            <Sparkles size={14} /> Kadey setup
          </div>
          <div>
            <p className="font-mono text-xs tracking-[0.3em] uppercase text-ink2 mb-2">Sri Lankan SME record keeping</p>
            <h1 className="font-display text-4xl md:text-5xl font-semibold text-ink leading-tight max-w-xl">
              One system for students, clients, members, and customers.
            </h1>
            <p className="mt-4 text-sm md:text-base text-ink2 max-w-2xl leading-7">
              Set up Kadey once, choose your business type, and the labels, defaults, and dashboard will adapt to your business without needing a separate build.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <Card className="p-4">
              <ShieldCheck size={18} className="text-teal mb-3" />
              <p className="font-medium text-ink mb-1">Fast to start</p>
              <p className="text-sm text-ink2">Business details, currency, and core labels in one short flow.</p>
            </Card>
            <Card className="p-4">
              <CheckCircle2 size={18} className="text-marigold mb-3" />
              <p className="font-medium text-ink mb-1">Made for phones</p>
              <p className="text-sm text-ink2">Works well between customers on a small screen.</p>
            </Card>
            <Card className="p-4">
              <ArrowRight size={18} className="text-terracotta mb-3" />
              <p className="font-medium text-ink mb-1">Easy to extend</p>
              <p className="text-sm text-ink2">New business types only need a new label preset.</p>
            </Card>
          </div>
        </section>

        <Card className="p-6 md:p-7 bg-white/95">
          <h2 className="font-display text-2xl font-semibold text-ink mb-2">Finish your setup</h2>
          <p className="text-sm text-ink2 mb-2">This takes less than a minute. Trial starts after you finish this step.</p>
          {!token && <p className="text-sm text-terracotta mb-6">No onboarding token was found. Open the link from your verification email first.</p>}

          <form onSubmit={submit}>
            <Field label="Business name">
              <input required className={inputCls} value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} placeholder="Kadey Salon" />
            </Field>
            <Field label="Owner name">
              <input className={inputCls} value={form.ownerName} onChange={(e) => setForm({ ...form, ownerName: e.target.value })} placeholder="Your name" />
            </Field>
            <Field label="Business type">
              <div className="grid gap-2">
                {businessTypes.map((type) => (
                  <label key={type.value} className={`cursor-pointer rounded-lg border px-4 py-3 text-sm transition-colors ${form.businessType === type.value ? 'border-teal bg-teal/5' : 'border-line bg-white hover:bg-paper2/50'}`}>
                    <div className="flex items-start gap-3">
                      <input
                        type="radio"
                        name="businessType"
                        className="mt-1"
                        checked={form.businessType === type.value}
                        onChange={() => setForm({ ...form, businessType: type.value, inventoryEnabled: type.inventoryEnabled })}
                      />
                      <div>
                        <p className="font-medium text-ink">{type.label}</p>
                        <p className="text-xs text-ink2 mt-1 leading-5">{type.description}</p>
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            </Field>
            <Field label="Currency">
              <select className={inputCls} value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value })}>
                <option value="LKR">LKR — Sri Lankan Rupee</option>
                <option value="USD">USD — US Dollar</option>
              </select>
            </Field>
            <label className="flex items-start gap-3 rounded-lg border border-line bg-white px-4 py-3 mb-6">
              <input
                type="checkbox"
                className="mt-1"
                checked={form.inventoryEnabled}
                onChange={(e) => setForm({ ...form, inventoryEnabled: e.target.checked })}
              />
              <span>
                <span className="block text-sm font-medium text-ink">Show stock tracking</span>
                <span className="block text-xs text-ink2 mt-1">Turn this off for service-only businesses that do not need inventory.</span>
              </span>
            </label>
            {error && <p className="mb-4 rounded-lg border border-terracotta/30 bg-terracotta/10 px-3 py-2 text-sm text-terracotta">{error}</p>}
            <Button type="submit" className="w-full justify-center" disabled={loading || !token}>
              {loading ? 'Starting trial...' : `Start with ${activePreset.label.toLowerCase()}`}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}