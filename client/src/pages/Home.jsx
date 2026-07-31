import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Hero from '../components/Hero.jsx';
import ProductGrid from '../components/ProductGrid.jsx';
import SearchBar from '../components/SearchBar.jsx';
import { productsApi, categoriesApi } from '../api/client.js';
import { ProductGridSkeleton } from '../components/Skeletons.jsx';
import { useWishlist } from '../hooks/useWishlist.js';
import { getRecentProducts } from '../utils/recentlyViewed.js';

const testimonials = [
  { name: 'Alex Rivera', role: 'Creative Director', quote: 'The most polished storefront template we shipped this year.' },
  { name: 'Jordan Lee', role: 'Founder', quote: 'Checkout feels premium. Our conversion jumped on week one.' },
  { name: 'Sam Patel', role: 'Ops Lead', quote: 'Admin tools are intuitive — inventory updates take seconds.' },
];

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const { has, toggle } = useWishlist();
  const recent = getRecentProducts();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [fp, cat] = await Promise.all([
          productsApi.list({ featured: true, limit: 8 }),
          categoriesApi.list(),
        ]);
        if (!cancelled) {
          setFeatured(fp.data.products);
          setCategories(cat.data);
        }
      } catch {
        if (!cancelled) {
          setFeatured([]);
          setCategories([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div>
      <Hero />

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-gray-900">Find your next favorite</h2>
            <p className="mt-2 max-w-xl text-gray-600">Search across thousands of SKUs with instant suggestions.</p>
          </div>
        </div>
        <div className="mt-8">
          <SearchBar />
        </div>
      </section>

      <section className="border-y border-gray-200 bg-gray-50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-600">Curated</p>
              <h2 className="mt-2 font-display text-3xl font-bold text-gray-900">Featured products</h2>
            </div>
            <Link to="/shop" className="text-sm font-medium text-blue-600 hover:text-blue-700">
              View all →
            </Link>
          </div>
          <div className="mt-10">
            {loading ? (
              <ProductGridSkeleton count={8} />
            ) : (
              <ProductGrid products={featured} onWishToggle={toggle} wishlistHas={has} />
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-600">Discover</p>
          <h2 className="mt-2 font-display text-3xl font-bold text-slate-900">Shop by category</h2>
          <p className="mt-3 text-slate-600">Jump into handpicked collections that feel curated, premium, and easy to browse.</p>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c, i) => (
            <motion.div
              key={c._id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
            >
              <Link
                to={`/shop?category=${c._id}`}
                className="group relative block overflow-hidden rounded-[28px] border border-slate-200 bg-gradient-to-br from-slate-900 via-slate-800 to-blue-950 p-8 shadow-[0_18px_45px_-18px_rgba(15,23,42,0.55)] transition hover:-translate-y-1 hover:shadow-[0_24px_60px_-20px_rgba(37,99,235,0.45)]"
              >
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(96,165,250,0.2),_transparent_45%)]" />
                <div className="relative">
                  <p className="text-xs font-semibold uppercase tracking-[0.25em] text-blue-200">Browse</p>
                  <p className="mt-3 font-display text-2xl font-semibold text-white transition group-hover:text-blue-200">{c.name}</p>
                  <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate-300">{c.description}</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {recent.length > 0 && (
        <section className="border-t border-gray-200 bg-gray-50 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="font-display text-2xl font-bold text-gray-900">Recently viewed</h2>
            <div className="mt-8 flex gap-4 overflow-x-auto pb-2">
              {recent.map((p) => (
                <Link
                  key={p._id}
                  to={`/product/${p._id}`}
                  className="w-40 flex-shrink-0 overflow-hidden rounded-xl border-2 border-gray-200 bg-white transition hover:border-blue-400 hover:shadow-md"
                >
                  <img src={p.image} alt="" className="aspect-square w-full object-cover" />
                  <div className="p-3">
                    <p className="line-clamp-2 text-xs font-medium text-gray-900">{p.title}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <h2 className="text-center font-display text-3xl font-bold text-gray-900">Loved by teams</h2>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {testimonials.map((t) => (
            <div key={t.name} className="rounded-2xl border-2 border-gray-200 bg-white p-6 shadow-md">
              <p className="text-sm leading-relaxed text-gray-700">"{t.quote}"</p>
              <p className="mt-4 text-sm font-semibold text-gray-900">{t.name}</p>
              <p className="text-xs text-gray-600">{t.role}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-gray-200 bg-gradient-to-r from-blue-50 via-white to-blue-50 py-16">
        <div className="mx-auto flex max-w-4xl flex-col items-center px-4 text-center sm:px-6">
          <h2 className="font-display text-3xl font-bold text-gray-900">Join the list</h2>
          <p className="mt-2 text-gray-700">Product drops, private sales, and design notes — once a week.</p>
          <form
            className="mt-8 flex w-full max-w-md flex-col gap-3 sm:flex-row"
            onSubmit={(e) => {
              e.preventDefault();
            }}
          >
            <input
              type="email"
              required
              placeholder="you@company.com"
              className="flex-1 rounded-full border-2 border-gray-300 bg-white px-5 py-3 text-sm text-gray-900 placeholder:text-gray-400 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
            />
            <button
              type="submit"
              className="rounded-full bg-gradient-to-r from-blue-600 to-blue-500 px-6 py-3 text-sm font-semibold text-white transition hover:shadow-lg"
            >
              Subscribe
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
