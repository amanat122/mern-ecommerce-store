import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { productsApi } from '../api/client.js';
import { useDebounce } from '../hooks/useDebounce.js';

export default function SearchBar({ initial = '', onSearch }) {
  const [q, setQ] = useState(initial);
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const debounced = useDebounce(q, 280);
  const navigate = useNavigate();
  const wrapRef = useRef(null);

  useEffect(() => {
    if (debounced.trim().length < 2) {
      setSuggestions([]);
      return;
    }
    let cancelled = false;
    productsApi
      .suggestions(debounced)
      .then(({ data }) => {
        if (!cancelled) setSuggestions(data);
      })
      .catch(() => {
        if (!cancelled) setSuggestions([]);
      });
    return () => {
      cancelled = true;
    };
  }, [debounced]);

  useEffect(() => {
    const onDoc = (e) => {
      if (!wrapRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const submit = (e) => {
    e.preventDefault();
    if (onSearch) {
      onSearch(q);
    } else {
      navigate(`/shop?search=${encodeURIComponent(q)}`);
    }
    setOpen(false);
  };

  return (
    <div ref={wrapRef} className="relative w-full max-w-xl">
      <form onSubmit={submit} className="relative">
        <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-gray-400">⌕</span>
        <motion.input
          whileFocus={{ scale: 1.02 }}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Search products, brands..."
          className="w-full rounded-full border-2 border-gray-300 bg-white py-3 pl-11 pr-28 text-sm text-gray-900 outline-none ring-2 ring-transparent transition placeholder:text-gray-400 focus:border-blue-400 focus:ring-blue-100"
        />
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          type="submit"
          className="absolute inset-y-2 right-2 rounded-full bg-gradient-to-r from-blue-600 to-blue-500 px-4 py-1 text-xs font-bold text-white transition hover:shadow-lg"
        >
          Search
        </motion.button>
      </form>

      <AnimatePresence>
        {open && suggestions.length > 0 && (
          <motion.ul
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            className="absolute z-40 mt-2 max-h-80 w-full overflow-auto rounded-2xl border-2 border-gray-200 bg-white py-2 shadow-lg backdrop-blur-xl"
          >
            {suggestions.map((s, idx) => (
              <motion.li
                key={s._id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                <motion.button
                  whileHover={{ x: 4, backgroundColor: '#f3f4f6' }}
                  type="button"
                  className="flex w-full items-center gap-3 px-3 py-2 text-left text-sm transition"
                  onClick={() => {
                    navigate(`/product/${s._id}`);
                    setOpen(false);
                  }}
                >
                  <img src={s.images?.[0]} alt="" className="h-10 w-10 rounded-lg object-cover border border-gray-200" />
                  <span className="line-clamp-1 flex-1 text-gray-900 font-medium">{s.title}</span>
                </motion.button>
              </motion.li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
