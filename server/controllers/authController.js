import asyncHandler from 'express-async-handler';
import User from '../models/User.js';
import { generateToken } from '../utils/generateToken.js';

const normalizeEmail = (value = '') => value.trim().toLowerCase();

export const ensureDefaultAdmin = async () => {
  const adminEmail = 'admin@luxecommerce.com';
  const adminPassword = process.env.ADMIN_SEED_PASSWORD || 'Admin123!';

  let admin = await User.findOne({ email: adminEmail }).select('+password');

  if (!admin) {
    admin = await User.create({
      name: 'Admin',
      email: adminEmail,
      password: adminPassword,
      role: 'admin',
    });
  } else if (admin.role !== 'admin') {
    admin.role = 'admin';
    await admin.save();
  }

  return admin;
};

/**
 * Register a new user
 */
export const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const normalizedEmail = normalizeEmail(email);
  const exists = await User.findOne({ email: normalizedEmail });
  if (exists) {
    res.status(400);
    throw new Error('User already exists');
  }
  const user = await User.create({ name, email: normalizedEmail, password });
  res.status(201).json({
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    token: generateToken(user._id),
  });
});

/**
 * Authenticate user and return JWT
 */
export const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const normalizedEmail = normalizeEmail(email);

  let user = await User.findOne({ email: normalizedEmail }).select('+password');

  if (!user && normalizedEmail === 'admin@luxecommerce.com') {
    await ensureDefaultAdmin();
    user = await User.findOne({ email: normalizedEmail }).select('+password');
  }

  if (user && (await user.matchPassword(password))) {
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
    });
  } else {
    res.status(401);
    throw new Error('Invalid email or password');
  }
});

/**
 * Current authenticated user profile
 */
export const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('wishlist');
  res.json(user);
});

/**
 * Update profile (name, email, password optional)
 */
export const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (user) {
    user.name = req.body.name || user.name;
    user.email = req.body.email || user.email;
    if (req.body.password) {
      user.password = req.body.password;
    }
    const updated = await user.save();
    res.json({
      _id: updated._id,
      name: updated.name,
      email: updated.email,
      role: updated.role,
      token: generateToken(updated._id),
    });
  } else {
    res.status(404);
    throw new Error('User not found');
  }
});
