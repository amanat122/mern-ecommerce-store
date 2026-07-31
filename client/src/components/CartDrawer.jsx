import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useCart } from '../context/CartContext.jsx';

function formatMoney(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);
}

export default function CartDrawer() {
  const { drawerOpen, setDrawerOpen, items, setQty, removeItem, subtotal, tax, shipping, total } = useCart();

  return (
    <AnimatePresence>
      {drawerOpen && (
        <>
          <motion.button
            type="button"
            aria-label="Close cart overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 260 }}
            className="fixed inset-y-0 right-0 z-[70] flex w-full max-w-md flex-col border-l-2 border-gray-200 bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b-2 border-gray-200 px-5 py-4 bg-gradient-to-r from-blue-50 to-white">
              <h2 className="font-display text-lg font-bold text-gray-900">Your Cart</h2>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                type="button"
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-900 transition"
                onClick={() => setDrawerOpen(false)}
              >
                ✕
              </motion.button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {!items.length ? (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-sm text-gray-500"
                >
                  Your cart is empty.
                </motion.p>
              ) : (
                <motion.ul
                  variants={{ hidden: { opacity: 0 }, show: { opacity: 1 } }}
                  initial="hidden"
                  animate="show"
                  className="space-y-4"
                >
                  {items.map((item, idx) => (
                    <motion.li
                      key={item._id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="flex gap-3 rounded-xl border-2 border-gray-200 bg-gray-50 p-3 hover:border-blue-300 transition"
                    >
                      <img src={item.image} alt="" className="h-20 w-20 rounded-lg object-cover border border-gray-200" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-gray-900">{item.title}</p>
                        <p className="mt-1 text-xs text-gray-500">{formatMoney(item.price)} each</p>
                        <div className="mt-2 flex items-center gap-2">
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            type="button"
                            className="h-7 w-7 rounded border-2 border-gray-300 text-sm bg-white hover:bg-blue-50 hover:border-blue-400 transition"
                            onClick={() => setQty(item._id, item.qty - 1)}
                          >
                            −
                          </motion.button>
                          <span className="w-6 text-center text-sm font-semibold text-gray-900">{item.qty}</span>
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            type="button"
                            className="h-7 w-7 rounded border-2 border-gray-300 text-sm bg-white hover:bg-blue-50 hover:border-blue-400 transition"
                            onClick={() => setQty(item._id, item.qty + 1)}
                          >
                            +
                          </motion.button>
                          <motion.button
                            whileHover={{ x: 4 }}
                            type="button"
                            className="ml-auto text-xs font-semibold text-red-500 hover:text-red-600 transition"
                            onClick={() => removeItem(item._id)}
                          >
                            Remove
                          </motion.button>
                        </div>
                      </div>
                    </motion.li>
                  ))}
                </motion.ul>
              )}
            </div>

            <div className="border-t-2 border-gray-200 bg-gradient-to-b from-white to-gray-50 px-5 py-5">
              <div className="space-y-3 text-sm font-medium">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span className="text-gray-900 font-semibold">{formatMoney(subtotal)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Tax (est.)</span>
                  <span className="text-gray-900 font-semibold">{formatMoney(tax)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Shipping</span>
                  <span className="text-gray-900 font-semibold">{shipping === 0 ? 'Free' : formatMoney(shipping)}</span>
                </div>
                <div className="flex justify-between border-t-2 border-gray-200 pt-3 text-base font-bold text-blue-600">
                  <span>Total</span>
                  <span>{formatMoney(total)}</span>
                </div>
              </div>
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Link
                  to="/checkout"
                  onClick={() => setDrawerOpen(false)}
                  className="mt-4 block w-full rounded-full bg-gradient-to-r from-blue-600 to-blue-500 py-3 text-center text-sm font-bold text-white transition hover:shadow-lg"
                >
                  Checkout
                </Link>
              </motion.div>
              <motion.div whileHover={{ color: '#ee5a52' }}>
                <Link
                  to="/cart"
                  onClick={() => setDrawerOpen(false)}
                  className="mt-2 block text-center text-xs font-semibold text-gray-600 hover:text-blue-600 transition"
                >
                  View full cart
                </Link>
              </motion.div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
