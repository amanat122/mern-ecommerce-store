# LuxeCommerce

A full-stack eCommerce demo with a premium React storefront and a Node.js REST API backed by MongoDB. It includes authentication, catalog browsing with search and filters, cart and checkout, reviews, wishlist, recently viewed products, and an admin control panel.

## Tech stack

**Client (`client/`)**

- React 18 with Vite
- Tailwind CSS
- React Router
- Axios
- Framer Motion
- react-hot-toast

**Server (`server/`)**

- Node.js 18+
- Express
- MongoDB with Mongoose
- JWT authentication
- bcrypt password hashing
- Multer for product image uploads

## Prerequisites

- Node.js 18 or newer
- MongoDB running locally or a MongoDB Atlas connection string

## Setup

### 1. MongoDB (Atlas or local)

Put your connection string in `server/.env` as `MONGO_URI` (or `MONGODB_URI` / `DATABASE_URL`).

If your Atlas URI looks like `…mongodb.net/?appName=…` (no database path), the server automatically uses **`luxecommerce`** as the database name (override with `MONGO_DB_NAME`).

**Collections** (created automatically when you seed or use the app):

| Collection   | Model    | Purpose                          |
| ------------ | -------- | -------------------------------- |
| `users`      | User     | Accounts, roles, wishlist refs   |
| `categories` | Category | Product categories               |
| `products`   | Product  | Catalog, reviews, image URLs     |
| `orders`     | Order    | Checkout / order history         |

After seeding, verify collections: `cd server && npm run db:collections`.

### 2. Server

```bash
cd server
cp .env.example .env
```

Edit `server/.env` and set at least:

- **MongoDB URI** — `MONGO_URI` (preferred), or `MONGODB_URI`, or `DATABASE_URL`
- **`JWT_SECRET`** — long random string for signing tokens
- **`PORT`** — optional (defaults to `5000`)
- **`CLIENT_URL`** — frontend origin (default `http://localhost:5173`)
- **Cloudinary** (for admin product image uploads — no local disk storage for uploads):
  - `CLOUDINARY_CLOUD_NAME`
  - `CLOUDINARY_API_KEY`
  - `CLOUDINARY_API_SECRET`
  - Optional: `CLOUDINARY_FOLDER` (default `luxecommerce/products`)

Create a free [Cloudinary](https://cloudinary.com) account → Console → copy **Cloud name**, **API Key**, and **API Secret** into `server/.env`.

The server loads `server/.env` by absolute path, so `npm run dev` works even when your shell’s current directory is not `server/`.

Install dependencies and seed demo data (categories, admin user, 24 products):

```bash
npm install
npm run seed
npm run dev
```

The API listens on `http://localhost:5000` by default.

**Seed accounts**

- Admin: `admin@luxecommerce.com` / `Admin123!` (or `ADMIN_SEED_PASSWORD` from `.env`)
- Demo user: `demo@luxecommerce.com` / `Demo123!`

### 3. Client

```bash
cd client
cp .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`. The Vite dev server proxies `/api` and `/uploads` to the backend.

For production builds, set `VITE_API_URL` to your public API base URL (no trailing slash).

## API overview

| Prefix            | Description                          |
| ----------------- | ------------------------------------ |
| `GET /api/health` | Health check                         |
| `/api/auth`      | Register, login, profile             |
| `/api/products`  | CRUD, search, filters, reviews, upload |
| `/api/categories`| Categories                           |
| `/api/orders`    | Checkout, my orders, admin orders    |
| `/api/users`     | Admin users, wishlist                |

Authenticated requests send `Authorization: Bearer <token>`.

## Project structure

```
client/src
  api/           Axios client and API helpers
  components/    UI building blocks (Navbar, Hero, CartDrawer, …)
  context/       Auth and cart state
  hooks/         Debounce, wishlist
  pages/         Route screens + admin/
  utils/         Recently viewed helpers

server/
  config/        Database
  controllers/   Route handlers
  middleware/    Auth, uploads, errors
  models/        Mongoose schemas
  routes/        Express routers
  uploads/       Local image storage (created at runtime)
  utils/         JWT helper, seed script
```

## Production notes

- Use strong `JWT_SECRET` and HTTPS in production.
- Restrict CORS `CLIENT_URL` to your real frontend origin.
- Set `SERVER_PUBLIC_URL` so uploaded product image URLs resolve correctly.
- Run `npm run build` in `client/` and serve static files behind your reverse proxy or CDN.

## License

MIT — demo and learning use.
