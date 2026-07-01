import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutGrid, Users, CalendarCheck2, Package, Receipt, Settings, Stamp } from 'lucide-react';

export default function Sidebar({ labels, businessName, showInventory }) {
  const items = [
    { to: '/app', label: 'Overview', icon: LayoutGrid, end: true },
    { to: '/app/customers', label: labels.customers, icon: Users },
    { to: '/app/bookings', label: labels.bookings, icon: CalendarCheck2 },
    ...(showInventory ? [{ to: '/app/inventory', label: labels.items, icon: Package }] : []),
    { to: '/app/payments', label: 'Payments', icon: Receipt },
  ];

  return (
    <aside className="hidden md:flex w-64 shrink-0 h-screen sticky top-0 border-r border-line bg-paper2/60 flex-col">
      <div className="px-5 pt-6 pb-5 dashed-divider">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-8 h-8 rounded-md bg-ink text-marigold flex items-center justify-center rotate-[-3deg]">
            <Stamp size={16} />
          </div>
          <span className="font-display text-xl font-semibold text-ink">Kadey</span>
        </div>
        <p className="text-xs text-ink2 truncate pl-10">{businessName}</p>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {items.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                isActive ? 'bg-teal text-white' : 'text-ink2 hover:bg-white hover:text-ink'
              }`
            }
          >
            <Icon size={17} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="px-3 pb-4">
        <NavLink
          to="/app/settings"
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
              isActive ? 'bg-teal text-white' : 'text-ink2 hover:bg-white hover:text-ink'
            }`
          }
        >
          <Settings size={17} />
          Settings
        </NavLink>
      </div>
    </aside>
  );
}
