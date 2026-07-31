import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { productsApi } from '../../api/client.js';

export default function AdminProducts() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    productsApi
      .list({ limit: 100 })
      .then(({ data }) => setItems(data.products))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const remove = async (id) => {
    if (!confirm('Delete this product?')) return;
    try {
      await productsApi.remove(id);
      toast.success('Deleted');
      load();
    } catch (e) {
      toast.error(e.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-white/10 bg-slate-900/70 p-5 shadow-card">
        <div>
          <h1 className="font-display text-2xl font-semibold text-white">Products</h1>
          <p className="mt-1 text-sm text-slate-400">Create, edit, and manage product inventory.</p>
        </div>
        <Link
          to="/admin/products/new"
          className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-accent/20 transition hover:bg-accent-glow"
        >
          Add product
        </Link>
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
                <th className="px-4 py-3 text-left font-semibold uppercase tracking-wide text-slate-400">Product</th>
                <th className="px-4 py-3 text-left font-semibold uppercase tracking-wide text-slate-400">Brand</th>
                <th className="px-4 py-3 text-left font-semibold uppercase tracking-wide text-slate-400">Price</th>
                <th className="px-4 py-3 text-left font-semibold uppercase tracking-wide text-slate-400">Stock</th>
                <th className="px-4 py-3 text-right font-semibold uppercase tracking-wide text-slate-400">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {items.map((p) => (
                <tr key={p._id} className="bg-slate-900/40 transition hover:bg-white/5">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img src={p.images?.[0]} alt="" className="h-11 w-11 rounded-xl border border-white/10 object-cover" />
                      <span className="max-w-[220px] font-medium text-slate-200 line-clamp-1">{p.title}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-400">{p.brand}</td>
                  <td className="px-4 py-3 text-slate-200">${p.discountPrice ?? p.price}</td>
                  <td className="px-4 py-3 text-slate-200">{p.stock}</td>
                  <td className="px-4 py-3 text-right">
                    <Link to={`/admin/products/${p._id}/edit`} className="font-medium text-accent-glow transition hover:text-white">
                      Edit
                    </Link>
                    <button type="button" className="ml-4 font-medium text-rose-300 transition hover:text-rose-200" onClick={() => remove(p._id)}>
                      Delete
                    </button>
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
