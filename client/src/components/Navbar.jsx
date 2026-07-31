import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

const linkClass = ({ isActive }) =>
  `text-sm font-semibold transition-all ${isActive ? 'text-blue-600' : 'text-gray-600 hover:text-blue-600'}`;

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const { count, setDrawerOpen } = useCart();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const { pathname } = useLocation();

  // The home page renders its own navbar embedded inside the Shoponix hero
  // banner, so the standalone bar below only needs to show on every other
  // route (shop, product pages, checkout, account, admin, etc.).
  if (pathname === '/') return null;

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/80 backdrop-blur-xl shadow-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2" onClick={close}>
          <motion.span
            whileHover={{ scale: 1.05 }}
            className="font-display text-2xl font-bold tracking-tight text-gray-900"
          >
            Shop<span className="bg-gradient-to-r from-blue-600 to-blue-400 bg-clip-text text-transparent">onix</span>
          </motion.span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          <NavLink to="/" end className={linkClass}>
            Home
          </NavLink>
          <NavLink to="/shop" className={linkClass}>
            Shop
          </NavLink>
          <NavLink to="/wishlist" className={linkClass}>
            Wishlist
          </NavLink>
          {user && (
            <NavLink to="/orders" className={linkClass}>
              Orders
            </NavLink>
          )}
          {isAdmin && (
            <NavLink to="/admin" className={linkClass}>
              Admin
            </NavLink>
          )}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <span className="max-w-[140px] truncate text-sm text-gray-600">{user.name}</span>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                type="button"
                onClick={logout}
                className="rounded-full border-2 border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-blue-400 hover:text-blue-600"
              >
                Logout
              </motion.button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-full px-4 py-2 text-sm font-semibold text-gray-600 transition hover:text-blue-600"
              >
                Sign in
              </Link>
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Link
                  to="/register"
                  className="rounded-full bg-gradient-to-r from-blue-600 to-blue-500 px-4 py-2 text-sm font-semibold text-white transition hover:shadow-lg"
                >
                  Register
                </Link>
              </motion.div>
            </>
          )}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="relative rounded-full border-2 border-blue-200 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-600 shadow-sm transition hover:border-blue-300 hover:shadow-md"
          >
            Cart
            {count > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -right-2 -top-2 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-[#ee5a52] px-1 text-[10px] font-bold text-white"
              >
                {count}
              </motion.span>
            )}
          </motion.button>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <motion.button
            whileTap={{ scale: 0.95 }}
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="relative rounded-full border-2 border-blue-200 p-2 text-blue-600"
            aria-label="Open cart"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
            {count > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -right-0.5 -top-0.5 h-4 min-w-[1rem] rounded-full bg-[#ee5a52] px-1 text-center text-[10px] font-bold leading-4 text-white"
              >
                {count}
              </motion.span>
            )}
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.95 }}
            type="button"
            className="rounded-lg border-2 border-gray-300 p-2 text-gray-700"
            aria-label="Menu"
            onClick={() => setOpen((o) => !o)}
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {open ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </motion.button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-t border-gray-200 bg-gray-50 md:hidden"
          >
            <div className="flex flex-col gap-1 px-4 py-4">
              <MobileLink to="/" onClick={close}>
                Home
              </MobileLink>
              <MobileLink to="/shop" onClick={close}>
                Shop
              </MobileLink>
              <MobileLink to="/wishlist" onClick={close}>
                Wishlist
              </MobileLink>
              {user && (
                <MobileLink to="/orders" onClick={close}>
                  Orders
                </MobileLink>
              )}
              {isAdmin && (
                <MobileLink to="/admin" onClick={close}>
                  Admin
                </MobileLink>
              )}
              <hr className="my-2 border-gray-200" />
              {user ? (
                <>
                  <span className="px-3 py-2 text-sm text-gray-600">{user.name}</span>
                  <button
                    type="button"
                    className="rounded-xl px-3 py-2 text-left text-sm font-semibold text-gray-700 hover:text-blue-600"
                    onClick={() => {
                      logout();
                      close();
                    }}
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <MobileLink to="/login" onClick={close}>
                    Sign in
                  </MobileLink>
                  <MobileLink to="/register" onClick={close}>
                    Create account
                  </MobileLink>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function MobileLink({ to, children, onClick }) {
  return (
    <motion.div whileHover={{ x: 4 }}>
      <Link
        to={to}
        onClick={onClick}
        className="rounded-xl px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition"
      >
        {children}
      </Link>
    </motion.div>
  );
}
