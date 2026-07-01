import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, ChevronDown, CircleDollarSign, Clock3, ShieldCheck, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

const businessOptions = [
  { value: 'tuition', label: 'Tuition', left: 'Students & Classes', right: 'Students & Bookings' },
  { value: 'salon', label: 'Salon', left: 'Clients & Appointments', right: 'Clients & Bookings' },
  { value: 'gym', label: 'Gym', left: 'Members & Sessions', right: 'Members & Bookings' },
  { value: 'shop', label: 'Retail', left: 'Customers & Orders', right: 'Customers & Stock' },
  { value: 'generic', label: 'General', left: 'Customers & Records', right: 'Customers & Tasks' },
];

const featureCards = [
  { icon: Clock3, title: 'Mobile-Fast records', text: 'Add a customer or payment in a few taps, with fields kept short and plain.' },
  { icon: ShieldCheck, title: 'No training needed', text: 'Simple words, clear buttons, and layouts that feel like a digital notebook.' },
  { icon: CircleDollarSign, title: 'Export Your Data anytime', text: 'CSV export keeps owners in control and builds trust from day one.' },
];

function LogoMark() {
  return (
    <div className="flex items-center gap-2">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-[#F7F1E6] text-[#2B5D53] shadow-sm">
        <svg viewBox="0 0 48 48" className="h-6 w-6" fill="none" aria-hidden="true">
          <path d="M13 24c0-6 5-11 11-11h5c3 0 5 2 5 5v4c0 4-3 7-7 7h-3" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M32 24c3 0 6 2 6 6 0 3-2 5-5 5h-3" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M20 29c0 4 3 7 7 7h4" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="28" cy="19" r="1.6" fill="currentColor" />
        </svg>
      </div>
      <div>
        <div className="font-display text-[1.1rem] font-semibold leading-none text-ink">Kadey</div>
        <div className="text-[0.68rem] uppercase tracking-[0.28em] text-ink2">Digital ledger</div>
      </div>
    </div>
  );
}

function ReceiptIllustration() {
  return (
    <div className="relative mx-auto max-w-sm">
      <div className="absolute inset-0 -z-10 rounded-full bg-[#D8E2DC] blur-3xl opacity-70" />
      <svg viewBox="0 0 320 260" className="w-full max-w-[320px] mx-auto drop-shadow-[0_24px_40px_rgba(20,35,31,0.12)]" aria-hidden="true">
        <path d="M75 34h140l22 22v162l-22 22H75l-16-22V56z" fill="#FBF8F1" stroke="#D8CEBA" strokeWidth="2.4" />
        <path d="M215 34v22h22" fill="none" stroke="#D8CEBA" strokeWidth="2.4" />
        <path d="M78 58h132" stroke="#D8CEBA" strokeWidth="2.2" strokeDasharray="4 5" />
        <path d="M78 84h98" stroke="#D8CEBA" strokeWidth="2.2" />
        <path d="M78 104h120" stroke="#D8CEBA" strokeWidth="2.2" />
        <path d="M78 126h110" stroke="#D8CEBA" strokeWidth="2.2" />
        <path d="M78 150h126" stroke="#D8CEBA" strokeWidth="2.2" />
        <path d="M78 174h76" stroke="#D8CEBA" strokeWidth="2.2" />
        <rect x="78" y="186" width="112" height="16" rx="5" fill="#E8A33D" opacity="0.18" />
        <path d="M96 219h94" stroke="#14231F" strokeWidth="2" strokeLinecap="round" />
        <path d="M110 228h66" stroke="#14231F" strokeWidth="2" strokeLinecap="round" strokeDasharray="2 7" />
        <path d="M96 74h54" stroke="#1F6F5C" strokeWidth="2.8" strokeLinecap="round" />
      </svg>
    </div>
  );
}

function PaymentBadges() {
  const badges = ['Visa', 'Mastercard', 'Apple Pay', 'Google Pay'];
  return (
    <div className="flex flex-wrap items-center gap-2">
      {badges.map((badge) => (
        <span key={badge} className="rounded-full border border-line bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink2 shadow-sm">{badge}</span>
      ))}
    </div>
  );
}

export default function LandingPage() {
  const [businessType, setBusinessType] = useState('tuition');
  const active = useMemo(() => businessOptions.find((option) => option.value === businessType) || businessOptions[0], [businessType]);

  return (
    <div className="min-h-screen bg-[#F6F1E8] text-ink">
      <header className="sticky top-0 z-20 border-b border-black/5 bg-[#F6F1E8]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 md:px-8">
          <LogoMark />
          <nav className="hidden items-center gap-7 text-sm font-medium text-ink2 md:flex">
            <a href="#tour" className="transition-colors hover:text-ink">Tour</a>
            <a href="#pricing" className="transition-colors hover:text-ink">Pricing</a>
            <a href="#support" className="transition-colors hover:text-ink">Support</a>
          </nav>
          <Link to="/auth" className="rounded-lg bg-[#2D6E63] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#24574F]">
            Get Started Free
          </Link>
        </div>
      </header>

      <main>
        <section id="tour" className="mx-auto max-w-6xl px-4 pb-10 pt-8 md:px-8 md:pb-16 md:pt-12">
          <div className="rounded-[2rem] border border-black/5 bg-[linear-gradient(180deg,#F9F5EC_0%,#F7F1E5_100%)] px-4 py-8 shadow-[0_30px_80px_rgba(20,35,31,0.08)] md:px-10 md:py-12">
            <div className="mx-auto max-w-4xl text-center">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-line bg-white/85 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-ink2 shadow-sm">
                <Sparkles size={14} /> Built for Sri Lankan SMEs
              </div>
              <h1 className="mx-auto max-w-4xl text-balance font-display text-4xl font-semibold leading-tight text-ink md:text-5xl">
                Kadey: Replace Paper and WhatsApp. Ditch the Clutter, Keep the Customers.
              </h1>
              <p className="mx-auto mt-4 max-w-2xl text-pretty text-base leading-7 text-ink2 md:text-lg">
                A clean digital ledger for tuition classes, salons, gyms, shops, and general small businesses. Fast to use, easy to trust, and designed for mobile-first record keeping.
              </p>
            </div>

            <div className="mt-10 grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
              <div className="rounded-[1.6rem] border border-line bg-white/80 p-5 shadow-[0_18px_40px_rgba(20,35,31,0.08)] md:p-7">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-ink2">Business Type</p>
                    <p className="mt-1 text-sm text-ink2">Pick one and the labels adapt instantly.</p>
                  </div>
                  <div className="inline-flex items-center gap-2 rounded-full border border-line bg-paper px-3 py-1 text-xs font-semibold text-ink2">
                    <ChevronDown size={14} /> Live preview
                  </div>
                </div>

                <div className="grid gap-4 xl:grid-cols-[1fr_auto_1fr] xl:items-center">
                  <div className="rounded-2xl border border-line bg-[#F6EFE0] p-4 text-center shadow-sm">
                    <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-[#2D6E63] shadow-sm">
                      <svg viewBox="0 0 48 48" className="h-8 w-8" fill="none" aria-hidden="true">
                        <path d="M13 24c0-6 5-11 11-11h5c3 0 5 2 5 5v4c0 4-3 7-7 7h-3" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M32 24c3 0 6 2 6 6 0 3-2 5-5 5h-3" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M20 29c0 4 3 7 7 7h4" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                    <p className="text-sm font-semibold text-ink">{active.left}</p>
                    <p className="mt-1 text-xs text-ink2">Kadey adapts from the moment you choose your business type.</p>
                  </div>

                  <div className="flex flex-col items-center gap-2 py-2 text-ink2">
                    <div className="text-xs font-semibold uppercase tracking-[0.22em]">Business Type</div>
                    <div className="relative w-44">
                      <select
                        value={businessType}
                        onChange={(event) => setBusinessType(event.target.value)}
                        className="w-full appearance-none rounded-lg border border-line bg-white px-3 py-2 text-sm font-medium text-ink shadow-sm outline-none"
                      >
                        {businessOptions.map((option) => (
                          <option key={option.value} value={option.value}>{option.label}</option>
                        ))}
                      </select>
                      <ChevronDown size={14} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink2" />
                    </div>
                    <div className="flex h-8 items-center">
                      <ArrowRight size={18} className="text-[#2D6E63]" />
                    </div>
                  </div>

                  <div className="rounded-2xl border border-line bg-[#E9F0EC] p-4 text-center shadow-sm">
                    <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-[#2D6E63] shadow-sm">
                      <svg viewBox="0 0 48 48" className="h-8 w-8" fill="none" aria-hidden="true">
                        <circle cx="16" cy="22" r="5" stroke="currentColor" strokeWidth="2.6" />
                        <circle cx="31" cy="17" r="3.8" stroke="currentColor" strokeWidth="2.6" />
                        <path d="M9 36c1.8-5.2 5.4-8 11-8s9.2 2.8 11 8" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
                        <path d="M27 27c1.6-3.1 4.1-4.6 7.5-4.6 2.6 0 4.8.8 6.5 2.5" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
                      </svg>
                    </div>
                    <p className="text-sm font-semibold text-ink">{active.right}</p>
                    <p className="mt-1 text-xs text-ink2">Same core system, different business language.</p>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                  <span className="rounded-full border border-line bg-paper px-3 py-1 text-xs font-semibold text-ink2">Students &amp; Classes</span>
                  <span className="text-ink2">→</span>
                  <span className="rounded-full border border-line bg-paper px-3 py-1 text-xs font-semibold text-ink2">Members &amp; Bookings</span>
                  <span className="text-ink2">→</span>
                  <span className="rounded-full border border-line bg-paper px-3 py-1 text-xs font-semibold text-ink2">Customers &amp; Payments</span>
                </div>

                <div className="mt-6 flex justify-center">
                  <Link to="/auth" className="rounded-lg bg-[#2D6E63] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#24574F]">
                    Pick Your Business Type
                  </Link>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
                {featureCards.map(({ icon: Icon, title, text }) => (
                  <div key={title} className="rounded-2xl border border-line bg-white/88 p-4 shadow-[0_14px_30px_rgba(20,35,31,0.06)]">
                    <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#F2E6CE] text-[#2D6E63]">
                      <Icon size={18} />
                    </div>
                    <p className="font-semibold text-ink">{title}</p>
                    <p className="mt-1 text-sm leading-6 text-ink2">{text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="pricing" className="mx-auto max-w-6xl px-4 py-8 md:px-8 md:py-12">
          <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.3em] text-ink2">Why Kadey?</p>
              <h2 className="mt-2 font-display text-3xl font-semibold text-ink md:text-4xl">Trustworthy, readable, and closer to a real ledger than a flashy dashboard.</h2>
              <p className="mt-4 max-w-xl text-base leading-7 text-ink2">
                Kadey is designed to feel reliable to business owners who are used to paper notebooks. The interface stays clear, dense, and simple, so the important part is always visible first.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                {['Fast on mobile', 'Plain-language controls', 'Export your data anytime'].map((item) => (
                  <span key={item} className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-sm font-medium text-ink2 shadow-sm">
                    <CheckCircle2 size={15} className="text-[#2D6E63]" /> {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-[2rem] border border-line bg-white/85 p-6 shadow-[0_18px_45px_rgba(20,35,31,0.08)] md:p-8">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-ink2">Receipt style</p>
                  <p className="mt-1 font-display text-2xl font-semibold text-ink">Simple line-art, not decoration for decoration’s sake</p>
                </div>
              </div>
              <ReceiptIllustration />
            </div>
          </div>
        </section>

        <section id="support" className="mx-auto max-w-6xl px-4 py-8 md:px-8 md:py-12">
          <div className="grid gap-4 rounded-[2rem] border border-line bg-white/90 p-6 shadow-[0_18px_45px_rgba(20,35,31,0.08)] md:grid-cols-[1.1fr_0.9fr] md:p-8">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.28em] text-ink2">Monetization ready</p>
              <h3 className="mt-2 font-display text-3xl font-semibold text-ink">Built to support free trials now and PayHere billing later.</h3>
              <p className="mt-3 max-w-2xl text-base leading-7 text-ink2">
                The first version can be simple and useful. Kadey can start with a free tier, then add paid subscriptions once real SMEs trust it enough to pay for the speed.
              </p>
            </div>
            <div className="rounded-[1.5rem] border border-line bg-[#F6F1E8] p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-ink2">Supported payments</p>
                  <p className="mt-1 text-sm text-ink2">Ready for local collection and familiar card brands.</p>
                </div>
                <div className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#2D6E63] shadow-sm">PayHere</div>
              </div>
              <div className="mt-4">
                <PaymentBadges />
              </div>
              <div className="mt-5 rounded-2xl border border-line bg-white p-4 shadow-sm">
                <p className="text-sm font-semibold text-ink">Developed for Sri Lankan SMEs</p>
                <p className="mt-1 text-sm leading-6 text-ink2">Practical, trustworthy, and designed to work on a slow connection between customers.</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-black/5 bg-[#F3EDE0]">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 md:grid-cols-[1fr_auto] md:items-end md:px-8">
          <div>
            <LogoMark />
            <div className="mt-4 grid gap-2 text-sm text-ink2 md:grid-cols-3">
              <div>
                <p className="font-semibold text-ink">Contact info</p>
                <p>+123 456 789</p>
                <p>hello@kadey.lk</p>
                <p>www.kadey.lk</p>
              </div>
              <div>
                <p className="font-semibold text-ink">Payment</p>
                <p>PayHere integration ready</p>
              </div>
              <div>
                <p className="font-semibold text-ink">Status</p>
                <p>Designed for trusted SME record keeping</p>
              </div>
            </div>
          </div>
          <div className="flex flex-col items-start gap-3 md:items-end">
            <div className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#2D6E63] shadow-sm">PayHere</div>
            <PaymentBadges />
            <p className="text-xs uppercase tracking-[0.22em] text-ink2">Developed for Sri Lankan SMEs</p>
          </div>
        </div>
      </footer>
    </div>
  );
}