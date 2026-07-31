import asyncHandler from 'express-async-handler';
import Product from '../models/Product.js';

const buildFilter = (query) => {
  const filter = {};
  if (query.category) filter.category = query.category;
  if (query.featured === 'true') filter.featured = true;

  const minP = query.minPrice != null && query.minPrice !== '' ? Number(query.minPrice) : null;
  const maxP = query.maxPrice != null && query.maxPrice !== '' ? Number(query.maxPrice) : null;
  if (minP != null || maxP != null) {
    const parts = [];
    if (minP != null) {
      parts.push({ $gte: [{ $ifNull: ['$discountPrice', '$price'] }, minP] });
    }
    if (maxP != null) {
      parts.push({ $lte: [{ $ifNull: ['$discountPrice', '$price'] }, maxP] });
    }
    filter.$expr = parts.length === 1 ? parts[0] : { $and: parts };
  }
  return filter;
};

/**
 * List products with search, filters, pagination
 */
export const getProducts = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 12));
  const skip = (page - 1) * limit;
  const baseFilter = buildFilter(req.query);

  let mongoFilter = { ...baseFilter };
  if (req.query.search) {
    mongoFilter = { ...baseFilter, $text: { $search: req.query.search } };
  }

  const sort =
    req.query.search && !req.query.sort
      ? { score: { $meta: 'textScore' } }
      : { [req.query.sort || 'createdAt']: req.query.order === 'asc' ? 1 : -1 };

  const q = Product.find(mongoFilter).populate('category', 'name slug');
  if (req.query.search && !req.query.sort) {
    q.select({ score: { $meta: 'textScore' } });
  }
  const total = await Product.countDocuments(mongoFilter);
  const products = await q.sort(sort).skip(skip).limit(limit).lean();

  res.json({
    products,
    page,
    pages: Math.ceil(total / limit) || 1,
    total,
  });
});

export const getSuggestions = asyncHandler(async (req, res) => {
  const q = (req.query.q || '').trim();
  if (q.length < 2) {
    return res.json([]);
  }
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const products = await Product.find({
    title: new RegExp(escaped, 'i'),
  })
    .select('title images price discountPrice')
    .limit(8)
    .lean();
  res.json(products);
});

export const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id)
    .populate('category', 'name slug')
    .populate('reviews.user', 'name');
  if (product) {
    res.json(product);
  } else {
    res.status(404);
    throw new Error('Product not found');
  }
});

export const createProduct = asyncHandler(async (req, res) => {
  const { reviews: _r, ...payload } = req.body;
  const product = new Product(payload);
  const created = await product.save();
  const populated = await Product.findById(created._id).populate('category', 'name slug');
  res.status(201).json(populated);
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  const { reviews, ...safe } = req.body;
  Object.assign(product, safe);
  const updated = await product.save();
  const populated = await Product.findById(updated._id).populate('category', 'name slug');
  res.json(populated);
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  await product.deleteOne();
  res.json({ message: 'Product removed' });
});

export const createProductReview = asyncHandler(async (req, res) => {
  const { rating, comment } = req.body;
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  const already = product.reviews.find((r) => r.user.toString() === req.user._id.toString());
  if (already) {
    res.status(400);
    throw new Error('Product already reviewed');
  }
  const review = {
    name: req.user.name,
    rating: Number(rating),
    comment,
    user: req.user._id,
  };
  product.reviews.push(review);
  product.numReviews = product.reviews.length;
  product.rating =
    product.reviews.reduce((acc, r) => acc + r.rating, 0) / product.reviews.length;
  await product.save();
  res.status(201).json({ message: 'Review added' });
});

export const getRelatedProducts = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  const related = await Product.find({
    _id: { $ne: product._id },
    category: product.category,
  })
    .limit(4)
    .populate('category', 'name slug')
    .lean();
  res.json(related);
});
