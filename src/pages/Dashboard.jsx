import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Users, CalendarCheck2, Wallet, PackageX, ArrowUpRight } from 'lucide-react';
import { Card, PageHeader, Stamp } from '../components/ui.jsx';
import { formatMoney } from '../lib/storage.js';
import { api } from '../lib/api.js';

function StatCard({ icon: Icon, label, value, sub, accent }) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between mb-3">
        <div className={`w-9 h-9 rounded-md flex items-center justify-center ${accent}`}>
          <Icon size={16} />
        </div>
      </div>
      <p className="font-mono text-2xl font-semibold text-ink">{value}</p>
      <p className="text-xs text-ink2 mt-1">{label}</p>
      {sub && <p className="text-xs text-ink2/70 mt-0.5">{sub}</p>}
    </Card>
  );
}

export default function Dashboard({ labels, settings }) {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.dashboard().then(setData).catch(() => setData(null));
  }, []);

  const customers = data?.customers || [];
  const bookings = data?.bookings || [];
  const items = data?.items || [];
  const payments = data?.payments || [];

  const today = new Date().toISOString().slice(0, 10);
  const currency = settings.currency;

  const upcoming = useMemo(
    () => (data?.upcoming || bookings.filter((b) => b.status === 'booked' && b.date >= today).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).slice(0, 5)),
    [data, bookings, today]
  );

  const monthPrefix = today.slice(0, 7);
  const monthRevenue = data?.collected ?? payments.filter((p) => p.status === 'paid' && p.date.startsWith(monthPrefix)).reduce((s, p) => s + Number(p.amount || 0), 0);
  const outstanding = data?.outstanding ?? payments.filter((p) => p.status === 'due').reduce((s, p) => s + Number(p.amount || 0), 0);
  const lowStock = data?.lowStock || items.filter((i) => Number(i.stock) <= Number(i.lowStockThreshold));
  const showInventory = Boolean(settings.inventoryEnabled);

  const customerName = (id) => customers.find((c) => c.id === id)?.name || 'Unknown';
  const checklist = [
    { done: customers.length > 0, label: `Add your first ${labels.customer.toLowerCase()}`, to: '/customers' },
    { done: bookings.length > 0, label: `Add your first ${labels.booking.toLowerCase()}`, to: '/bookings' },
    ...(showInventory ? [{ done: items.length > 0, label: `Add your first ${labels.item.toLowerCase()}`, to: '/inventory' }] : []),
  ];
  const attention = [
    outstanding > 0 ? `${formatMoney(outstanding, currency)} due payments need follow-up` : null,
    upcoming.length > 0 ? `${upcoming.length} upcoming ${labels.bookings.toLowerCase()} scheduled` : null,
    showInventory && lowStock.length > 0 ? `${lowStock.length} low-stock item${lowStock.length === 1 ? '' : 's'} need a refill` : null,
  ].filter(Boolean);

  return (
    <div>
      <PageHeader
        eyebrow={new Date().toLocaleDateString('en-LK', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        title={`Good to see you, ${settings.ownerName || 'boss'}.`}
      />

      <Card className="p-5 mb-6 bg-white/90">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 mb-4">
          <div>
            <h3 className="font-display text-lg font-semibold text-ink">First-run checklist</h3>
            <p className="text-sm text-ink2">Get real data in place quickly so the dashboard becomes useful right away.</p>
          </div>
          <p className="text-xs text-ink2 uppercase tracking-[0.2em] font-semibold">{checklist.filter((item) => item.done).length}/{checklist.length} complete</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {checklist.map((item) => (
            <Link key={item.label} to={item.to} className={`rounded-lg border px-4 py-3 text-sm font-medium transition-colors ${item.done ? 'border-teal bg-teal/5 text-ink' : 'border-line bg-white hover:bg-paper2/50 text-ink2'}`}>
              <span className="block text-xs uppercase tracking-[0.2em] mb-1 text-ink2">{item.done ? 'Done' : 'Next'}</span>
              {item.label}
            </Link>
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard icon={Users} label={labels.customers} value={customers.length} accent="bg-teal/10 text-teal" />
        <StatCard icon={CalendarCheck2} label={`Upcoming ${labels.bookings.toLowerCase()}`} value={upcoming.length} accent="bg-marigold/20 text-marigolddark" />
        <StatCard icon={Wallet} label="Collected this month" value={formatMoney(monthRevenue, currency)} accent="bg-teal/10 text-teal" />
        <StatCard icon={PackageX} label="Outstanding payments" value={formatMoney(outstanding, currency)} sub={outstanding > 0 ? 'follow up needed' : 'all clear'} accent="bg-terracotta/10 text-terracotta" />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-lg font-semibold">Upcoming {labels.bookings.toLowerCase()}</h3>
            <Link to="/bookings" className="text-xs font-semibold text-teal flex items-center gap-1 hover:underline">
              View all <ArrowUpRight size={13} />
            </Link>
          </div>
          {upcoming.length === 0 ? (
            <p className="text-sm text-ink2">Nothing scheduled yet.</p>
          ) : (
            <ul className="space-y-3">
              {upcoming.map((b) => (
                <li key={b.id} className="flex items-center justify-between dashed-divider pt-3 first:pt-0 first:border-0">
                  <div>
                    <p className="text-sm font-medium text-ink">{customerName(b.customerId)}</p>
                    <p className="text-xs text-ink2">{b.title} · {b.date} at {b.time}</p>
                  </div>
                  <Stamp tone="booked">Booked</Stamp>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <div className="space-y-6">
          <Card className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-semibold">What needs attention</h3>
            </div>
            {attention.length === 0 ? (
              <p className="text-sm text-ink2">Nothing urgent right now. The day looks clear.</p>
            ) : (
              <ul className="space-y-3">
                {attention.map((entry) => (
                  <li key={entry} className="flex items-start gap-3 dashed-divider pt-3 first:pt-0 first:border-0 text-sm text-ink2">
                    <span className="mt-0.5 inline-flex h-2.5 w-2.5 rounded-full bg-marigold" />
                    <span>{entry}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          {showInventory && (
            <Card className="p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display text-lg font-semibold">Stock to reorder</h3>
                <Link to="/inventory" className="text-xs font-semibold text-teal flex items-center gap-1 hover:underline">
                  View all <ArrowUpRight size={13} />
                </Link>
              </div>
              {lowStock.length === 0 ? (
                <p className="text-sm text-ink2">Everything's stocked well.</p>
              ) : (
                <ul className="space-y-3">
                  {lowStock.map((i) => (
                    <li key={i.id} className="flex items-center justify-between dashed-divider pt-3 first:pt-0 first:border-0">
                      <div>
                        <p className="text-sm font-medium text-ink">{i.name}</p>
                        <p className="text-xs text-ink2">{i.stock} {i.unit} left</p>
                      </div>
                      <Stamp tone="low">Low</Stamp>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
