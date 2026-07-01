import React, { useEffect, useState } from 'react';
import { Save, CreditCard, ShieldAlert, Download, Trash2 } from 'lucide-react';
import { Card, PageHeader, Button, Field, inputCls } from '../components/ui.jsx';
import { getBusinessTypes } from '../lib/business.js';
import { api } from '../lib/api.js';

function csvCell(value) {
  const string = value == null ? '' : String(value);
  if (/[\n,\"]/g.test(string)) return `"${string.replace(/"/g, '""')}"`;
  return string;
}

function buildCsv(headers, rows) {
  return [headers, ...rows].map((row) => row.map(csvCell).join(',')).join('\n');
}

function downloadCsv(filename, headers, rows) {
  const blob = new Blob([buildCsv(headers, rows)], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export default function SettingsPage({ onSaved }) {
  const [form, setForm] = useState(null);
  const [billing, setBilling] = useState(null);
  const [savedFlash, setSavedFlash] = useState(false);
  const [message, setMessage] = useState('');
  const businessTypes = getBusinessTypes();

  const load = async () => {
    const [settings, billingState] = await Promise.all([api.settings(), api.billing()]);
    setForm({
      businessName: settings.account.businessName,
      ownerName: settings.account.ownerName,
      businessType: settings.account.businessType,
      currency: settings.account.currency,
      inventoryEnabled: settings.account.inventoryEnabled,
      marketingOptIn: Boolean(settings.account.marketingOptIn),
    });
    setBilling(billingState);
  };

  useEffect(() => {
    load().catch(() => setMessage('Could not load settings.'));
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    await api.saveSettings(form);
    await load();
    onSaved?.();
    setSavedFlash(true);
    setTimeout(() => setSavedFlash(false), 1800);
  };

  const exportEntity = async (entity) => {
    const response = await api.exportEntity(entity);
    const rows = response.rows || [];
    const headers = rows[0] ? Object.keys(rows[0]) : ['id'];
    downloadCsv(`kadey-${entity}.csv`, headers, rows.map((row) => headers.map((key) => row[key])));
  };

  const upgrade = async (plan) => {
    const next = await api.subscribe({ plan });
    setBilling((current) => ({ ...current, account: next.account, planState: next.planState, currentPlan: next.account.plan }));
    onSaved?.();
  };

  const cancel = async () => {
    const next = await api.cancelBilling();
    setBilling((current) => ({ ...current, account: next.account, planState: next.planState, currentPlan: next.account.plan }));
  };

  const deleteAccount = async () => {
    if (!confirm('This permanently deletes your account. Export your data first. Continue?')) return;
    await api.deleteAccount({ confirmDelete: true, exportAcknowledged: true });
    window.location.href = '/auth';
  };

  if (!form || !billing) return <div className="p-8 text-ink2">Loading settings...</div>;

  return (
    <div className="max-w-xl">
      <PageHeader eyebrow="Configuration" title="Settings" />

      <Card className="p-6 mb-6">
        <form onSubmit={submit}>
          <Field label="Business name">
            <input required className={inputCls} value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} />
          </Field>
          <Field label="Your name (shown on the dashboard)">
            <input className={inputCls} value={form.ownerName} onChange={(e) => setForm({ ...form, ownerName: e.target.value })} />
          </Field>
          <Field label="Business type">
            <select className={inputCls} value={form.businessType} onChange={(e) => {
              const selected = businessTypes.find((type) => type.value === e.target.value);
              setForm({ ...form, businessType: e.target.value, inventoryEnabled: selected?.inventoryEnabled ?? form.inventoryEnabled });
            }}>
              {businessTypes.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}
            </select>
            <p className="text-xs text-ink2 mt-1.5">{businessTypes.find((type) => type.value === form.businessType)?.description}</p>
          </Field>
          <Field label="Currency">
            <select className={inputCls} value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value })}>
              <option value="LKR">LKR — Sri Lankan Rupee</option>
              <option value="USD">USD — US Dollar</option>
            </select>
          </Field>
          <label className="flex items-start gap-3 rounded-lg border border-line bg-white px-4 py-3 mb-4">
            <input type="checkbox" className="mt-1" checked={form.inventoryEnabled} onChange={(e) => setForm({ ...form, inventoryEnabled: e.target.checked })} />
            <span>
              <span className="block text-sm font-medium text-ink">Show stock tracking</span>
              <span className="block text-xs text-ink2 mt-1">Hide the inventory module when it is not part of your day-to-day work.</span>
            </span>
          </label>
          <label className="flex items-start gap-3 rounded-lg border border-line bg-white px-4 py-3 mb-4">
            <input type="checkbox" className="mt-1" checked={form.marketingOptIn} onChange={(e) => setForm({ ...form, marketingOptIn: e.target.checked })} />
            <span>
              <span className="block text-sm font-medium text-ink">Receive product updates</span>
              <span className="block text-xs text-ink2 mt-1">Optional only. No marketing unless you choose it.</span>
            </span>
          </label>
          <div className="flex items-center gap-3 mt-2">
            <Button type="submit"><Save size={16} /> Save settings</Button>
            {savedFlash && <span className="text-xs text-teal font-semibold">Saved.</span>}
          </div>
        </form>
      </Card>

      <Card className="p-6 mb-6">
        <h3 className="font-display text-lg font-semibold mb-2">Billing</h3>
        <p className="text-sm text-ink2 mb-4">Current plan: {billing.currentPlan}. Trial ends: {billing.trialEndsAt?.slice(0, 10) || '—'}.</p>
        <div className="flex flex-wrap gap-2 mb-4">
          <Button variant="ghost" onClick={() => upgrade('starter')}><CreditCard size={15} /> Starter</Button>
          <Button variant="ghost" onClick={() => upgrade('growth')}><CreditCard size={15} /> Growth</Button>
          <Button variant="ghost" onClick={cancel}><ShieldAlert size={15} /> Cancel</Button>
        </div>
      </Card>

      <Card className="p-6 mb-6">
        <h3 className="font-display text-lg font-semibold mb-2">Export CSV</h3>
        <p className="text-sm text-ink2 mb-4">Growth plan unlocks CSV export at the backend level.</p>
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" onClick={() => exportEntity('customers')}><Download size={15} /> Customers</Button>
          <Button variant="ghost" onClick={() => exportEntity('bookings')}><Download size={15} /> Bookings</Button>
          <Button variant="ghost" onClick={() => exportEntity('items')}><Download size={15} /> Inventory</Button>
          <Button variant="ghost" onClick={() => exportEntity('payments')}><Download size={15} /> Payments</Button>
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="font-display text-lg font-semibold mb-2">Account deletion</h3>
        <p className="text-sm text-ink2 mb-4">This permanently removes your tenant and all associated data after export confirmation.</p>
        <Button variant="danger" onClick={deleteAccount}><Trash2 size={15} /> Delete account</Button>
      </Card>

      {message && <p className="mt-4 text-sm text-terracotta">{message}</p>}
    </div>
  );
}
