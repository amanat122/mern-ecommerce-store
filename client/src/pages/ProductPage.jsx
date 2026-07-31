import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import PageMotion from '../components/PageMotion.jsx';
import ProductGallery from '../components/ProductGallery.jsx';
import ProductGrid from '../components/ProductGrid.jsx';
import { productsApi } from '../api/client.js';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useWishlist } from '../hooks/useWishlist.js';
import { pushRecentProduct } from '../utils/recentlyViewed.js';

function formatMoney(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);
}

export default function ProductPage() {
  const { id } = useParams();
  const { addItem } = useCart();
  const { user } = useAuth();
  const { has, toggle } = useWishlist();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [review, setReview] = useState({ rating: 5, comment: '' });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [{ data: p }, { data: r }] = await Promise.all([
          productsApi.one(id),
          productsApi.related(id),
        ]);
        if (!cancelled) {
          setProduct(p);
          setRelated(r);
          pushRecentProduct(p);
        }
      } catch {
        if (!cancelled) setProduct(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const submitReview = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Sign in to leave a review');
      return;
    }
    try {
      await productsApi.review(id, review);
      toast.success('Thanks for your review');
      setReview({ rating: 5, comment: '' });
      const { data: p } = await productsApi.one(id);
      setProduct(p);
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-24 text-center text-gray-400">
        <span className="inline-block h-10 w-10 animate-spin rounded-full border-2 border-gray-300 border-t-blue-500" />
      </div>
    );
  }

  if (!product) {
    return (
      <PageMotion className="mx-auto max-w-7xl px-4 py-24 text-center">
        <p className="text-gray-600">Product not found.</p>
      </PageMotion>
    );
  }

  const effective = product.discountPrice ?? product.price;
  const hasDiscount = product.discountPrice != null && product.discountPrice < product.price;

  return (
    <PageMotion className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-12 lg:grid-cols-2">
        <ProductGallery images={product.images} />
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">{product.brand}</p>
          <h1 className="mt-2 font-display text-3xl font-bold text-gray-900 sm:text-4xl">{product.title}</h1>
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-gray-900">{formatMoney(effective)}</span>
              {hasDiscount && <span className="text-lg text-gray-400 line-through">{formatMoney(product.price)}</span>}
            </div>
            <span className="rounded-full border border-yellow-200 bg-yellow-50 px-3 py-1 text-xs text-yellow-800 font-medium">
              ★ {product.rating?.toFixed(1)} ({product.numReviews} reviews)
            </span>
            <span className="text-xs text-gray-600 font-medium">{product.stock} in stock</span>
          </div>
          <p className="mt-6 leading-relaxed text-gray-700">{product.description}</p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <div className="flex items-center rounded-full border-2 border-gray-300 bg-white">
              <button type="button" className="px-4 py-2 text-lg text-gray-700 hover:text-gray-900" onClick={() => setQty((q) => Math.max(1, q - 1))}>
                −
              </button>
              <span className="w-10 text-center text-sm font-semibold text-gray-900">{qty}</span>
              <button
                type="button"
                className="px-4 py-2 text-lg text-gray-700 hover:text-gray-900"
                onClick={() => setQty((q) => Math.min(product.stock || 99, q + 1))}
              >
                +
              </button>
            </div>
            <motion.button
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={() => addItem(product, qty)}
              className="rounded-full bg-gradient-to-r from-blue-600 to-blue-500 px-8 py-3 text-sm font-semibold text-white shadow-md transition hover:shadow-lg"
            >
              Add to cart
            </motion.button>
            <button
              type="button"
              onClick={() => toggle(product._id)}
              className={`rounded-full border-2 px-6 py-3 text-sm font-medium transition ${
                has(product._id)
                  ? 'border-red-500 bg-red-50 text-red-600'
                  : 'border-gray-300 text-gray-700 hover:border-gray-400 hover:bg-gray-50'
              }`}
            >
              Wishlist
            </button>
          </div>
        </div>
      </div>

      <section className="mt-20 border-t border-gray-200 pt-12">
        <h2 className="font-display text-2xl font-bold text-gray-900">Reviews</h2>
        <div className="mt-6 grid gap-8 lg:grid-cols-2">
          <div className="space-y-4">
            {product.reviews?.length ? (
              product.reviews.map((r) => (
                <div key={r._id} className="rounded-2xl border-2 border-gray-200 bg-gray-50 p-4">
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-gray-900">{r.name}</p>
                    <span className="text-xs font-bold text-yellow-600">★ {r.rating}</span>
                  </div>
                  <p className="mt-2 text-sm text-gray-700">{r.comment}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-600">No reviews yet — be the first.</p>
            )}
          </div>
          <form onSubmit={submitReview} className="rounded-2xl border-2 border-gray-300 bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold text-gray-900">Write a review</p>
            <label className="mt-4 block text-xs font-medium text-gray-700">
              Rating
              <select
                className="mt-2 w-full rounded-xl border-2 border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                value={review.rating}
                onChange={(e) => setReview({ ...review, rating: Number(e.target.value) })}
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n} stars
                  </option>
                ))}
              </select>
            </label>
            <label className="mt-4 block text-xs font-medium text-gray-700">
              Comment
              <textarea
                required
                rows={4}
                className="mt-2 w-full rounded-xl border-2 border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                value={review.comment}
                onChange={(e) => setReview({ ...review, comment: e.target.value })}
              />
            </label>
            <button type="submit" className="mt-4 w-full rounded-full bg-gradient-to-r from-blue-600 to-blue-500 py-2.5 text-sm font-semibold text-white transition hover:shadow-md">
              Submit review
            </button>
          </form>
        </div>
      </section>

      <section className="mt-20">
        <h2 className="font-display text-2xl font-bold text-gray-900">Related products</h2>
        <div className="mt-8">
          <ProductGrid products={related} onWishToggle={toggle} wishlistHas={has} />
        </div>
      </section>
    </PageMotion>
  );
}
