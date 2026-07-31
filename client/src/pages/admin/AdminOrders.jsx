import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { ordersApi } from '../../api/client.js';

function formatMoney(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);
}

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    ordersApi
      .all()
      .then(({ data }) => setOrders(data))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const markDelivered = async (id) => {
    try {
      await ordersApi.deliver(id);
      toast.success('Marked delivered');
      load();
    } catch (e) {
      toast.error(e.message);
    }
  };

  const setStatus = async (id, status) => {
    try {
      await ordersApi.status(id, { status });
      toast.success('Status updated');
      load();
    } catch (e) {
      toast.error(e.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-5 shadow-card">
        <h1 className="font-display text-2xl font-semibold text-white">Orders</h1>
        <p className="mt-1 text-sm text-slate-400">Track payments, update order status, and fulfill deliveries.</p>
      </div>
      {loading ? (
        <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-10 text-center text-slate-400 shadow-card">
          Loading…
        </div>
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-white/10 bg-slate-900/70 shadow-card">
          <table className="min-w-full divide-y divide-white/10 text-sm">
            <thead className="bg-slate-950/60">
              <tr>
                <th className="px-4 py-3 text-left font-semibold uppercase tracking-wide text-slate-400">Customer</th>
                <th className="px-4 py-3 text-left font-semibold uppercase tracking-wide text-slate-400">Total</th>
                <th className="px-4 py-3 text-left font-semibold uppercase tracking-wide text-slate-400">Paid</th>
                <th className="px-4 py-3 text-left font-semibold uppercase tracking-wide text-slate-400">Status</th>
                <th className="px-4 py-3 text-right font-semibold uppercase tracking-wide text-slate-400">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {orders.map((o) => (
                <tr key={o._id} className="bg-slate-900/40 transition hover:bg-white/5">
                  <td className="px-4 py-3 text-slate-200">{o.user?.name || o.user?.email}</td>
                  <td className="px-4 py-3 font-medium text-slate-200">{formatMoney(o.totalPrice)}</td>
                  <td className="px-4 py-3 text-slate-300">{o.isPaid ? 'Yes' : 'No'}</td>
                  <td className="px-4 py-3">
                    <select
                      className="rounded-lg border border-white/10 bg-slate-950 px-3 py-2 text-sm text-slate-200 outline-none ring-0"
                      value={o.status}
                      onChange={(e) => setStatus(o._id, e.target.value)}
                    >
                      {['pending', 'processing', 'shipped', 'delivered', 'cancelled'].map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {!o.isDelivered && (
                      <button type="button" className="text-sm font-medium text-accent-glow transition hover:text-white" onClick={() => markDelivered(o._id)}>
                        Mark delivered
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
