import mongoose from 'mongoose';
import { requireMongoUri } from './env.js';

/**
 * Connects to MongoDB using MONGO_URI, MONGODB_URI, or DATABASE_URL (see config/env.js).
 */
export const connectDB = async () => {
  const uri = requireMongoUri();

  if (typeof uri !== 'string') {
    console.error('[db] Internal error: requireMongoUri() did not return a string');
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(uri);
    console.log(`[db] MongoDB connected: ${conn.connection.host} (${conn.connection.name})`);
    return conn;
  } catch (err) {
    console.error('[db] MongoDB connection failed:', err.message);
    if (process.env.NODE_ENV !== 'production') {
      console.error(err);
    }
    process.exit(1);
  }
};
