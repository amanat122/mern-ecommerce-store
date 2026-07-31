import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

function formatMoney(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);
}

export default function ProductCard({ product, onWishToggle, wishlisted }) {
  const effective = product.discountPrice ?? product.price;
  const hasDiscount = product.discountPrice != null && product.discountPrice < product.price;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -8 }}
      transition={{ type: 'spring', stiffness: 300, damping: 24 }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border-2 border-gray-200 bg-white shadow-md hover:shadow-xl transition-shadow"
    >
      <Link to={`/product/${product._id}`} className="block overflow-hidden">
        <div className="relative aspect-[4/5] overflow-hidden bg-gray-100">
          <motion.img
            src={product.images?.[0]}
            alt={product.title}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
            loading="lazy"
          />
          {hasDiscount && (
            <motion.span
              initial={{ scale: 0, rotate: -45 }}
              animate={{ scale: 1, rotate: 0 }}
              className="absolute left-3 top-3 rounded-full bg-gradient-to-r from-red-500 to-red-400 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white shadow-lg"
            >
              Sale
            </motion.span>
          )}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            type="button"
            onClick={(e) => {
              e.preventDefault();
              onWishToggle?.(product._id);
            }}
            className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border-2 border-gray-200 bg-white text-gray-700 backdrop-blur transition hover:border-blue-400 hover:bg-blue-50"
            aria-label="Wishlist"
          >
            <svg
              className={`h-4 w-4 transition ${wishlisted ? 'fill-red-500 text-red-500' : ''}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.8}
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
              />
            </svg>
          </motion.button>
        </div>
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">{product.brand}</p>
        <Link to={`/product/${product._id}`} className="mt-1 block">
          <h3 className="line-clamp-2 text-base font-bold leading-snug text-gray-900 transition group-hover:text-blue-600">
            {product.title}
          </h3>
        </Link>
        <div className="mt-auto flex items-center justify-between pt-4">
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-bold text-blue-600">{formatMoney(effective)}</span>
            {hasDiscount && (
              <span className="text-sm text-gray-400 line-through">{formatMoney(product.price)}</span>
            )}
          </div>
          <div className="flex items-center gap-1 text-xs text-yellow-500">
            <span>★</span>
            <span className="font-bold text-gray-700">{product.rating?.toFixed(1) ?? '—'}</span>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
