import asyncHandler from 'express-async-handler';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import { stripe } from '../config/stripe.js';

const calcPrices = (items) => {
  const itemsPrice = items.reduce((acc, i) => acc + i.price * i.qty, 0);
  const taxPrice = Math.round(itemsPrice * 0.08 * 100) / 100;
  const shippingPrice = itemsPrice > 100 ? 0 : 9.99;
  const totalPrice = Math.round((itemsPrice + taxPrice + shippingPrice) * 100) / 100;
  return { itemsPrice, taxPrice, shippingPrice, totalPrice };
};

export const addOrderItems = asyncHandler(async (req, res) => {
  const { orderItems, shippingAddress, paymentMethod } = req.body;
  if (!orderItems?.length) {
    res.status(400);
    throw new Error('No order items');
  }
  const normalized = [];
  for (const item of orderItems) {
    const product = await Product.findById(item.product);
    if (!product) {
      res.status(404);
      throw new Error(`Product not found: ${item.product}`);
    }
    const effective = product.discountPrice != null ? product.discountPrice : product.price;
    normalized.push({
      product: product._id,
      title: product.title,
      qty: item.qty,
      image: product.images[0],
      price: effective,
    });
  }
  const { itemsPrice, taxPrice, shippingPrice, totalPrice } = calcPrices(normalized);

  const order = await Order.create({
    user: req.user._id,
    orderItems: normalized,
    shippingAddress,
    paymentMethod: paymentMethod || 'card',
    itemsPrice,
    taxPrice,
    shippingPrice,
    totalPrice,
  });

  const created = await Order.findById(order._id).populate('user', 'name email');
  res.status(201).json(created);
});

export const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email');
  if (order && (order.user._id.toString() === req.user._id.toString() || req.user.role === 'admin')) {
    res.json(order);
  } else {
    res.status(404);
    throw new Error('Order not found');
  }
});

export const updateOrderToPaid = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }
  order.isPaid = true;
  order.paidAt = Date.now();
  order.paymentResult = {
    id: req.body.id || 'demo',
    status: req.body.status || 'completed',
    update_time: new Date().toISOString(),
    email_address: req.user.email,
  };
  order.status = 'processing';
  const updated = await order.save();
  res.json(updated);
});

export const updateOrderToDelivered = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }
  order.isDelivered = true;
  order.deliveredAt = Date.now();
  order.status = 'delivered';
  const updated = await order.save();
  res.json(updated);
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(orders);
});

export const getOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({}).populate('user', 'id name email').sort({ createdAt: -1 });
  res.json(orders);
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }
  if (req.body.status) order.status = req.body.status;
  const updated = await order.save();
  res.json(updated);
});

export const getDashboardStats = asyncHandler(async (req, res) => {
  const totalOrders = await Order.countDocuments();
  const totalUsers = await User.countDocuments();
  const totalProducts = await Product.countDocuments();
  const revenueAgg = await Order.aggregate([
    { $match: { isPaid: true } },
    { $group: { _id: null, total: { $sum: '$totalPrice' } } },
  ]);
  const revenue = revenueAgg[0]?.total || 0;
  const recentOrders = await Order.find()
    .sort({ createdAt: -1 })
    .limit(5)
    .populate('user', 'name email')
    .lean();
  res.json({ totalOrders, totalUsers, totalProducts, revenue, recentOrders });
});

export const createPaymentIntent = asyncHandler(async (req, res) => {
  const { orderId } = req.body;
  
  if (!stripe) {
    res.status(503);
    throw new Error('Payment gateway not configured. Please add STRIPE_SECRET_KEY to .env');
  }
  
  const order = await Order.findById(orderId);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }
  
  if (order.user._id.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to pay for this order');
  }
  
  if (order.isPaid) {
    res.status(400);
    throw new Error('Order already paid');
  }
  
  // Amount in cents
  const amount = Math.round(order.totalPrice * 100);
  
  const paymentIntent = await stripe.paymentIntents.create({
    amount,
    currency: 'usd',
    metadata: {
      orderId: order._id.toString(),
      userId: req.user._id.toString(),
    },
  });
  
  res.json({
    clientSecret: paymentIntent.client_secret,
    orderId: order._id,
  });
});
