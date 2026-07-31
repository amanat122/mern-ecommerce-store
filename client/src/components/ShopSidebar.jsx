import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { categoriesApi } from '../api/client.js';

export default function ShopSidebar({ filters, onChange }) {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    categoriesApi
      .list()
      .then(({ data }) => setCategories(data))
      .catch(() => setCategories([]));
  }, []);

  return (
    <motion.aside
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="rounded-2xl border-2 border-gray-200 bg-white p-5 shadow-md h-fit sticky top-20"
    >
      <h2 className="font-display text-sm font-bold uppercase tracking-wider text-gray-900">Filters</h2>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="mt-6"
      >
        <p className="text-xs font-bold text-gray-700">Category</p>
        <select
          className="mt-2 w-full rounded-xl border-2 border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition font-medium"
          value={filters.category}
          onChange={(e) => onChange({ ...filters, category: e.target.value, page: 1 })}
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.15 }}
        className="mt-6 grid grid-cols-2 gap-3"
      >
        <div>
          <p className="text-xs font-bold text-gray-700">Min price</p>
          <input
            type="number"
            min={0}
            placeholder="0"
            className="mt-2 w-full rounded-xl border-2 border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition font-medium"
            value={filters.minPrice}
            onChange={(e) => onChange({ ...filters, minPrice: e.target.value, page: 1 })}
          />
        </div>
        <div>
          <p className="text-xs font-bold text-gray-700">Max price</p>
          <input
            type="number"
            min={0}
            placeholder="Any"
            className="mt-2 w-full rounded-xl border-2 border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition font-medium"
            value={filters.maxPrice}
            onChange={(e) => onChange({ ...filters, maxPrice: e.target.value, page: 1 })}
          />
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="mt-6"
      >
        <p className="text-xs font-bold text-gray-700">Sort by</p>
        <select
          className="mt-2 w-full rounded-xl border-2 border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition font-medium"
          value={`${filters.sort}-${filters.order}`}
          onChange={(e) => {
            const [sort, order] = e.target.value.split('-');
            onChange({ ...filters, sort, order, page: 1 });
          }}
        >
          <option value="createdAt-desc">Newest</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="rating-desc">Top rated</option>
        </select>
      </motion.div>

      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.25 }}
        type="button"
        className="mt-6 w-full rounded-full border-2 border-gray-300 bg-white py-2.5 text-sm font-bold text-gray-700 transition hover:bg-gray-50 hover:border-blue-400 hover:text-blue-600"
        onClick={() => onChange({ category: '', minPrice: '', maxPrice: '', sort: 'createdAt', order: 'desc', search: '', page: 1 })}
      >
        Reset filters
      </motion.button>
    </motion.aside>
  );
}
