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
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end"
        >
          <div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-gray-900">Find your next favorite</h2>
            <p className="mt-2 max-w-xl text-gray-600">Search across thousands of SKUs with instant suggestions.</p>
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="mt-8"
        >
          <SearchBar />
        </motion.div>
      </section>

      <section className="border-y-2 border-gray-200 bg-gradient-to-b from-blue-50 to-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex items-end justify-between gap-4"
          >
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">Curated</p>
              <h2 className="mt-2 font-display text-3xl font-bold text-gray-900">Featured products</h2>
            </div>
            <motion.div whileHover={{ x: 4 }}>
              <Link to="/shop" className="text-sm font-bold text-blue-600 hover:text-blue-700 transition">
                View all →
              </Link>
            </motion.div>
          </motion.div>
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
        <motion.h2
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="font-display text-3xl font-bold text-gray-900"
        >
          Shop by category
        </motion.h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c, i) => (
            <motion.div
              key={c._id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
            >
              <motion.div whileHover={{ y: -4 }}>
                <Link
                  to={`/shop?category=${c._id}`}
                  className="group relative block overflow-hidden rounded-2xl border-2 border-gray-200 bg-white p-8 shadow-md hover:shadow-lg transition"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-transparent opacity-0 group-hover:opacity-100 transition" />
                  <p className="relative text-xs font-bold uppercase tracking-wider text-blue-600">Browse</p>
                  <p className="relative mt-2 font-display text-2xl font-bold text-gray-900 group-hover:text-blue-600 transition">{c.name}</p>
                  <p className="relative mt-2 line-clamp-2 text-sm text-gray-600">{c.description}</p>
                </Link>
              </motion.div>
            </motion.div>
          ))}
        </div>
      </section>

      {recent.length > 0 && (
        <section className="border-t-2 border-gray-200 bg-gray-50 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <motion.h2
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="font-display text-2xl font-bold text-gray-900"
            >
              Recently viewed
            </motion.h2>
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="mt-8 flex gap-4 overflow-x-auto pb-2"
            >
              {recent.map((p, idx) => (
                <motion.div
                  key={p._id}
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  viewport={{ once: true }}
                >
                  <motion.div whileHover={{ scale: 1.05 }}>
                    <Link
                      to={`/product/${p._id}`}
                      className="w-40 flex-shrink-0 overflow-hidden rounded-xl border-2 border-gray-200 bg-white hover:border-blue-300 hover:shadow-md transition"
                    >
                      <img src={p.image} alt="" className="aspect-square w-full object-cover" />
                      <div className="p-3">
                        <p className="line-clamp-2 text-xs font-bold text-gray-900">{p.title}</p>
                      </div>
                    </Link>
                  </motion.div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <motion.h2
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center font-display text-3xl font-bold text-gray-900"
        >
          Loved by teams
        </motion.h2>
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mt-12 grid gap-6 md:grid-cols-3"
        >
          {testimonials.map((t, idx) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              viewport={{ once: true }}
              whileHover={{ y: -4 }}
              className="rounded-2xl border-2 border-gray-200 bg-white p-6 shadow-md hover:shadow-lg hover:border-blue-300 transition"
            >
              <p className="text-sm leading-relaxed text-gray-700">"{t.quote}"</p>
              <p className="mt-4 text-sm font-bold text-gray-900">{t.name}</p>
              <p className="text-xs text-gray-500 font-medium">{t.role}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      <section className="border-t-2 border-gray-200 bg-gradient-to-r from-blue-50 to-white py-16">
        <div className="mx-auto flex max-w-4xl flex-col items-center px-4 text-center sm:px-6">
          <motion.h2
            initial={{ opacity: 0, y: -10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="font-display text-3xl font-bold text-gray-900"
          >
            Join the list
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="mt-2 text-gray-600"
          >
            Product drops, private sales, and design notes — once a week.
          </motion.p>
          <motion.form
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="mt-8 flex w-full max-w-md flex-col gap-3 sm:flex-row"
            onSubmit={(e) => {
              e.preventDefault();
            }}
          >
            <motion.input
              whileFocus={{ scale: 1.02 }}
              type="email"
              required
              placeholder="you@company.com"
              className="flex-1 rounded-full border-2 border-gray-300 bg-white px-5 py-3 text-sm text-gray-900 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition placeholder:text-gray-400 font-medium"
            />
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              type="submit"
              className="rounded-full bg-gradient-to-r from-blue-600 to-blue-500 px-6 py-3 text-sm font-bold text-white shadow-md hover:shadow-lg transition"
            >
              Subscribe
            </motion.button>
          </motion.form>
        </div>
      </section>
    </div>
  );
}
