# Fieldnote Market — Full-Stack E-Commerce Platform

A complete MERN e-commerce store: customer-facing shop with authentication,
cart, and checkout, plus an admin dashboard for managing products,
categories, and order fulfillment.

## Stack

- **Frontend:** React (Vite), React Router, Tailwind CSS v4, Axios, react-hot-toast, lucide-react
- **Backend:** Express, MongoDB (Mongoose), JWT auth, bcrypt, Multer (image uploads)

## Features

**Customer-facing**
- Register / login (JWT-based)
- Homepage with products grouped by category + a featured row
- Full product catalogue with category filter, search, and sorting
- Product detail page with image gallery and stock display
- Cart requires login to add items; cart persists per-user in localStorage
- Checkout with shipping address form → creates a real order
- Order history and a per-order detail/progress page

**Admin dashboard** (`/admin`, requires an admin account)
- Overview: order counts by status + total revenue
- Product management: create/edit/delete, multi-image upload, category, stock, discount price, featured toggle
- Category management: create/edit/delete
- Order management: view all orders, filter by status, expand for full details, and change status between **Initializing → In Progress → Delivered / Cancelled** (cancelling automatically restocks items)

## Project structure

```
ecommerce-app/
├── backend/     # Express API
└── frontend/    # React (Vite) app
```

## 1. Backend setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env`:
- `MONGO_URI` — your MongoDB connection string (local `mongodb://localhost:27017/ecommerce` or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster)
- `JWT_SECRET` — any long random string
- `ADMIN_SETUP_KEY` — a secret you invent, used once to create your first admin

Then seed demo data (optional but recommended — creates 4 categories, 10 products, and a ready-made admin + customer login):

```bash
npm run seed
```

This prints:
```
Admin login: admin@example.com / admin123
Customer login: customer@example.com / customer123
```

Start the API:

```bash
npm run dev      # nodemon, auto-restart
# or
npm start
```

The API runs on `http://localhost:5000`. Health check: `GET /api/health`.

### Creating an admin without seeding

If you don't want to use the seed script, register a normal account through
the app, then promote it:

```bash
curl -X POST http://localhost:5000/api/auth/create-admin \
  -H "Content-Type: application/json" \
  -d '{"name":"Admin","email":"you@example.com","password":"yourpassword","setupKey":"YOUR_ADMIN_SETUP_KEY"}'
```

This either creates a new admin or promotes an existing account with that
email. Remove/rotate `ADMIN_SETUP_KEY` afterwards.

## 2. Frontend setup

```bash
cd frontend
npm install
cp .env.example .env
```

`VITE_API_URL` defaults to `http://localhost:5000/api` — change it if your
backend runs elsewhere.

```bash
npm run dev
```

Visit `http://localhost:5173`.

## 3. Trying it out

1. Log in as the seeded customer (or register a new account).
2. Browse products, add a few to the cart, and check out.
3. Log in as the seeded admin and open the **Admin** link in the nav (or go
   to `/admin`).
4. In **Orders**, expand the order you just placed and change its status —
   it updates live on the customer's order page too.

## Deployment notes

This app was built with the same deployment pattern used for other MERN
projects: **backend → Render**, **frontend → Vercel**, **database → MongoDB
Atlas**.

- Backend: set the same env vars from `.env` in Render's dashboard. Set
  `CLIENT_URL` to your deployed Vercel URL (for CORS).
- Frontend: set `VITE_API_URL` to your deployed Render API URL
  (`https://your-api.onrender.com/api`) in Vercel's environment variables.
- Uploaded product images are stored on the backend's local disk
  (`backend/uploads`). Render's free tier has an ephemeral filesystem, so
  images will be wiped on redeploy/restart — for production use, swap the
  Multer disk storage in `backend/middleware/upload.js` for a cloud
  storage provider (e.g. Cloudinary or S3) when you're ready to go beyond
  a demo.

## Notes on design

The visual identity ("Fieldnote /mkt") uses a warm paper background, an ink/rust/pine
color system, Fraunces for display type, and prices set in monospace like
little price tags — meant to feel like a considered general store rather
than a generic template.
