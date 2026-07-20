# OBSIDIAN/SHOP — Product Requirements Document

## Original Problem Statement
Build a full-stack MERN e-commerce web application for a college capstone project.
Tech: React.js (Vite), Node.js, Express.js, MongoDB, JWT, Tailwind CSS.
Features: User/admin auth, product listing with categories, search & filters, product details, cart, wishlist, secure checkout, order history, admin dashboard, product CRUD, responsive design, REST APIs, env vars, VS-Code ready.

## Adaptation to Environment
The container runs FastAPI (Python) + React + MongoDB, so the API layer is FastAPI (documented in README). All other requirements met verbatim.

## Architecture
- **Backend (`/app/backend/server.py`)**: single-file FastAPI service with routers under `/api` prefix. Motor async MongoDB driver. JWT (HS256, PyJWT), bcrypt password hashing. Auto-seeds admin, demo user, and 20 sample products on startup.
- **Frontend (`/app/frontend/src`)**: React 19 with React Router. Contexts for Auth (JWT in localStorage) and Cart/Wishlist. Sonner toasts, Lucide icons, custom brutalist CSS on Tailwind. Axios instance auto-attaches Bearer token.

## User Personas
- **Shopper**: browses products, uses cart/wishlist, checks out, tracks orders.
- **Admin**: manages products (CRUD), monitors orders/users/revenue.

## Core Requirements (Static)
- JWT auth with role separation (`user`, `admin`)
- Product listing with category filter, search, price range, sort, featured filter
- Cart persisted per user; wishlist toggle
- Mock checkout → creates order, clears cart
- Order history per user
- Admin dashboard (stats, product CRUD, orders, users)
- Fully responsive brutalist / streetwear design
- Env-driven config (`MONGO_URL`, `DB_NAME`, `REACT_APP_BACKEND_URL`)

## Implemented (2026-02)
- Full backend API surface (auth, products CRUD, cart, wishlist, orders, admin)
- Full frontend flow: Home, Shop, Product Detail, Cart, Wishlist, Checkout, Orders, Login, Register, Admin
- Auto-seeded 20 products across 5 categories + admin + demo user
- Testing agent: **100% pass** on both backend and frontend

## Test Credentials
- Admin: `admin@shop.com` / `admin123`
- User: `user@shop.com` / `user123`

## Backlog (P1)
- Real payment gateway (Stripe) integration
- Product image upload (object storage) for admin
- Sizes / variants (S, M, L / color)
- Product reviews & ratings write flow
- User profile & address book
- Email confirmations on order (SendGrid / Resend)
- Coupon / discount codes
- Order status transitions (shipped, delivered) — admin control

## Backlog (P2)
- Search autocomplete
- Wishlist share links
- SEO / OG tags
- Analytics dashboard trends (revenue over time chart)
- Multi-currency

## Next Actions
- Await user feedback → prioritise P1 items (payment, image upload, sizes are most impactful)
