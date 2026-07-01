import React, { useEffect, useState, useCallback } from 'react';
import { NavLink, Navigate, Route, Routes } from 'react-router-dom';
import LandingPage from './pages/LandingPage.jsx';
import AuthPage from './pages/Auth.jsx';
import Sidebar from './components/Sidebar.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Customers from './pages/Customers.jsx';
import Bookings from './pages/Bookings.jsx';
import Inventory from './pages/Inventory.jsx';
import Payments from './pages/Payments.jsx';
import SettingsPage from './pages/Settings.jsx';
import { api } from './lib/api.js';
import { isInventoryEnabled } from './lib/storage.js';

export default function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const next = await api.me();
      setSession(next);
      return next;
    } catch {
      setSession(null);
      return null;
    }
  }, []);

  useEffect(() => {
    refresh().finally(() => setLoading(false));
  }, [refresh]);

  const sessionAccount = session?.account || null;
  const labels = session?.labels || null;
  const showInventory = isInventoryEnabled(sessionAccount || { inventoryEnabled: false });

  function Workspace() {
    if (!sessionAccount || !labels) return <AuthPage onAuthed={refresh} />;

    return (
      <div className="min-h-screen bg-paper md:flex">
        <Sidebar labels={labels} businessName={sessionAccount.businessName} showInventory={showInventory} />
        <main className="flex-1 px-4 py-5 md:px-8 md:py-8 max-w-6xl w-full mx-auto md:mx-0">
          <div className="md:hidden mb-5 rounded-lg border border-line bg-white/85 px-3 py-2 shadow-card">
            <div className="flex items-center justify-between gap-3 mb-2">
              <div>
                <p className="text-[11px] uppercase tracking-[0.25em] text-ink2 font-semibold">Kadey</p>
                <p className="text-sm font-medium text-ink truncate">{sessionAccount.businessName}</p>
              </div>
              <NavLink to="/app/settings" className="text-xs font-semibold text-teal whitespace-nowrap">Settings</NavLink>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
              {[
                { to: '/app', label: 'Overview', end: true },
                { to: '/app/customers', label: labels.customers },
                { to: '/app/bookings', label: labels.bookings },
                ...(showInventory ? [{ to: '/app/inventory', label: labels.items }] : []),
                { to: '/app/payments', label: 'Payments' },
              ].map(({ to, label, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold border ${isActive ? 'bg-teal text-white border-teal' : 'bg-white text-ink2 border-line'}`
                  }
                >
                  {label}
                </NavLink>
              ))}
            </div>
          </div>

          <Routes>
            <Route path="/app" element={<Dashboard labels={labels} settings={sessionAccount} />} />
            <Route path="/app/customers" element={<Customers labels={labels} />} />
            <Route path="/app/bookings" element={<Bookings labels={labels} />} />
            {showInventory ? <Route path="/app/inventory" element={<Inventory labels={labels} />} /> : <Route path="/app/inventory" element={<Navigate to="/app" replace />} />}
            <Route path="/app/payments" element={<Payments labels={labels} settings={sessionAccount} />} />
            <Route path="/app/settings" element={<SettingsPage onSaved={refresh} />} />
            <Route path="*" element={<Navigate to="/app" replace />} />
          </Routes>
        </main>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/auth" element={<AuthPage onAuthed={refresh} />} />
      <Route path="/app/*" element={loading ? <div className="p-8 text-ink2">Loading...</div> : <Workspace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
