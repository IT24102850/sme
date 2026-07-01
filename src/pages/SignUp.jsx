import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { signup } from '../api';
import { getBusinessTypes } from '../lib/business';

export default function SignUp() {
  const navigate = useNavigate();
  const [businessTypes, setBusinessTypes] = useState([]);

  useEffect(() => {
    setBusinessTypes(getBusinessTypes());
  }, []);

  // Form state
  const [formData, setFormData] = useState({
    ownerName: '',
    businessName: '',
    contactNumber: '',
    businessType: 'generic',
    email: '',
    password: '',
    confirmPassword: '',
  });

  // UI state
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    
    // Clear field error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    // Clear server error when user makes any change
    if (serverError) setServerError('');
  };

  // Validate Step 1 fields
  const validateForm = () => {
    const newErrors = {};

    if (!formData.ownerName.trim()) {
      newErrors.ownerName = 'Your name is required';
    }

    if (!formData.businessName.trim()) {
      newErrors.businessName = 'Business name is required';
    }

    if (!formData.contactNumber.trim()) {
      newErrors.contactNumber = 'Contact number is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    if (!validateForm()) return;

    setIsLoading(true);
    try {
      const payload = {
        email: formData.email,
        password: formData.password,
        ownerName: formData.ownerName,
        businessName: formData.businessName,
        contactNumber: formData.contactNumber,
        businessType: formData.businessType,
      };
      console.log('Submitting form data:', payload);
      const result = await signup(payload);
      console.log('Sign-up successful:', result);

      // On successful sign-up & login, redirect to the dashboard
      navigate('/dashboard');
    } catch (err) {
      console.error('Sign-up error:', err);
      setServerError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 flex">
      {/* Left Panel - Content */}
      <div className="hidden lg:flex lg:w-1/2 bg-stone-100 p-12 flex-col justify-between">
        <div>
          <p className="text-xs font-medium text-stone-500 uppercase tracking-widest mb-8">
            Kadey Account
          </p>
          <h1 className="text-4xl font-serif text-stone-900 leading-tight mb-6">
            Start your business ledger in a few minutes.
          </h1>
          <p className="text-stone-600 text-lg leading-relaxed">
            Create a business account, choose your terminology, and move straight into the dashboard with trial access and tenant isolation already in place.
          </p>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-stone-200">
          <h3 className="font-medium text-stone-900 mb-4">What you get immediately</h3>
          <ul className="space-y-3">
            {[
              '14-day trial with full access',
              'Secure login and password reset',
              'Business-specific terminology',
              'Private data for each account',
            ].map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm text-stone-600">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          {/* Mobile header */}
          <div className="lg:hidden mb-8">
            <p className="text-xs font-medium text-stone-500 uppercase tracking-widest mb-4">
              Kadey Account
            </p>
            <h1 className="text-2xl font-serif text-stone-900">
              Start your business ledger
            </h1>
          </div>

          {/* Tab switcher */}
          <div className="flex gap-2 mb-8">
            <button
              type="button"
              className="px-4 py-2 rounded-full text-sm font-medium bg-emerald-700 text-white"
            >
              Create account
            </button>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="px-4 py-2 rounded-full text-sm font-medium text-stone-600 hover:bg-stone-100 transition-colors"
            >
              Log in
            </button>
          </div>

          {/* Info box */}
          {/* This info box is no longer needed as we do a single-step signup */}

          {/* Server error banner */}
          {serverError && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {serverError}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Owner Name */}
            <div>
              <label
                htmlFor="ownerName"
                className="block text-xs font-medium text-stone-500 uppercase tracking-wider mb-1.5"
              >
                Your Name
              </label>
              <input
                id="ownerName"
                name="ownerName"
                type="text"
                value={formData.ownerName}
                onChange={handleChange}
                placeholder="e.g. John Doe"
                autoComplete="name"
                className={`w-full px-3 py-2.5 bg-white border rounded-lg text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors ${
                  errors.ownerName ? 'border-red-300' : 'border-stone-200'
                }`}
              />
              {errors.ownerName && <p className="mt-1.5 text-sm text-red-600">{errors.ownerName}</p>}
            </div>

            {/* Business Name */}
            <div>
              <label
                htmlFor="businessName"
                className="block text-xs font-medium text-stone-500 uppercase tracking-wider mb-1.5"
              >
                Business Name
              </label>
              <input
                id="businessName"
                name="businessName"
                type="text"
                value={formData.businessName}
                onChange={handleChange}
                placeholder="e.g. Acme Inc."
                className={`w-full px-3 py-2.5 bg-white border rounded-lg text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors ${
                  errors.businessName ? 'border-red-300' : 'border-stone-200'
                }`}
              />
              {errors.businessName && <p className="mt-1.5 text-sm text-red-600">{errors.businessName}</p>}
            </div>

            {/* Contact Number */}
            <div>
              <label
                htmlFor="contactNumber"
                className="block text-xs font-medium text-stone-500 uppercase tracking-wider mb-1.5"
              >
                Contact Number
              </label>
              <input
                id="contactNumber"
                name="contactNumber"
                type="tel"
                value={formData.contactNumber}
                onChange={handleChange}
                placeholder="e.g. 0771234567"
                autoComplete="tel"
                className={`w-full px-3 py-2.5 bg-white border rounded-lg text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors ${
                  errors.contactNumber ? 'border-red-300' : 'border-stone-200'
                }`}
              />
              {errors.contactNumber && <p className="mt-1.5 text-sm text-red-600">{errors.contactNumber}</p>}
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="block text-xs font-medium text-stone-500 uppercase tracking-wider mb-1.5"
              >
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@company.com"
                autoComplete="email"
                className={`w-full px-3 py-2.5 bg-white border rounded-lg text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors ${
                  errors.email ? 'border-red-300' : 'border-stone-200'
                }`}
              />
              {errors.email && (
                <p className="mt-1.5 text-sm text-red-600">{errors.email}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="block text-xs font-medium text-stone-500 uppercase tracking-wider mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Min. 8 characters"
                  autoComplete="new-password"
                  className={`w-full px-3 py-2.5 bg-white border rounded-lg text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors pr-10 ${
                    errors.password ? 'border-red-300' : 'border-stone-200'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 transition-colors"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1.5 text-sm text-red-600">{errors.password}</p>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label
                htmlFor="confirmPassword"
                className="block text-xs font-medium text-stone-500 uppercase tracking-wider mb-1.5"
              >
                Confirm Password
              </label>
              <div className="relative">
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Re-enter your password"
                  autoComplete="new-password"
                  className={`w-full px-3 py-2.5 bg-white border rounded-lg text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors pr-10 ${
                    errors.confirmPassword ? 'border-red-300' : 'border-stone-200'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 transition-colors"
                  tabIndex={-1}
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="mt-1.5 text-sm text-red-600">{errors.confirmPassword}</p>
              )}
            </div>

            {/* Business Type Dropdown */}
            <div>
              <label
                htmlFor="businessType"
                className="block text-xs font-medium text-stone-500 uppercase tracking-wider mb-1.5"
              >
                Business Type
              </label>
              <select
                id="businessType"
                name="businessType"
                value={formData.businessType}
                onChange={handleChange}
                className={`w-full px-3 py-2.5 bg-white border rounded-lg text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors ${
                  errors.businessType ? 'border-red-300' : 'border-stone-200'
                }`}
              >
                {businessTypes.map((type) => (
                  <option key={type.value} value={type.value}>{type.label}</option>
                ))}
              </select>
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-emerald-700 text-white py-2.5 rounded-lg font-medium hover:bg-emerald-800 active:bg-emerald-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Creating account...
                </>
              ) : (
                'Create account'
              )}
            </button>
          </form>

          {/* Footer */}
          <p className="mt-6 text-center text-sm text-stone-500">
            Already have an account?{' '}
            <button
              onClick={() => navigate('/login')}
              className="text-emerald-700 hover:text-emerald-800 font-medium"
            >
              Log in
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}