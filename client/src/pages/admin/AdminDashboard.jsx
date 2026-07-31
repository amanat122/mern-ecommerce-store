import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ordersApi } from '../../api/client.js';

function formatMoney(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    ordersApi
      .dashboard()
      .then(({ data }) => setStats(data))
      .catch(() => setStats(null));
  }, []);

  if (!stats) {
    return (
      <div className="flex justify-center py-20 text-white/45">
        <span className="h-10 w-10 animate-spin rounded-full border-2 border-white/20 border-t-accent" />
      </div>
    );
  }

  const cards = [
    { label: 'Revenue (paid)', value: formatMoney(stats.revenue) },
    { label: 'Orders', value: stats.totalOrders },
    { label: 'Customers', value: stats.totalUsers },
    { label: 'Products', value: stats.totalProducts },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-white/10 bg-slate-900/60 p-6 shadow-card backdrop-blur">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.3em] text-accent-glow">Overview</p>
            <h2 className="mt-2 font-display text-2xl font-semibold text-white">Performance at a glance</h2>
          </div>
          <p className="text-sm text-slate-400">Realtime admin insights</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-2xl border border-white/10 bg-white/8 p-6 shadow-card backdrop-blur-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">{c.label}</p>
            <p className="mt-4 font-display text-3xl font-semibold text-white">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-6 shadow-card">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-xl font-semibold text-white">Recent orders</h2>
          <Link to="/admin/orders" className="text-sm font-medium text-accent-glow transition hover:text-white">
            View all
          </Link>
        </div>
        <div className="mt-5 overflow-hidden rounded-2xl border border-white/10">
          <ul className="divide-y divide-white/10 bg-slate-950/40">
            {stats.recentOrders?.map((o) => (
              <li key={o._id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm">
                <span className="font-medium text-slate-200">{o.user?.name || 'User'}</span>
                <span className="text-slate-400">{formatMoney(o.totalPrice)}</span>
                <span className="rounded-full border border-accent/20 bg-accent/10 px-2.5 py-1 text-xs font-medium uppercase tracking-wide text-accent-glow">
                  {o.status}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
