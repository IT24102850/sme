import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Minus, PlusCircle } from 'lucide-react';
import { Card, PageHeader, Button, Modal, Field, inputCls, Stamp, EmptyState } from '../components/ui.jsx';
import { getSettings, formatMoney } from '../lib/storage.js';
import { api } from '../lib/api.js';

const empty = { name: '', sku: '', stock: 0, lowStockThreshold: 5, price: 0, unit: 'pcs' };

export default function Inventory({ labels }) {
  const [items, setItems] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const currency = getSettings().currency;

  const load = async () => {
    const next = await api.items.list();
    setItems(next);
  };

  useEffect(() => {
    load().catch(() => setItems([]));
  }, []);

  const openAdd = () => { setEditing(null); setForm(empty); setModalOpen(true); };
  const openEdit = (i) => { setEditing(i.id); setForm(i); setModalOpen(true); };

  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const action = editing ? api.items.update(editing, form) : api.items.create(form);
    action.then(() => load()).then(() => setModalOpen(false));
  };

  const adjustStock = (id, delta) => api.items.adjust(id, delta).then(load);
  const remove = (id) => {
    if (!confirm(`Remove this ${labels.item.toLowerCase()}?`)) return;
    api.items.remove(id).then(load);
  };

  return (
    <div>
      <PageHeader
        eyebrow={`${items.length} tracked`}
        title={labels.items}
        action={<Button onClick={openAdd}><Plus size={16} /> Add {labels.item.toLowerCase()}</Button>}
      />

      {items.length === 0 ? (
        <EmptyState title={`No ${labels.items.toLowerCase()} yet`} hint="Track stock so you never run out unexpectedly." action={<Button onClick={openAdd}><Plus size={16} /> Add {labels.item.toLowerCase()}</Button>} />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-paper2 text-left text-xs uppercase tracking-wide text-ink2">
                  <th className="px-5 py-3 font-semibold">Name</th>
                  <th className="px-5 py-3 font-semibold">SKU</th>
                  <th className="px-5 py-3 font-semibold">Price</th>
                  <th className="px-5 py-3 font-semibold">Stock</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {items.map((i) => {
                  const low = Number(i.stock) <= Number(i.lowStockThreshold);
                  return (
                    <tr key={i.id} className="dashed-divider">
                      <td className="px-5 py-3 font-medium text-ink">{i.name}</td>
                      <td className="px-5 py-3 font-mono text-xs text-ink2">{i.sku || '—'}</td>
                      <td className="px-5 py-3 font-mono text-ink2">{formatMoney(i.price, currency)}</td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <button onClick={() => adjustStock(i.id, -1)} className="p-1 rounded border border-line text-ink2 hover:text-terracotta"><Minus size={12} /></button>
                          <span className="font-mono w-16 text-center">{i.stock} {i.unit}</span>
                          <button onClick={() => adjustStock(i.id, 1)} className="p-1 rounded border border-line text-ink2 hover:text-teal"><PlusCircle size={12} /></button>
                        </div>
                      </td>
                      <td className="px-5 py-3"><Stamp tone={low ? 'low' : 'ok'}>{low ? 'Low stock' : 'In stock'}</Stamp></td>
                      <td className="px-5 py-3 text-right whitespace-nowrap">
                        <button onClick={() => openEdit(i)} className="p-1.5 text-ink2 hover:text-teal"><Pencil size={14} /></button>
                        <button onClick={() => remove(i.id)} className="p-1.5 text-ink2 hover:text-terracotta"><Trash2 size={14} /></button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={`${editing ? 'Edit' : 'Add'} ${labels.item.toLowerCase()}`}>
        <form onSubmit={submit}>
          <Field label="Name">
            <input required className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </Field>
          <Field label="SKU (optional)">
            <input className={inputCls} value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Price">
              <input type="number" min="0" className={inputCls} value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
            </Field>
            <Field label="Unit">
              <input className={inputCls} value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} placeholder="pcs, kg, set..." />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Current stock">
              <input type="number" min="0" className={inputCls} value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
            </Field>
            <Field label="Low stock alert below">
              <input type="number" min="0" className={inputCls} value={form.lowStockThreshold} onChange={(e) => setForm({ ...form, lowStockThreshold: e.target.value })} />
            </Field>
          </div>
          <div className="flex justify-end gap-2 mt-2">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">{editing ? 'Save changes' : `Add ${labels.item.toLowerCase()}`}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
