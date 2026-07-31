import jwt from 'jsonwebtoken';
import { getJwtSecret } from '../config/env.js';

export const generateToken = (userId) => {
  const secret = getJwtSecret();
  if (!secret) {
    throw new Error('JWT_SECRET is not configured — cannot issue tokens');
  }
  return jwt.sign({ id: userId }, secret, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};
