import axios from 'axios';

const envUrl = import.meta.env.VITE_API_URL;
const baseURL = envUrl && String(envUrl).trim() !== '' ? envUrl : undefined;

export const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const raw = localStorage.getItem('luxe_user');
  if (raw) {
    try {
      const { token } = JSON.parse(raw);
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch {
      /* ignore */
    }
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const msg = err.response?.data?.message || err.message || 'Request failed';
    return Promise.reject(new Error(Array.isArray(msg) ? msg.join(', ') : msg));
  }
);

export const authApi = {
  login: (body) => api.post('/api/auth/login', body),
  register: (body) => api.post('/api/auth/register', body),
  profile: () => api.get('/api/auth/profile'),
};

export const productsApi = {
  list: (params) => api.get('/api/products', { params }),
  one: (id) => api.get(`/api/products/${id}`),
  related: (id) => api.get(`/api/products/${id}/related`),
  suggestions: (q) => api.get('/api/products/suggestions', { params: { q } }),
  review: (id, body) => api.post(`/api/products/${id}/reviews`, body),
  create: (body) => api.post('/api/products', body),
  update: (id, body) => api.put(`/api/products/${id}`, body),
  remove: (id) => api.delete(`/api/products/${id}`),
  uploadImages: (formData) =>
    api.post('/api/products/upload/images', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
};

export const categoriesApi = {
  list: () => api.get('/api/categories'),
};

export const ordersApi = {
  create: (body) => api.post('/api/orders', body),
  mine: () => api.get('/api/orders/myorders'),
  one: (id) => api.get(`/api/orders/${id}`),
  createPaymentIntent: (orderId) => api.post('/api/orders/payment-intent', { orderId }),
  pay: (id, body) => api.put(`/api/orders/${id}/pay`, body),
  all: () => api.get('/api/orders'),
  dashboard: () => api.get('/api/orders/stats/dashboard'),
  deliver: (id) => api.put(`/api/orders/${id}/deliver`),
  status: (id, body) => api.put(`/api/orders/${id}/status`, body),
};

export const usersApi = {
  list: () => api.get('/api/users'),
  one: (id) => api.get(`/api/users/${id}`),
  update: (id, body) => api.put(`/api/users/${id}`, body),
  remove: (id) => api.delete(`/api/users/${id}`),
  wishlist: () => api.get('/api/users/wishlist'),
  toggleWishlist: (productId) => api.put(`/api/users/wishlist/${productId}`),
};
