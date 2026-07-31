import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

const navLinkClass = ({ isActive }) =>
  `text-sm font-medium transition-colors ${isActive ? 'text-white' : 'text-[#bcd2d8] hover:text-white'}`;

export default function Hero() {
  const { user, logout, isAdmin } = useAuth();
  const { count, setDrawerOpen } = useCart();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.16,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 26 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, ease: 'easeOut' },
    },
  };

  return (
    <section className="relative overflow-hidden bg-[#1e4a5b] rounded-[28px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="absolute left-[-160px] top-[60px] h-[420px] w-[420px] rounded-full border border-white/18 border-dashed" />
      <div className="absolute left-[-60px] bottom-[-220px] h-[420px] w-[420px] rounded-full border border-white/14 border-dashed" />
      <div className="absolute top-[-70px] right-[-70px] h-[190px] w-[190px] rounded-full bg-[#f8aca8]" />
      <div className="absolute bottom-[-90px] left-[-90px] h-[190px] w-[190px] rounded-full bg-[#ec9792]" />
      <div className="absolute top-[118px] right-[78px] h-[34px] w-[34px] rounded-full bg-[#f26a63]" />

      {/* ===== Embedded, fully functional navbar ===== */}
      <nav className="relative z-20 flex items-center justify-between py-2">
        <Link to="/" className="text-xl font-semibold tracking-tight text-white" onClick={close}>
          Shoponix
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/shop" className={navLinkClass}>
            Shop
          </NavLink>
          <NavLink to="/wishlist" className={navLinkClass}>
            Wishlist
          </NavLink>
          {user && (
            <NavLink to="/orders" className={navLinkClass}>
              Orders
            </NavLink>
          )}
          {isAdmin && (
            <NavLink to="/admin" className={navLinkClass}>
              Admin
            </NavLink>
          )}
        </div>

        <div className="hidden items-center gap-5 md:flex">
          {user ? (
            <>
              <span className="max-w-[120px] truncate text-sm text-[#bcd2d8]">Hi, {user.name}</span>
              <button
                type="button"
                onClick={logout}
                className="rounded-full border border-white/25 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Logout
              </button>
            </>
          ) : (
            <Link to="/login" className="text-sm font-medium text-[#bcd2d8] hover:text-white">
              Sign in
            </Link>
          )}

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="relative text-white hover:text-white/80"
            aria-label="Open cart"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            {count > 0 && (
              <span className="absolute -right-2 -top-2 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-[#f26a63] px-1 text-[10px] font-bold text-white">
                {count}
              </span>
            )}
          </button>

          {!user && (
            <Link
              to="/register"
              className="rounded-full bg-[#f26a63] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#ee5a52]"
            >
              Register
            </Link>
          )}
        </div>

        {/* Mobile controls */}
        <div className="flex items-center gap-3 md:hidden">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="relative text-white"
            aria-label="Open cart"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            {count > 0 && (
              <span className="absolute -right-2 -top-2 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-[#f26a63] px-1 text-[10px] font-bold text-white">
                {count}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="rounded-lg border border-white/25 p-2 text-white"
            aria-label="Menu"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {open ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="relative z-20 overflow-hidden md:hidden"
          >
            <div className="mt-2 flex flex-col gap-1 rounded-2xl bg-white/10 p-3 backdrop-blur-sm">
              <MobileLink to="/" onClick={close}>Home</MobileLink>
              <MobileLink to="/shop" onClick={close}>Shop</MobileLink>
              <MobileLink to="/wishlist" onClick={close}>Wishlist</MobileLink>
              {user && <MobileLink to="/orders" onClick={close}>Orders</MobileLink>}
              {isAdmin && <MobileLink to="/admin" onClick={close}>Admin</MobileLink>}
              <hr className="my-1 border-white/15" />
              {user ? (
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    close();
                  }}
                  className="rounded-xl px-3 py-2 text-left text-sm font-semibold text-white/90 hover:bg-white/10"
                >
                  Logout
                </button>
              ) : (
                <>
                  <MobileLink to="/login" onClick={close}>Sign in</MobileLink>
                  <MobileLink to="/register" onClick={close}>Register</MobileLink>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===== Hero content ===== */}
      <div className="relative z-10 grid gap-10 lg:grid-cols-[1fr_1fr] xl:gap-16">
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="relative">
          <div className="mt-10">
            <motion.h1 variants={itemVariants} className="max-w-[520px] text-4xl font-bold leading-[1.1] text-white sm:text-[44px]">
              One-stop <span className="font-cursive text-[#f26a63]">Online Shopping</span><br />For  Fashion Needs.
            </motion.h1>
            <motion.div variants={itemVariants}>
              <Link
                to="/shop"
                className="mt-8 inline-block rounded-full bg-[#f26a63] px-9 py-4 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(238,90,82,0.35)] transition hover:bg-[#ee5a52]"
              >
                See All Products
              </Link>
            </motion.div>
          </div>
        </motion.div>

        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="relative flex justify-center px-4 sm:px-0">
          <div className="relative flex items-center justify-center">
           <div className="">
            <img
              src="https://www.abl.com/wp-content/uploads/2026/04/Protecting-Your-Payment-Cards.png"
              alt="Woman shopping online with shopping bags"
              className="relative z-1 h-[660px] w-auto object-contain scale-150"
            />
            </div>

            

            <motion.div
              variants={itemVariants}
              className="absolute -bottom-10 right-[-30px] w-[150px] rounded-[16px] bg-white p-3 shadow-[0_16px_30px_rgba(10,30,40,0.28)]"
            >

              <img
                src="https://png.pngtree.com/png-vector/20221107/ourmid/pngtree-up-to-20-off-price-tag-design-png-image_6429660.png"
                alt="20% OFF"
                className="h-[88px] w-full rounded-[10px] object-cover"
              />
              <p className="mt-3 text-sm font-semibold text-[#123240]">{'Offer for Limmited Time'}</p>
            </motion.div>

            <motion.div variants={itemVariants} className="absolute left-[-10px] bottom-20 flex flex-col gap-2">
              <div className="rounded-[10px] bg-white px-4 py-2 text-sm font-bold text-[#123240] shadow-[0_10px_22px_rgba(0,0,0,0.22)]">
                Hush Puppies
              </div>
              <div className="rounded-[10px] bg-white px-4 py-2 text-sm font-bold text-[#f26a63] shadow-[0_10px_22px_rgba(0,0,0,0.22)]">
                <span className="mr-2">{'\u{1F98A}'}</span>{'FJ\u00c4LL RAVEN'}
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function MobileLink({ to, children, onClick }) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className="rounded-xl px-3 py-2 text-sm font-semibold text-white/90 hover:bg-white/10"
    >
      {children}
    </Link>
  );
}
