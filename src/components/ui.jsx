import React from 'react';
import { X } from 'lucide-react';

export function Card({ children, className = '', edge = true }) {
  return (
    <div className={`bg-white border border-line rounded-lg shadow-card ${edge ? 'receipt-edge' : ''} ${className}`}>
      {children}
    </div>
  );
}

const STAMP_COLORS = {
  paid: 'text-teal',
  booked: 'text-teal',
  completed: 'text-ink2',
  due: 'text-terracotta',
  cancelled: 'text-ink2',
  low: 'text-terracotta',
  ok: 'text-teal',
};

export function Stamp({ children, tone = 'ok' }) {
  return <span className={`stamp ${STAMP_COLORS[tone] || 'text-ink2'}`}>{children}</span>;
}

export function PageHeader({ eyebrow, title, action }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
      <div>
        {eyebrow && <p className="font-mono text-xs tracking-widest uppercase text-ink2 mb-1">{eyebrow}</p>}
        <h1 className="font-display text-3xl font-semibold text-ink">{title}</h1>
      </div>
      {action}
    </div>
  );
}

export function Button({ children, variant = 'primary', className = '', ...props }) {
  const base = 'inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed';
  const variants = {
    primary: 'bg-teal text-white hover:bg-tealdark',
    accent: 'bg-marigold text-ink hover:bg-marigolddark',
    ghost: 'bg-transparent text-ink2 hover:bg-paper2 border border-line',
    danger: 'bg-transparent text-terracotta hover:bg-terracotta/10 border border-terracotta/30',
  };
  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}

export function Modal({ open, onClose, title, children, wide }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-ink/40" onClick={onClose} />
      <div className={`relative bg-paper border border-line rounded-lg shadow-card w-full ${wide ? 'max-w-2xl' : 'max-w-md'} max-h-[88vh] overflow-y-auto receipt-edge`}>
        <div className="flex items-center justify-between px-6 pt-6 pb-4 dashed-divider">
          <h2 className="font-display text-xl font-semibold text-ink">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="text-ink2 hover:text-ink p-1 rounded">
            <X size={18} />
          </button>
        </div>
        <div className="p-6 pt-4">{children}</div>
      </div>
    </div>
  );
}

export function Field({ label, children }) {
  return (
    <label className="block mb-4">
      <span className="block text-xs font-semibold uppercase tracking-wide text-ink2 mb-1.5">{label}</span>
      {children}
    </label>
  );
}

export const inputCls = 'w-full border border-line rounded-md px-3 py-2 text-sm bg-white focus:border-teal outline-none';

export function EmptyState({ title, hint, action }) {
  return (
    <div className="text-center py-16 px-6 border border-dashed border-line rounded-lg bg-white/60">
      <p className="font-display text-lg text-ink mb-1">{title}</p>
      {hint && <p className="text-sm text-ink2 mb-4">{hint}</p>}
      {action}
    </div>
  );
}
