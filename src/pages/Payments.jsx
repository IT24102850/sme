import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, CheckCircle2, Link2, Copy } from 'lucide-react';
import { Card, PageHeader, Button, Modal, Field, inputCls, Stamp, EmptyState } from '../components/ui.jsx';
import { formatMoney, getSettings } from '../lib/storage.js';
import { api } from '../lib/api.js';

const empty = { customerId: '', amount: '', status: 'due', method: '', date: new Date().toISOString().slice(0, 10), note: '' };

export default function Payments({ labels, settings }) {
  const [customers, setCustomers] = useState([]);
  const [payments, setPayments] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const currency = settings?.currency || getSettings().currency;

  const load = async () => {
    const [nextCustomers, nextPayments] = await Promise.all([api.customers.list(), api.payments.list()]);
    setCustomers(nextCustomers);
    setPayments(nextPayments);
  };

  useEffect(() => {
    load().catch(() => {
      setCustomers([]);
      setPayments([]);
    });
  }, []);

  const openAdd = () => { setEditing(null); setForm({ ...empty, customerId: customers[0]?.id || '' }); setModalOpen(true); };
  const openEdit = (p) => { setEditing(p.id); setForm(p); setModalOpen(true); };

  const submit = (e) => {
    e.preventDefault();
    if (!form.customerId || !form.amount) return;
    const action = editing ? api.payments.update(editing, form) : api.payments.create(form);
    action.then(() => load()).then(() => setModalOpen(false));
  };

  const markPaid = (id) => api.payments.markPaid(id).then(load);
  const remove = (id) => {
    if (!confirm('Remove this payment record?')) return;
    api.payments.remove(id).then(load);
  };

  const createLink = async (id) => {
    const response = await api.createLink(id);
    await navigator.clipboard.writeText(response.linkUrl);
    alert('Payment link copied.');
  };

  const customerName = (id) => customers.find((c) => c.id === id)?.name || '—';
  const sorted = [...payments].sort((a, b) => b.date.localeCompare(a.date));
  const totalDue = payments.filter((p) => p.status === 'due').reduce((s, p) => s + Number(p.amount || 0), 0);

  return (
    <div>
      <PageHeader
        eyebrow={totalDue > 0 ? `${formatMoney(totalDue, currency)} outstanding` : 'All settled'}
        title="Payments"
        action={<Button onClick={openAdd} disabled={customers.length === 0}><Plus size={16} /> Record payment</Button>}
      />

      {sorted.length === 0 ? (
        <EmptyState title="No payments recorded yet" hint="Track who's paid and who still owes you." />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-paper2 text-left text-xs uppercase tracking-wide text-ink2">
                  <th className="px-5 py-3 font-semibold">{labels.customer}</th>
                  <th className="px-5 py-3 font-semibold">Amount</th>
                  <th className="px-5 py-3 font-semibold">Date</th>
                  <th className="px-5 py-3 font-semibold">Note</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((p) => (
                  <tr key={p.id} className="dashed-divider">
                    <td className="px-5 py-3 font-medium text-ink">{customerName(p.customerId)}</td>
                    <td className="px-5 py-3 font-mono text-ink2">{formatMoney(p.amount, currency)}</td>
                    <td className="px-5 py-3 font-mono text-xs text-ink2">{p.date}</td>
                    <td className="px-5 py-3 text-ink2">{p.note || '—'}</td>
                    <td className="px-5 py-3"><Stamp tone={p.status === 'paid' ? 'paid' : 'due'}>{p.status}</Stamp></td>
                    <td className="px-5 py-3 text-right whitespace-nowrap">
                      {p.status === 'due' && (
                        <button title="Mark paid" onClick={() => markPaid(p.id)} className="p-1.5 text-ink2 hover:text-teal"><CheckCircle2 size={14} /></button>
                      )}
                      {p.status === 'due' && (
                        <button title="Copy payment link" onClick={() => createLink(p.id)} className="p-1.5 text-ink2 hover:text-teal"><Copy size={14} /></button>
                      )}
                      <button onClick={() => openEdit(p)} className="p-1.5 text-ink2 hover:text-teal"><Pencil size={14} /></button>
                      <button onClick={() => remove(p.id)} className="p-1.5 text-ink2 hover:text-terracotta"><Trash2 size={14} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={`${editing ? 'Edit' : 'Record'} payment`}>
        <form onSubmit={submit}>
          <Field label={labels.customer}>
            <select required className={inputCls} value={form.customerId} onChange={(e) => setForm({ ...form, customerId: e.target.value })}>
              <option value="" disabled>Select {labels.customer.toLowerCase()}</option>
              {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Amount">
              <input required type="number" min="0" className={inputCls} value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
            </Field>
            <Field label="Date">
              <input type="date" className={inputCls} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </Field>
          </div>
          <Field label="Status">
            <select className={inputCls} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="due">Due</option>
              <option value="paid">Paid</option>
            </select>
          </Field>
          <Field label="Method (optional)">
            <input className={inputCls} value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })} placeholder="Cash, bank transfer..." />
          </Field>
          <Field label="Note">
            <input className={inputCls} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="e.g. Monthly fee" />
          </Field>
          <div className="flex justify-end gap-2 mt-2">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">{editing ? 'Save changes' : 'Save payment'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
