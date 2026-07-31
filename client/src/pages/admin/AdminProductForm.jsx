import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { categoriesApi, productsApi } from '../../api/client.js';

export default function AdminProductForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: '',
    price: '',
    discountPrice: '',
    brand: '',
    stock: '',
    featured: false,
    imagesText: '',
  });

  useEffect(() => {
    categoriesApi.list().then(({ data }) => {
      setCategories(data);
      if (!isEdit && data[0]) setForm((f) => ({ ...f, category: data[0]._id }));
    });
  }, [isEdit]);

  useEffect(() => {
    if (!isEdit) return;
    productsApi
      .one(id)
      .then(({ data }) => {
        setForm({
          title: data.title,
          description: data.description,
          category: data.category?._id || data.category,
          price: String(data.price),
          discountPrice: data.discountPrice != null ? String(data.discountPrice) : '',
          brand: data.brand,
          stock: String(data.stock),
          featured: !!data.featured,
          imagesText: (data.images || []).join('\n'),
        });
      })
      .catch(() => toast.error('Failed to load product'));
  }, [id, isEdit]);

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  const uploadFiles = async (e) => {
    const files = e.target.files;
    if (!files?.length) return;
    const fd = new FormData();
    for (const file of files) {
      fd.append('images', file);
    }
    try {
      const { data } = await productsApi.uploadImages(fd);
      const existing = form.imagesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      const merged = [...existing, ...data.images].join('\n');
      setForm((f) => ({ ...f, imagesText: merged }));
      toast.success('Images uploaded');
    } catch (err) {
      toast.error(err.message);
    }
    e.target.value = '';
  };

  const submit = async (e) => {
    e.preventDefault();
    const images = form.imagesText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    if (!images.length) {
      toast.error('Add at least one image URL or upload files');
      return;
    }
    const body = {
      title: form.title,
      description: form.description,
      category: form.category,
      price: Number(form.price),
      discountPrice: form.discountPrice === '' ? null : Number(form.discountPrice),
      brand: form.brand,
      stock: Number(form.stock),
      featured: form.featured,
      images,
    };
    if (!isEdit) {
      body.rating = 4.5;
      body.numReviews = 0;
    }
    setBusy(true);
    try {
      if (isEdit) {
        await productsApi.update(id, body);
        toast.success('Product updated');
      } else {
        await productsApi.create(body);
        toast.success('Product created');
      }
      navigate('/admin/products');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-5 shadow-card">
        <h1 className="font-display text-2xl font-semibold text-white">{isEdit ? 'Edit product' : 'New product'}</h1>
        <p className="mt-1 text-sm text-slate-400">Add the details that make your catalog shine.</p>
      </div>
      <form onSubmit={submit} className="max-w-4xl space-y-5 rounded-3xl border border-white/10 bg-slate-900/70 p-6 shadow-card">
        <label className="block text-sm font-medium text-slate-200">
          Title
          <input name="title" required className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/70 px-3 py-2.5 text-sm text-slate-100 outline-none ring-0 transition focus:border-accent/40" value={form.title} onChange={onChange} />
        </label>
        <label className="block text-sm font-medium text-slate-200">
          Description
          <textarea name="description" required rows={4} className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/70 px-3 py-2.5 text-sm text-slate-100 outline-none transition focus:border-accent/40" value={form.description} onChange={onChange} />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium text-slate-200">
            Category
            <select name="category" required className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/70 px-3 py-2.5 text-sm text-slate-100 outline-none transition focus:border-accent/40" value={form.category} onChange={onChange}>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-medium text-slate-200">
            Brand
            <input name="brand" required className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/70 px-3 py-2.5 text-sm text-slate-100 outline-none transition focus:border-accent/40" value={form.brand} onChange={onChange} />
          </label>
          <label className="block text-sm font-medium text-slate-200">
            Price
            <input name="price" type="number" min={0} step="0.01" required className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/70 px-3 py-2.5 text-sm text-slate-100 outline-none transition focus:border-accent/40" value={form.price} onChange={onChange} />
          </label>
          <label className="block text-sm font-medium text-slate-200">
            Discount price (optional)
            <input name="discountPrice" type="number" min={0} step="0.01" className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/70 px-3 py-2.5 text-sm text-slate-100 outline-none transition focus:border-accent/40" value={form.discountPrice} onChange={onChange} />
          </label>
          <label className="block text-sm font-medium text-slate-200">
            Stock
            <input name="stock" type="number" min={0} required className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/70 px-3 py-2.5 text-sm text-slate-100 outline-none transition focus:border-accent/40" value={form.stock} onChange={onChange} />
          </label>
          <label className="flex items-center gap-2 pt-6 text-sm text-slate-300">
            <input name="featured" type="checkbox" checked={form.featured} onChange={onChange} className="h-4 w-4 rounded border-white/20 bg-slate-950/70 text-accent focus:ring-accent" />
            Featured on homepage
          </label>
        </div>
        <label className="block text-sm font-medium text-slate-200">
          Image URLs (one per line) — or upload files below
          <textarea name="imagesText" rows={5} className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/70 px-3 py-2.5 font-mono text-xs text-slate-100 outline-none transition focus:border-accent/40" value={form.imagesText} onChange={onChange} />
        </label>
        <div className="rounded-2xl border border-dashed border-white/10 bg-slate-950/40 p-4">
          <p className="text-sm font-medium text-slate-200">Upload images (admin)</p>
          <input type="file" accept="image/*" multiple className="mt-2 text-sm text-slate-300" onChange={uploadFiles} />
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={busy} className="rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-accent/20 transition hover:bg-accent-glow disabled:opacity-50">
            {busy ? 'Saving…' : 'Save'}
          </button>
          <button type="button" className="rounded-full border border-white/15 px-6 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/5" onClick={() => navigate(-1)}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
