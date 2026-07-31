import { motion } from 'framer-motion';
import ProductCard from './ProductCard.jsx';

export default function ProductGrid({ products, onWishToggle, wishlistHas }) {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  if (!products?.length) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border-2 border-dashed border-gray-300 bg-gray-50 py-20 text-center text-gray-400"
      >
        No products match your filters.
      </motion.div>
    );
  }
  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
    >
      {products.map((p) => (
        <ProductCard key={p._id} product={p} onWishToggle={onWishToggle} wishlisted={wishlistHas?.(p._id)} />
      ))}
    </motion.div>
  );
}
