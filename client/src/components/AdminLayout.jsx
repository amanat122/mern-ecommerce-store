import { Link, NavLink, Outlet } from 'react-router-dom';

const nav = [
  { to: '/admin', end: true, label: 'Overview' },
  { to: '/admin/products', label: 'Products' },
  { to: '/admin/orders', label: 'Orders' },
  { to: '/admin/users', label: 'Users' },
];

export default function AdminLayout() {
  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top_left,_rgba(242,106,99,0.18),_transparent_35%),linear-gradient(135deg,_#0f172a_0%,_#111827_45%,_#0b1220_100%)] text-slate-100">
      <div className="border-b border-white/10 bg-slate-950/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.35em] text-accent-glow">Admin Panel</p>
            <h1 className="font-display text-2xl font-semibold tracking-tight text-white">Shoponix Control</h1>
            <p className="mt-1 text-sm text-slate-400">Manage products, orders, and customers in one place.</p>
          </div>
          <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:gap-4">
            <Link
              to="/"
              className="inline-flex justify-center rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-slate-200 transition hover:border-accent/40 hover:bg-accent/10 hover:text-white sm:justify-start"
            >
              ← View store
            </Link>
            <nav className="flex flex-wrap gap-2">
              {nav.map((n) => (
                <NavLink
                  key={n.to}
                  to={n.to}
                  end={n.end}
                  className={({ isActive }) =>
                    `rounded-full px-4 py-2 text-sm font-medium transition ${
                      isActive
                        ? 'bg-white text-slate-950 shadow-lg shadow-amber-500/10'
                        : 'border border-white/10 bg-slate-900/70 text-slate-300 hover:border-accent/30 hover:bg-white/10 hover:text-white'
                    }`
                  }
                >
                  {n.label}
                </NavLink>
              ))}
            </nav>
          </div>
        </div>
      </div>
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <Outlet />
      </main>
    </div>
  );
}
