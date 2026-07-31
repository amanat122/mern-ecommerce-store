import { useEffect, useState } from 'react';
import PageMotion from '../components/PageMotion.jsx';
import ProductGrid from '../components/ProductGrid.jsx';
import { productsApi } from '../api/client.js';
import { useWishlist } from '../hooks/useWishlist.js';
import { useAuth } from '../context/AuthContext.jsx';
import { ProductGridSkeleton } from '../components/Skeletons.jsx';

export default function Wishlist() {
  const { user, fetchServerWishlist } = useAuth();
  const { has, toggle, ids } = useWishlist();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        if (user?.token) {
          const list = await fetchServerWishlist();
          if (!cancelled) setProducts(list);
        } else if (ids.length) {
          const list = await Promise.all(ids.map((id) => productsApi.one(id).then((r) => r.data)));
          if (!cancelled) setProducts(list);
        } else if (!cancelled) {
          setProducts([]);
        }
      } catch {
        if (!cancelled) setProducts([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user?.token, ids.join(','), fetchServerWishlist]);

  return (
    <PageMotion className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl font-bold text-gray-900">Wishlist</h1>
      <p className="mt-2 text-gray-600">Items you love, saved for later.</p>
      <div className="mt-10">
        {loading ? (
          <ProductGridSkeleton count={4} />
        ) : (
          <ProductGrid products={products} onWishToggle={toggle} wishlistHas={has} />
        )}
      </div>
    </PageMotion>
  );
}
