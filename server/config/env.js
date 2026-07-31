import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** Absolute path to the server package root (parent of /config). */
export const SERVER_ROOT = path.join(__dirname, '..');

let envLoaded = false;

/**
 * Loads variables from server/.env regardless of the process working directory.
 * Call once at process startup (e.g. index.js and seed.js).
 */
export function loadEnv() {
  if (envLoaded) return;
  const envPath = path.join(SERVER_ROOT, '.env');
  const result = dotenv.config({ path: envPath });
  envLoaded = true;
  if (result.error) {
    console.warn(`[env] Could not read ${envPath}: ${result.error.message}`);
    console.warn('[env] Falling back to existing process.env (e.g. CI / hosting dashboard).');
  } else {
    console.log(`[env] Loaded ${envPath}`);
  }
}

/**
 * If Atlas URI has no database path (…mongodb.net/?…), insert default DB name.
 * @param {string} uri
 * @returns {string}
 */
export function ensureDefaultDatabaseName(uri) {
  const db = process.env.MONGO_DB_NAME?.trim() || 'luxecommerce';
  const u = uri.trim();
  // Typical Atlas: host.mongodb.net/?appName=…
  if (/\.mongodb\.net\/\?/i.test(u)) {
    return u.replace(/\.mongodb\.net\/\?/i, `.mongodb.net/${db}?`);
  }
  // host.mongodb.net/ with no path segment before end
  if (/\.mongodb\.net\/$/i.test(u)) {
    return u.replace(/\.mongodb\.net\/$/i, `.mongodb.net/${db}`);
  }
  return u;
}

/**
 * Mongo connection string — supports common variable names.
 * @returns {string|null}
 */
export function getMongoUri() {
  const raw = process.env.MONGO_URI ?? process.env.MONGODB_URI ?? process.env.DATABASE_URL;
  if (raw == null || typeof raw !== 'string') return null;
  const uri = raw.trim();
  if (uri.length === 0) return null;
  return ensureDefaultDatabaseName(uri);
}

/**
 * @returns {string}
 * @throws {Error} if no valid URI is configured
 */
export function requireMongoUri() {
  const uri = getMongoUri();
  if (!uri) {
    throw new Error(
      'MongoDB URI is missing or invalid. Set a non-empty string in server/.env using one of:\n' +
        '  MONGO_URI=mongodb://127.0.0.1:27017/yourdb\n' +
        '  (aliases: MONGODB_URI, DATABASE_URL)'
    );
  }
  return uri;
}

/**
 * @returns {string|null}
 */
export function getJwtSecret() {
  const raw = process.env.JWT_SECRET;
  if (raw == null || typeof raw !== 'string') return null;
  const s = raw.trim();
  return s.length > 0 ? s : null;
}

/**
 * @returns {string}
 * @throws {Error} if JWT_SECRET is not set
 */
export function requireJwtSecret() {
  const secret = getJwtSecret();
  if (!secret) {
    throw new Error(
      'JWT_SECRET is missing or empty. Add to server/.env:\n' +
        '  JWT_SECRET=your_long_random_string_at_least_32_chars'
    );
  }
  return secret;
}

/**
 * Validates env required for the HTTP server (not necessarily for one-off scripts).
 */
export function assertServerEnv() {
  requireMongoUri();
  requireJwtSecret();
  const port = process.env.PORT;
  if (port != null && port !== '' && Number.isNaN(Number(port))) {
    throw new Error(`PORT must be a number, got: ${port}`);
  }
}
