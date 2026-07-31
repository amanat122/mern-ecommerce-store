import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import { authApi, usersApi } from '../api/client.js';

const AuthContext = createContext(null);

const STORAGE_KEY = 'luxe_user';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      setLoading(false);
      return;
    }
    try {
      const parsed = JSON.parse(raw);
      setUser(parsed);
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
    setLoading(false);
  }, []);

  const persist = (payload) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    setUser(payload);
  };

  const login = async (email, password) => {
    const { data } = await authApi.login({ email, password });
    persist(data);
    toast.success(`Welcome back, ${data.name}`);
    return data;
  };

  const register = async (name, email, password) => {
    const { data } = await authApi.register({ name, email, password });
    persist(data);
    toast.success('Account created');
    return data;
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
    toast.success('Signed out');
  };

  const refreshProfile = async () => {
    if (!user?.token) return;
    const { data } = await authApi.profile();
    persist({ ...user, ...data, token: user.token });
  };

  const fetchServerWishlist = useCallback(async () => {
    if (!user?.token) return [];
    const { data } = await usersApi.wishlist();
    return data;
  }, [user?.token]);

  const toggleWishlistServer = useCallback(
    async (productId) => {
      if (!user?.token) return null;
      const { data } = await usersApi.toggleWishlist(productId);
      return data;
    },
    [user?.token]
  );

  const value = useMemo(
    () => ({
      user,
      loading,
      isAdmin: user?.role === 'admin',
      login,
      register,
      logout,
      persist,
      refreshProfile,
      token: user?.token,
      fetchServerWishlist,
      toggleWishlistServer,
    }),
    [user, loading, fetchServerWishlist, toggleWishlistServer]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
