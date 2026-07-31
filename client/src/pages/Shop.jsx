import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import PageMotion from '../components/PageMotion.jsx';
import ShopSidebar from '../components/ShopSidebar.jsx';
import ProductGrid from '../components/ProductGrid.jsx';
import SearchBar from '../components/SearchBar.jsx';
import { productsApi } from '../api/client.js';
import { ProductGridSkeleton } from '../components/Skeletons.jsx';
import { useWishlist } from '../hooks/useWishlist.js';

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const { has, toggle } = useWishlist();
  const [data, setData] = useState({ products: [], page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);

  const filters = {
    category: params.get('category') || '',
    minPrice: params.get('minPrice') || '',
    maxPrice: params.get('maxPrice') || '',
    search: params.get('search') || '',
    sort: params.get('sort') || 'createdAt',
    order: params.get('order') || 'desc',
    featured: params.get('featured') || '',
    page: Number(params.get('page') || 1),
  };

  const setFilters = (next) => {
    const p = new URLSearchParams();
    Object.entries(next).forEach(([k, v]) => {
      if (v !== '' && v != null) p.set(k, String(v));
    });
    setParams(p);
  };

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    productsApi
      .list({
        page: filters.page,
        limit: 12,
        category: filters.category || undefined,
        minPrice: filters.minPrice || undefined,
        maxPrice: filters.maxPrice || undefined,
        search: filters.search || undefined,
        sort: filters.sort,
        order: filters.order,
        featured: filters.featured || undefined,
      })
      .then(({ data }) => {
        if (!cancelled) setData(data);
      })
      .catch(() => {
        if (!cancelled) setData({ products: [], page: 1, pages: 1 });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [
    filters.page,
    filters.category,
    filters.minPrice,
    filters.maxPrice,
    filters.search,
    filters.sort,
    filters.order,
    filters.featured,
  ]);

  return (
    <PageMotion className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between"
      >
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">Catalog</p>
          <h1 className="font-display text-4xl font-bold text-gray-900">Shop</h1>
          <p className="mt-2 text-gray-600">Filter by category, price, and sort order.</p>
        </div>
        <SearchBar initial={filters.search} onSearch={(q) => setFilters({ ...filters, search: q, page: 1 })} />
      </motion.div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[260px_1fr]">
        <ShopSidebar
          filters={filters}
          onChange={(next) => {
            const p = new URLSearchParams();
            if (next.category) p.set('category', next.category);
            if (next.minPrice) p.set('minPrice', next.minPrice);
            if (next.maxPrice) p.set('maxPrice', next.maxPrice);
            if (next.search) p.set('search', next.search);
            if (next.sort) p.set('sort', next.sort);
            if (next.order) p.set('order', next.order);
            if (next.featured) p.set('featured', next.featured);
            if (next.page > 1) p.set('page', String(next.page));
            setParams(p);
          }}
        />
        <div>
          {loading ? (
            <ProductGridSkeleton />
          ) : (
            <>
              <ProductGrid products={data.products} onWishToggle={toggle} wishlistHas={has} />
              {data.pages > 1 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mt-10 flex justify-center gap-2 flex-wrap"
                >
                  {Array.from({ length: data.pages }).map((_, i) => {
                    const page = i + 1;
                    const active = page === data.page;
                    return (
                      <motion.button
                        key={page}
                        whileHover={{ scale: active ? 1 : 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        type="button"
                        disabled={active}
                        onClick={() => setFilters({ ...filters, page })}
                        className={`h-10 min-w-[2.5rem] rounded-full px-3 text-sm font-bold transition ${
                          active
                            ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg'
                            : 'border-2 border-gray-300 text-gray-700 hover:border-blue-400 hover:text-blue-600 hover:shadow-md'
                        }`}
                      >
                        {page}
                      </motion.button>
                    );
                  })}
                </motion.div>
              )}
            </>
          )}
        </div>
      </div>
    </PageMotion>
  );
}
