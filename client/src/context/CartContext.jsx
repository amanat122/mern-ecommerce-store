import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';

const CartContext = createContext(null);
const CART_KEY = 'luxe_cart';

const loadCart = () => {
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadCart);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items]);

  const addItem = (product, qty = 1) => {
    setItems((prev) => {
      const idx = prev.findIndex((i) => i._id === product._id);
      const price = product.discountPrice ?? product.price;
      if (idx >= 0) {
        const next = [...prev];
        const nQty = Math.min(next[idx].qty + qty, product.stock || 99);
        next[idx] = { ...next[idx], qty: nQty };
        toast.success('Cart updated');
        return next;
      }
      toast.success('Added to cart');
      return [
        ...prev,
        {
          _id: product._id,
          title: product.title,
          image: product.images?.[0],
          price,
          stock: product.stock,
          qty: Math.min(qty, product.stock || 99),
        },
      ];
    });
  };

  const removeItem = (id) => {
    setItems((prev) => prev.filter((i) => i._id !== id));
    toast.success('Removed from cart');
  };

  const setQty = (id, qty) => {
    setItems((prev) =>
      prev.map((i) => {
        if (i._id !== id) return i;
        const q = Math.max(1, Math.min(qty, i.stock || 99));
        return { ...i, qty: q };
      })
    );
  };

  const clearCart = () => setItems([]);

  const subtotal = items.reduce((a, i) => a + i.price * i.qty, 0);
  const tax = Math.round(subtotal * 0.08 * 100) / 100;
  const shipping = subtotal > 100 || subtotal === 0 ? 0 : 9.99;
  const total = Math.round((subtotal + tax + shipping) * 100) / 100;

  const value = useMemo(
    () => ({
      items,
      addItem,
      removeItem,
      setQty,
      clearCart,
      subtotal,
      tax,
      shipping,
      total,
      count: items.reduce((a, i) => a + i.qty, 0),
      drawerOpen,
      setDrawerOpen,
    }),
    [items, subtotal, tax, shipping, total, drawerOpen]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
