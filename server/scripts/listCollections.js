/**
 * Lists MongoDB collections in the connected database (after models/seed have run).
 * Usage: npm run db:collections
 */
import mongoose from 'mongoose';
import { loadEnv, requireMongoUri } from '../config/env.js';

loadEnv();

const run = async () => {
  const uri = requireMongoUri();
  await mongoose.connect(uri);
  const cols = await mongoose.connection.db.listCollections().toArray();
  console.log(`[db] Database: ${mongoose.connection.name}`);
  console.log('[db] Collections:');
  cols.sort((a, b) => a.name.localeCompare(b.name)).forEach((c) => console.log(`  - ${c.name}`));
  await mongoose.disconnect();
  process.exit(0);
};

run().catch((e) => {
  console.error('[db]', e.message);
  process.exit(1);
});
