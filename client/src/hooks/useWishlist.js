import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';

const KEY = 'luxe_wishlist';

const readLocal = () => {
  try {
    return new Set(JSON.parse(localStorage.getItem(KEY) || '[]'));
  } catch {
    return new Set();
  }
};

export function useWishlist() {
  const { user, toggleWishlistServer, fetchServerWishlist } = useAuth();
  const [ids, setIds] = useState(() => readLocal());

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify([...ids]));
  }, [ids]);

  useEffect(() => {
    if (!user?.token) return;
    (async () => {
      try {
        const list = await fetchServerWishlist();
        setIds(new Set(list.map((p) => p._id)));
      } catch {
        /* guest or error */
      }
    })();
  }, [user?.token, fetchServerWishlist]);

  const has = useCallback((id) => ids.has(id), [ids]);

  const toggle = useCallback(
    async (productId) => {
      const next = new Set(ids);
      if (next.has(productId)) next.delete(productId);
      else next.add(productId);
      setIds(next);
      if (user?.token) {
        try {
          const data = await toggleWishlistServer(productId);
          if (Array.isArray(data)) setIds(new Set(data.map((p) => p._id)));
        } catch {
          /* rollback optional */
        }
      }
    },
    [ids, user?.token, toggleWishlistServer]
  );

  return { ids: [...ids], has, toggle };
}
