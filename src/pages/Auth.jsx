import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { Card } from '../components/ui.jsx';
import { api } from '../lib/api.js';
import { getBusinessTypes } from '../lib/business.js';

export default function AuthPage({ onAuthed }) {
  const navigate = useNavigate();
  const [mode, setMode] = useState('signup');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [signupSuccess, setSignupSuccess] = useState(false);
  const [businessTypes, setBusinessTypes] = useState([]);

  const [form, setForm] = useState({
    ownerName: '',
    businessName: '',
    contactNumber: '',
    businessType: 'generic',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    setBusinessTypes(getBusinessTypes());
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
    if (error) setError('');
  };

  const validateSignup = () => {
    const newErrors = {};
    if (!form.ownerName.trim()) newErrors.ownerName = 'Your name is required';
    if (!form.businessName.trim()) newErrors.businessName = 'Business name is required';
    if (!form.contactNumber.trim()) {
      newErrors.contactNumber = 'Contact number is required';
    } else if (!/^[+]?[\d\s-]{7,15}$/.test(form.contactNumber.trim())) {
      newErrors.contactNumber = 'Please enter a valid contact number';
    }
    if (!form.businessType || form.businessType === 'generic') {
      newErrors.businessType = 'Please select a business type';
    }
    if (!form.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    if (!form.password) {
      newErrors.password = 'Password is required';
    } else if (form.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }
    if (!form.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (form.password !== form.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const getDashboardRoute = (businessType) => {
    const routes = {
      generic: '/dashboard',
      retail: '/dashboard/retail',
      restaurant: '/dashboard/restaurant',
      service: '/dashboard/service',
      manufacturing: '/dashboard/manufacturing',
      healthcare: '/dashboard/healthcare',
      education: '/dashboard/education',
      construction: '/dashboard/construction',
      technology: '/dashboard/technology',
      agriculture: '/dashboard/agriculture',
    };
    return routes[businessType] || '/dashboard';
  };

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setSignupSuccess(false);

    if (mode === 'signup' && !validateSignup()) return;

    setLoading(true);
    try {
      if (mode === 'signup') {
        const payload = {
          email: form.email,
          password: form.password,
          ownerName: form.ownerName,
          businessName: form.businessName,
          contactNumber: form.contactNumber,
          businessType: form.businessType,
        };

        const signupResult = await api.signup(payload);

        // The server now auto-logs in and returns a session.
        // Store user data from the signup response.
        if (signupResult.user) {
          localStorage.setItem('kadey_user', JSON.stringify(signupResult.user));
        }
        if (signupResult.account) {
          localStorage.setItem('kadey_business_type', signupResult.account.businessType || form.businessType);
        }

        onAuthed?.();
        const dashboardRoute = getDashboardRoute(form.businessType);
        navigate(dashboardRoute, { replace: true });
      } else {
        // ✅ FIXED: Pass credentials as an object
        const response = await api.login({ email: form.email, password: form.password });
        if (response.user) localStorage.setItem('kadey_user', JSON.stringify(response.user));
        if (response.account) localStorage.setItem('kadey_business_type', response.account.businessType || 'generic');
        onAuthed?.();
        const dashboardRoute = getDashboardRoute(response.account.businessType);
        navigate(dashboardRoute, { replace: true });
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

  const inputCls = (fieldError) =>
    `w-full rounded-lg border px-3 py-2.5 text-ink placeholder-ink3 focus:outline-none focus:ring-2 focus:ring-teal/20 focus:border-teal transition-colors ${
      fieldError ? 'border-terracotta' : 'border-line'
    }`;

  return (
    <div className="min-h-screen bg-paper px-4 py-8 md:px-8 md:py-12">
      <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        {/* Left Panel */}
        <div className="space-y-4">
          <p className="font-mono text-xs uppercase tracking-[0.28em] text-ink2">Kadey account</p>
          <h1 className="font-display text-4xl font-semibold text-ink leading-tight">
            Start your business ledger in a few minutes.
          </h1>
          <p className="max-w-xl text-base leading-7 text-ink2">
            Create a business account, choose your terminology, and move straight into the dashboard with trial access and tenant isolation already in place.
          </p>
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

        {/* Right Panel - Form */}
        <Card className="p-6 md:p-8">
          <div className="flex gap-2 mb-6">
            <button
              type="button"
              onClick={() => setMode('signup')}
              className={`rounded-full px-4 py-2 text-sm font-semibold ${
                mode === 'signup' ? 'bg-teal text-white' : 'bg-paper2 text-ink2'
              }`}
            >
              Create account
            </button>
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`rounded-full px-4 py-2 text-sm font-semibold ${
                mode === 'login' ? 'bg-teal text-white' : 'bg-paper2 text-ink2'
              }`}
            >
              Log in
            </button>
          </div>

          {signupSuccess && (
            <div className="mb-4 rounded-lg border border-teal/30 bg-teal/10 px-3 py-2 text-sm text-teal-dark">
              Account created successfully! Please log in to continue.
            </div>
          )}

          <form onSubmit={submit} className="space-y-4">
            {mode === 'signup' && (
              <>
                <p className="rounded-lg border border-line bg-paper2/50 p-4 text-sm text-ink2">
                  Already have an account?{' '}
                  <button type="button" onClick={() => setMode('login')} className="font-semibold text-teal hover:text-teal-dark">
                    Log in instead.
                  </button>
                </p>

                {/* Owner Name */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-ink2 mb-1.5">Your Name</label>
                  <input
                    name="ownerName"
                    type="text"
                    value={form.ownerName}
                    onChange={handleChange}
                    placeholder="e.g. John Doe"
                    className={inputCls(errors.ownerName)}
                  />
                  {errors.ownerName && <p className="mt-1 text-sm text-terracotta">{errors.ownerName}</p>}
                </div>

                {/* Business Name */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-ink2 mb-1.5">Business Name</label>
                  <input
                    name="businessName"
                    type="text"
                    value={form.businessName}
                    onChange={handleChange}
                    placeholder="e.g. Acme Inc."
                    className={inputCls(errors.businessName)}
                  />
                  {errors.businessName && <p className="mt-1 text-sm text-terracotta">{errors.businessName}</p>}
                </div>

                {/* Contact Number */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-ink2 mb-1.5">Contact Number</label>
                  <input
                    name="contactNumber"
                    type="tel"
                    value={form.contactNumber}
                    onChange={handleChange}
                    placeholder="e.g. +94 77 123 4567"
                    className={inputCls(errors.contactNumber)}
                  />
                  {errors.contactNumber && <p className="mt-1 text-sm text-terracotta">{errors.contactNumber}</p>}
                </div>

                {/* Business Type */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-ink2 mb-1.5">Business Type</label>
                  <select
                    name="businessType"
                    value={form.businessType}
                    onChange={handleChange}
                    className={inputCls(errors.businessType)}
                  >
                    <option value="generic" disabled>Select your business type</option>
                    {businessTypes.map((type) => (
                      <option key={type.value} value={type.value}>{type.label}</option>
                    ))}
                  </select>
                  {errors.businessType && <p className="mt-1 text-sm text-terracotta">{errors.businessType}</p>}
                </div>
              </>
            )}

            {/* Email */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-ink2 mb-1.5">Email</label>
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@company.com"
                required
                className={inputCls(errors.email)}
              />
              {errors.email && <p className="mt-1 text-sm text-terracotta">{errors.email}</p>}
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-ink2 mb-1.5">Password</label>
              <div className="relative">
                <input
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Min. 8 characters"
                  required
                  className={`${inputCls(errors.password)} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink3 hover:text-ink"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-sm text-terracotta">{errors.password}</p>}
            </div>

            {/* Confirm Password (signup only) */}
            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-ink2 mb-1.5">Confirm Password</label>
                <div className="relative">
                  <input
                    name="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={form.confirmPassword}
                    onChange={handleChange}
                    placeholder="Re-enter your password"
                    className={`${inputCls(errors.confirmPassword)} pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-ink3 hover:text-ink"
                    tabIndex={-1}
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {errors.confirmPassword && <p className="mt-1 text-sm text-terracotta">{errors.confirmPassword}</p>}
              </div>
            )}

            {/* Error Banner */}
            {error && (
              <p className="rounded-lg border border-terracotta/30 bg-terracotta/10 px-3 py-2 text-sm text-terracotta">
                {error}
              </p>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-teal text-white py-2.5 rounded-lg font-semibold hover:bg-teal-dark active:bg-teal-darker disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  {mode === 'signup' ? 'Creating account...' : 'Logging in...'}
                </>
              ) : (
                mode === 'signup' ? 'Create account' : 'Log in'
              )}
            </button>
          </form>
        </Card>
      </div>
    </div>
  );
}