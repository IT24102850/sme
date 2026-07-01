import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Check, X as XIcon } from 'lucide-react';
import { Card, PageHeader, Button, Modal, Field, inputCls, Stamp, EmptyState } from '../components/ui.jsx';
import { getSettings, formatMoney } from '../lib/storage.js';
import { api } from '../lib/api.js';

const empty = { customerId: '', title: '', date: '', time: '', duration: 60, status: 'booked', price: 0, notes: '' };

export default function Bookings({ labels }) {
  const [customers, setCustomers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const currency = getSettings().currency;

  const load = async () => {
    const [nextCustomers, nextBookings] = await Promise.all([api.customers.list(), api.bookings.list()]);
    setCustomers(nextCustomers);
    setBookings(nextBookings);
  };

  useEffect(() => {
    load().catch(() => {
      setCustomers([]);
      setBookings([]);
    });
  }, []);

  const openAdd = () => { setEditing(null); setForm({ ...empty, customerId: customers[0]?.id || '' }); setModalOpen(true); };
  const openEdit = (b) => { setEditing(b.id); setForm(b); setModalOpen(true); };

  const submit = (e) => {
    e.preventDefault();
    if (!form.customerId || !form.date) return;
    const action = editing ? api.bookings.update(editing, form) : api.bookings.create(form);
    action.then(() => load()).then(() => setModalOpen(false));
  };

  const setStatus = (id, status) => api.bookings.status(id, status).then(load);
  const remove = (id) => {
    if (!confirm('Remove this booking?')) return;
    api.bookings.remove(id).then(load);
  };

  const customerName = (id) => customers.find((c) => c.id === id)?.name || '—';
  const sorted = [...bookings].sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));

  return (
    <div>
      <PageHeader
        eyebrow={`${bookings.length} total`}
        title={labels.bookings}
        action={
          <Button onClick={openAdd} disabled={customers.length === 0}>
            <Plus size={16} /> New {labels.booking.toLowerCase()}
          </Button>
        }
      />

      {customers.length === 0 && (
        <p className="text-sm text-terracotta mb-4">Add a {labels.customer.toLowerCase()} first before creating a {labels.booking.toLowerCase()}.</p>
      )}

      {sorted.length === 0 ? (
        <EmptyState title={`No ${labels.bookings.toLowerCase()} yet`} hint="Schedule your first one." />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-paper2 text-left text-xs uppercase tracking-wide text-ink2">
                  <th className="px-5 py-3 font-semibold">{labels.customer}</th>
                  <th className="px-5 py-3 font-semibold">{labels.booking}</th>
                  <th className="px-5 py-3 font-semibold">When</th>
                  <th className="px-5 py-3 font-semibold">Price</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((b) => (
                  <tr key={b.id} className="dashed-divider">
                    <td className="px-5 py-3 font-medium text-ink">{customerName(b.customerId)}</td>
                    <td className="px-5 py-3 text-ink2">{b.title}</td>
                    <td className="px-5 py-3 font-mono text-xs text-ink2">{b.date} · {b.time}</td>
                    <td className="px-5 py-3 font-mono text-ink2">{formatMoney(b.price, currency)}</td>
                    <td className="px-5 py-3">
                      <Stamp tone={b.status === 'booked' ? 'booked' : b.status === 'completed' ? 'completed' : 'cancelled'}>
                        {b.status}
                      </Stamp>
                    </td>
                    <td className="px-5 py-3 text-right whitespace-nowrap">
                      {b.status === 'booked' && (
                        <>
                          <button title="Mark completed" onClick={() => setStatus(b.id, 'completed')} className="p-1.5 text-ink2 hover:text-teal"><Check size={14} /></button>
                          <button title="Cancel" onClick={() => setStatus(b.id, 'cancelled')} className="p-1.5 text-ink2 hover:text-terracotta"><XIcon size={14} /></button>
                        </>
                      )}
                      <button onClick={() => openEdit(b)} className="p-1.5 text-ink2 hover:text-teal"><Pencil size={14} /></button>
                      <button onClick={() => remove(b.id)} className="p-1.5 text-ink2 hover:text-terracotta"><Trash2 size={14} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={`${editing ? 'Edit' : 'New'} ${labels.booking.toLowerCase()}`}>
        <form onSubmit={submit}>
          <Field label={labels.customer}>
            <select required className={inputCls} value={form.customerId} onChange={(e) => setForm({ ...form, customerId: e.target.value })}>
              <option value="" disabled>Select {labels.customer.toLowerCase()}</option>
              {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>
          <Field label="Title / description">
            <input className={inputCls} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Weekly class" />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Date">
              <input required type="date" className={inputCls} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </Field>
            <Field label="Time">
              <input type="time" className={inputCls} value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} />
            </Field>
          </div>
          <Field label="Price">
            <input type="number" min="0" className={inputCls} value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
          </Field>
          <Field label="Notes">
            <textarea className={inputCls} rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </Field>
          <div className="flex justify-end gap-2 mt-2">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">{editing ? 'Save changes' : `Create ${labels.booking.toLowerCase()}`}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
