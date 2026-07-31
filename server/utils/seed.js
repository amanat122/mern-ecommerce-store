/**
 * Seeds categories, admin user, and 24 demo products.
 * Run from server directory: npm run seed
 *
 * Idempotency: set SEED_SKIP_IF_EXISTS=1 to exit early if products already exist.
 * Full wipe + reseed: default behavior (or set SEED_FORCE=1 to always wipe first).
 */
import mongoose from 'mongoose';
import Category from '../models/Category.js';
import User from '../models/User.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import { loadEnv, requireMongoUri } from '../config/env.js';

loadEnv();

const slug = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const categoriesData = [
  { name: 'Electronics', description: 'Cutting-edge devices and gadgets' },
  { name: 'Fashion', description: 'Apparel and streetwear' },
  { name: 'Shoes', description: 'Footwear for every occasion' },
  { name: 'Watches', description: 'Timepieces and smart wearables' },
  { name: 'Gaming', description: 'Consoles, gear, and peripherals' },
  { name: 'Accessories', description: 'Bags, audio, and everyday carry' },
];

const productsTemplate = (catIds) => {
  const c = (name) => (typeof catIds === 'function' ? catIds(name) : catIds[name]);
  return [
    {
      title: 'Aurora Pro Laptop 16"',
      description: 'Ultra-thin aluminum chassis, OLED display, and all-day battery for creators on the move.',
      category: c('Electronics'),
      price: 2499,
      discountPrice: 2199,
      brand: 'Aurora',
      stock: 32,
      rating: 4.8,
      numReviews: 124,
      featured: true,
      images: [
        'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=1200&q=80',
        'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=1200&q=80',
      ],
    },
    {
      title: 'Pulse Wireless Earbuds Pro',
      description: 'Adaptive ANC, spatial audio, and a pocketable charging case with 36h playtime.',
      category: c('Electronics'),
      price: 199,
      discountPrice: 159,
      brand: 'Pulse',
      stock: 200,
      rating: 4.6,
      numReviews: 892,
      featured: true,
      images: ['https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=1200&q=80'],
    },
    {
      title: 'Nimbus 5G Smartphone',
      description: 'Ceramic shield, pro camera array, and flagship performance in a slim profile.',
      category: c('Electronics'),
      price: 1099,
      discountPrice: null,
      brand: 'Nimbus',
      stock: 85,
      rating: 4.7,
      numReviews: 2103,
      featured: true,
      images: [
        'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=1200&q=80',
        'https://images.unsplash.com/photo-1580910051074-3eb694886b9d?w=1200&q=80',
      ],
    },
    {
      title: 'Lumen 4K Action Camera',
      description: 'Waterproof housing, hypersmooth stabilization, and live streaming built-in.',
      category: c('Electronics'),
      price: 349,
      discountPrice: 299,
      brand: 'Lumen',
      stock: 60,
      rating: 4.5,
      numReviews: 412,
      featured: false,
      images: ['https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=1200&q=80'],
    },
    {
      title: 'Vertex Smartwatch Ultra',
      description: 'Titanium case, sapphire lens, and advanced health metrics with week-long battery.',
      category: c('Watches'),
      price: 799,
      discountPrice: 749,
      brand: 'Vertex',
      stock: 45,
      rating: 4.8,
      numReviews: 556,
      featured: true,
      images: [
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=1200&q=80',
        'https://images.unsplash.com/photo-1434056886845-dac89ffe9b56?w=1200&q=80',
      ],
    },
    {
      title: 'Heritage Chronograph Steel',
      description: 'Swiss movement, sapphire crystal, and exhibition caseback in brushed steel.',
      category: c('Watches'),
      price: 1890,
      discountPrice: null,
      brand: 'Heritage',
      stock: 18,
      rating: 4.9,
      numReviews: 203,
      featured: true,
      images: ['https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=1200&q=80'],
    },
    {
      title: 'Midnight Minimal Watch',
      description: 'Matte black dial, leather strap, and 5ATM water resistance.',
      category: c('Watches'),
      price: 249,
      discountPrice: 199,
      brand: 'Noir',
      stock: 120,
      rating: 4.4,
      numReviews: 678,
      featured: false,
      images: ['https://images.unsplash.com/photo-1522312346379-d1a52e2b99b3?w=1200&q=80'],
    },
    {
      title: 'Velocity Runner X',
      description: 'Carbon plate, breathable knit upper, and responsive foam for race day.',
      category: c('Shoes'),
      price: 189,
      discountPrice: 159,
      brand: 'Velocity',
      stock: 140,
      rating: 4.7,
      numReviews: 921,
      featured: true,
      images: [
        'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1200&q=80',
        'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=1200&q=80',
      ],
    },
    {
      title: 'Street Court High Tops',
      description: 'Premium leather, padded collar, and classic silhouette reimagined.',
      category: c('Shoes'),
      price: 129,
      discountPrice: null,
      brand: 'Street Court',
      stock: 95,
      rating: 4.5,
      numReviews: 334,
      featured: false,
      images: ['https://images.unsplash.com/photo-1608231383742-f4426d803d8c?w=1200&q=80'],
    },
    {
      title: 'TrailGrip Hiking Boots',
      description: 'Vibram outsole, waterproof membrane, and ankle support for rugged terrain.',
      category: c('Shoes'),
      price: 219,
      discountPrice: 189,
      brand: 'TrailGrip',
      stock: 55,
      rating: 4.6,
      numReviews: 267,
      featured: false,
      images: ['https://images.unsplash.com/photo-1605348532760-6753d2c43329?w=1200&q=80'],
    },
    {
      title: 'Meridian Wool Overcoat',
      description: 'Italian wool blend, relaxed fit, and magnetic closure for effortless layering.',
      category: c('Fashion'),
      price: 420,
      discountPrice: 360,
      brand: 'Meridian',
      stock: 40,
      rating: 4.8,
      numReviews: 189,
      featured: true,
      images: ['https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=1200&q=80'],
    },
    {
      title: 'Studio Tailored Blazer',
      description: 'Structured shoulders, breathable lining, and wrinkle-resistant fabric.',
      category: c('Fashion'),
      price: 289,
      discountPrice: null,
      brand: 'Studio',
      stock: 70,
      rating: 4.5,
      numReviews: 144,
      featured: false,
      images: ['https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=1200&q=80'],
    },
    {
      title: 'Essential Organic Tee Pack',
      description: 'Three-pack of heavyweight cotton tees with a modern relaxed drape.',
      category: c('Fashion'),
      price: 79,
      discountPrice: 59,
      brand: 'Essential',
      stock: 300,
      rating: 4.3,
      numReviews: 1205,
      featured: false,
      images: ['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=1200&q=80'],
    },
    {
      title: 'Apex RGB Mechanical Keyboard',
      description: 'Hot-swappable switches, aluminum top plate, and per-key RGB lighting.',
      category: c('Gaming'),
      price: 169,
      discountPrice: 139,
      brand: 'Apex',
      stock: 150,
      rating: 4.7,
      numReviews: 876,
      featured: true,
      images: ['https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=1200&q=80'],
    },
    {
      title: 'Phantom Wireless Gaming Mouse',
      description: 'Sub-65g design, optical switches, and 70h battery with USB-C fast charge.',
      category: c('Gaming'),
      price: 99,
      discountPrice: null,
      brand: 'Phantom',
      stock: 210,
      rating: 4.6,
      numReviews: 1543,
      featured: true,
      images: ['https://images.unsplash.com/photo-1527814050087-3793815479db?w=1200&q=80'],
    },
    {
      title: 'Nexus Gaming Chair Elite',
      description: '4D armrests, memory foam lumbar, and breathable mesh for marathon sessions.',
      category: c('Gaming'),
      price: 449,
      discountPrice: 399,
      brand: 'Nexus',
      stock: 35,
      rating: 4.5,
      numReviews: 412,
      featured: false,
      images: ['https://images.unsplash.com/photo-1598550476439-68477867f217?w=1200&q=80'],
    },
    {
      title: 'Horizon VR Headset',
      description: 'High-res panels, inside-out tracking, and expansive content library.',
      category: c('Gaming'),
      price: 499,
      discountPrice: 449,
      brand: 'Horizon',
      stock: 28,
      rating: 4.4,
      numReviews: 633,
      featured: true,
      images: ['https://images.unsplash.com/photo-1622979135225-d2ba269cf1ac?w=1200&q=80'],
    },
    {
      title: 'Voyage Leather Weekender',
      description: 'Full-grain leather, shoe compartment, and aircraft-friendly sizing.',
      category: c('Accessories'),
      price: 329,
      discountPrice: 279,
      brand: 'Voyage',
      stock: 42,
      rating: 4.8,
      numReviews: 201,
      featured: true,
      images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=1200&q=80'],
    },
    {
      title: 'Orbit Studio Backpack',
      description: 'Laptop sleeve, weatherproof shell, and magnetic quick-access pocket.',
      category: c('Accessories'),
      price: 149,
      discountPrice: null,
      brand: 'Orbit',
      stock: 88,
      rating: 4.6,
      numReviews: 512,
      featured: false,
      images: ['https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?w=1200&q=80'],
    },
    {
      title: 'Sonic Over-Ear Headphones',
      description: 'Hybrid ANC, plush ear cushions, and studio-tuned 40mm drivers.',
      category: c('Accessories'),
      price: 279,
      discountPrice: 229,
      brand: 'Sonic',
      stock: 76,
      rating: 4.7,
      numReviews: 445,
      featured: true,
      images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1200&q=80'],
    },
    {
      title: 'Prism UV Sunglasses',
      description: 'Polarized lenses, titanium frame, and featherlight comfort.',
      category: c('Accessories'),
      price: 159,
      discountPrice: 129,
      brand: 'Prism',
      stock: 160,
      rating: 4.5,
      numReviews: 389,
      featured: false,
      images: ['https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=1200&q=80'],
    },
    {
      title: 'Canyon Denim Jacket',
      description: 'Vintage wash, reinforced seams, and modern cropped silhouette.',
      category: c('Fashion'),
      price: 139,
      discountPrice: 99,
      brand: 'Canyon',
      stock: 65,
      rating: 4.4,
      numReviews: 278,
      featured: false,
      images: ['https://images.unsplash.com/photo-1576871337622-98d48d1cf531?w=1200&q=80'],
    },
    {
      title: 'Titan Portable SSD 2TB',
      description: 'USB4 speeds, shock-resistant enclosure, and hardware encryption.',
      category: c('Electronics'),
      price: 229,
      discountPrice: 199,
      brand: 'Titan',
      stock: 110,
      rating: 4.6,
      numReviews: 712,
      featured: false,
      images: ['https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=1200&q=80'],
    },
    {
      title: 'Echo Smart Speaker Hub',
      description: 'Room-filling sound, smart home hub, and privacy-focused microphone mute.',
      category: c('Electronics'),
      price: 179,
      discountPrice: null,
      brand: 'Echo Labs',
      stock: 95,
      rating: 4.3,
      numReviews: 1567,
      featured: false,
      images: ['https://images.unsplash.com/photo-1545454675-3531b543be5d?w=1200&q=80'],
    },
  ];
};

const run = async () => {
  let uri;
  try {
    uri = requireMongoUri();
  } catch (e) {
    console.error('[seed]', e.message);
    process.exit(1);
  }

  console.log('[seed] Connecting to MongoDB…');
  await mongoose.connect(uri);
  console.log('[seed] Connected.');

  if (process.env.SEED_SKIP_IF_EXISTS === '1') {
    const count = await Product.countDocuments();
    if (count >= 20) {
      console.log(`[seed] Skipped: found ${count} products (SEED_SKIP_IF_EXISTS=1).`);
      await mongoose.disconnect();
      process.exit(0);
    }
  }

  console.log('[seed] Clearing demo collections (orders, products, categories, seed users)…');
  await Order.deleteMany({});
  await Product.deleteMany({});
  await Category.deleteMany({});
  await User.deleteMany({ email: { $in: ['admin@luxecommerce.com', 'demo@luxecommerce.com'] } });

  console.log('[seed] Inserting categories…');
  const categories = await Category.insertMany(categoriesData.map((c) => ({ ...c, slug: slug(c.name) })));
  const catMap = Object.fromEntries(categories.map((x) => [x.name, x._id]));

  console.log('[seed] Creating users…');
  await User.create([
    {
      name: 'Admin User',
      email: 'admin@luxecommerce.com',
      password: process.env.ADMIN_SEED_PASSWORD || 'Admin123!',
      role: 'admin',
    },
    {
      name: 'Demo Shopper',
      email: 'demo@luxecommerce.com',
      password: 'Demo123!',
      role: 'user',
    },
  ]);

  const getId = (name) => catMap[name];
  const items = productsTemplate(getId).map((p) => ({
    ...p,
    reviews: [],
  }));

  console.log('[seed] Inserting products…');
  await Product.insertMany(items);

  console.log(`[seed] Done: ${categories.length} categories, ${items.length} products, 2 users.`);
  console.log('[seed] Admin: admin@luxecommerce.com (password: ADMIN_SEED_PASSWORD or Admin123!)');
  console.log('[seed] Demo:  demo@luxecommerce.com / Demo123!');

  await mongoose.disconnect();
  console.log('[seed] Disconnected. Exiting 0.');
  process.exit(0);
};

run().catch((e) => {
  console.error('[seed] Failed:', e.message);
  console.error(e);
  mongoose.disconnect().finally(() => process.exit(1));
});
