const KEY = 'luxe_recent';

export function pushRecentProduct(product) {
  if (!product?._id) return;
  try {
    const raw = localStorage.getItem(KEY);
    const list = raw ? JSON.parse(raw) : [];
    const filtered = list.filter((p) => p._id !== product._id);
    filtered.unshift({
      _id: product._id,
      title: product.title,
      image: product.images?.[0],
      price: product.price,
      discountPrice: product.discountPrice,
    });
    localStorage.setItem(KEY, JSON.stringify(filtered.slice(0, 8)));
  } catch {
    /* ignore */
  }
}

export function getRecentProducts() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
}
