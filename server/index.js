import path from 'path';
import fs from 'fs';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { fileURLToPath } from 'url';
import { loadEnv, assertServerEnv } from './config/env.js';
import { configureCloudinary, isCloudinaryConfigured } from './config/cloudinary.js';
import { connectDB } from './config/db.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';
import { ensureDefaultAdmin } from './controllers/authController.js';

import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import userRoutes from './routes/userRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import webhookRoutes from './routes/webhookRoutes.js';

loadEnv();

try {
  assertServerEnv();
} catch (e) {
  console.error('[startup]', e.message);
  process.exit(1);
}

if (isCloudinaryConfigured()) {
  configureCloudinary();
  console.log('[cloudinary] Ready for image uploads');
} else {
  console.warn('[cloudinary] Not configured — admin image upload will return 503 until you set CLOUDINARY_* in .env');
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 5000;

await connectDB();
await ensureDefaultAdmin();

// Webhook routes must come before JSON middleware
app.use('/api/webhooks', webhookRoutes);

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'LuxeCommerce API' });
});

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/users', userRoutes);
app.use('/api/categories', categoryRoutes);

app.use(notFound);
app.use(errorHandler);

const startServer = (port = PORT, attempt = 1) => {
  const server = app.listen(port, () => {
    console.log(`[server] Listening on http://localhost:${port}`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      const nextPort = port + 1;
      const maxAttempts = 10;

      if (attempt < maxAttempts) {
        console.warn(`[server] Port ${port} is already in use. Trying ${nextPort}...`);
        server.close(() => {
          startServer(nextPort, attempt + 1);
        });
      } else {
        console.error(`[server] Could not find an available port after ${maxAttempts} attempts.`);
        process.exit(1);
      }
    } else {
      console.error('[server] Failed to start server:', err);
      process.exit(1);
    }
  });
};

startServer();
