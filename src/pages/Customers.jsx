import React, { useEffect, useMemo, useState } from 'react';
import { Plus, Search, Pencil, Trash2, Phone, History } from 'lucide-react';
import { Card, PageHeader, Button, Modal, Field, inputCls, EmptyState } from '../components/ui.jsx';
import { formatMoney, getSettings } from '../lib/storage.js';
import { api } from '../lib/api.js';

const empty = { name: '', phone: '', email: '', notes: '' };

export default function Customers({ labels }) {
  const [customers, setCustomers] = useState([]);
  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [activeCustomerId, setActiveCustomerId] = useState(null);
  const [history, setHistory] = useState({ bookings: [], payments: [] });
  const currency = getSettings().currency;

  const load = async () => {
    const next = await api.customers.list();
    setCustomers(next);
  };

  useEffect(() => {
    load().catch(() => setCustomers([]));
  }, []);

  const openAdd = () => { setEditing(null); setForm(empty); setModalOpen(true); };
  const openEdit = (c) => { setEditing(c.id); setForm(c); setModalOpen(true); };

  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const action = editing ? api.customers.update(editing, form) : api.customers.create(form);
    action.then(() => load()).then(() => setModalOpen(false));
  };

  const remove = (id) => {
    if (!confirm(`Remove this ${labels.customer.toLowerCase()}? This can't be undone.`)) return;
    api.customers.remove(id).then(load);
  };

  const activeCustomer = useMemo(() => customers.find((customer) => customer.id === activeCustomerId) || null, [customers, activeCustomerId]);
  const historyBookings = history.bookings;
  const historyPayments = history.payments;

  const filtered = customers.filter((c) =>
    (c.name + c.phone + c.email + c.notes).toLowerCase().includes(query.toLowerCase())
  );

  const openHistory = (customer) => {
    setActiveCustomerId(customer.id);
    api.customers.history(customer.id).then(setHistory).catch(() => setHistory({ bookings: [], payments: [] }));
    setHistoryOpen(true);
  };

  return (
    <div>
      <PageHeader
        eyebrow={`${customers.length} total`}
        title={labels.customers}
        action={
          <Button onClick={openAdd}>
            <Plus size={16} /> Add {labels.customer.toLowerCase()}
          </Button>
        }
      />

      <div className="relative mb-5 max-w-sm">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink2" />
        <input
          className={`${inputCls} pl-9`}
          placeholder={`Search ${labels.customers.toLowerCase()}...`}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title={`No ${labels.customers.toLowerCase()} yet`}
          hint={`Add your first ${labels.customer.toLowerCase()} to get started.`}
          action={<Button onClick={openAdd}><Plus size={16} /> Add {labels.customer.toLowerCase()}</Button>}
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-paper2 text-left text-xs uppercase tracking-wide text-ink2">
                  <th className="px-5 py-3 font-semibold">Name</th>
                  <th className="px-5 py-3 font-semibold">Contact</th>
                  <th className="px-5 py-3 font-semibold">Notes</th>
                  <th className="px-5 py-3 font-semibold">Since</th>
                  <th className="px-5 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => (
                  <tr key={c.id} className="dashed-divider">
                    <td className="px-5 py-3 font-medium text-ink">
                      <div className="flex items-center gap-2">
                        <span>{c.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-ink2">
                      {c.phone && <span className="flex items-center gap-1.5"><Phone size={12} /> {c.phone}</span>}
                    </td>
                    <td className="px-5 py-3 text-ink2">{c.notes || '—'}</td>
                    <td className="px-5 py-3 font-mono text-xs text-ink2">{c.joinedAt}</td>
                    <td className="px-5 py-3 text-right whitespace-nowrap">
                      <button onClick={() => openHistory(c)} className="p-1.5 text-ink2 hover:text-teal" title="View history"><History size={14} /></button>
                      <button onClick={() => openEdit(c)} className="p-1.5 text-ink2 hover:text-teal"><Pencil size={14} /></button>
                      <button onClick={() => remove(c.id)} className="p-1.5 text-ink2 hover:text-terracotta"><Trash2 size={14} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={`${editing ? 'Edit' : 'Add'} ${labels.customer.toLowerCase()}`}>
        <form onSubmit={submit}>
          <Field label="Full name">
            <input required className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </Field>
          <Field label="Phone">
            <input className={inputCls} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="07X XXX XXXX" />
          </Field>
          <Field label="Email (optional)">
            <input type="email" className={inputCls} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </Field>
          <Field label="Notes">
            <textarea className={inputCls} rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </Field>
          <div className="flex justify-end gap-2 mt-2">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">{editing ? 'Save changes' : `Add ${labels.customer.toLowerCase()}`}</Button>
          </div>
        </form>
      </Modal>

      <Modal open={historyOpen} onClose={() => setHistoryOpen(false)} title={`${activeCustomer?.name || 'Customer'} history`} wide>
        {activeCustomer && (
          <div className="space-y-6">
            <Card className="p-4 bg-paper2/50">
              <div className="grid gap-3 sm:grid-cols-3 text-sm">
                <div>
                  <p className="text-xs uppercase tracking-wide text-ink2 mb-1">Phone</p>
                  <p className="text-ink">{activeCustomer.phone || '—'}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-ink2 mb-1">Email</p>
                  <p className="text-ink">{activeCustomer.email || '—'}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-ink2 mb-1">Joined</p>
                  <p className="text-ink">{activeCustomer.joinedAt}</p>
                </div>
              </div>
            </Card>

            <div className="grid gap-4 md:grid-cols-2">
              <Card className="p-4">
                <h3 className="font-display text-lg font-semibold mb-3">Past {labels.bookings.toLowerCase()}</h3>
                {historyBookings.length === 0 ? (
                  <p className="text-sm text-ink2">No {labels.bookings.toLowerCase()} recorded yet.</p>
                ) : (
                  <ul className="space-y-3">
                    {historyBookings.map((booking) => (
                      <li key={booking.id} className="dashed-divider pt-3 first:pt-0 first:border-0 text-sm">
                        <p className="text-ink font-medium">{booking.title || labels.booking}</p>
                        <p className="text-ink2">{booking.date} {booking.time ? `· ${booking.time}` : ''} · {booking.status}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>

              <Card className="p-4">
                <h3 className="font-display text-lg font-semibold mb-3">Payments</h3>
                {historyPayments.length === 0 ? (
                  <p className="text-sm text-ink2">No payments recorded yet.</p>
                ) : (
                  <ul className="space-y-3">
                    {historyPayments.map((payment) => (
                      <li key={payment.id} className="dashed-divider pt-3 first:pt-0 first:border-0 text-sm flex items-start justify-between gap-3">
                        <div>
                          <p className="text-ink font-medium">{formatMoney(payment.amount, currency)}</p>
                          <p className="text-ink2">{payment.date} · {payment.status}</p>
                        </div>
                        <div className="text-right text-xs text-ink2 max-w-[10rem] truncate">{payment.note || payment.method || '—'}</div>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
