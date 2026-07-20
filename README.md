# One8Store — Full-Stack E-Commerce (Capstone)

A brutalist-streetwear e-commerce web app built with **React + FastAPI + MongoDB**.

> **Note**: The original problem statement mentioned MERN (Node/Express). This environment is FastAPI + Python for the backend, so the API layer is implemented in FastAPI. All other requirements (React frontend, MongoDB, JWT auth, Tailwind, REST APIs, env vars, admin dashboard, CRUD, etc.) are fulfilled.

## Tech Stack
- **Frontend**: React 19, Tailwind CSS, React Router, Sonner, Lucide-React, Axios
- **Backend**: FastAPI, Motor (async MongoDB), PyJWT, bcrypt
- **DB**: MongoDB
- **Auth**: JWT (HS256 Bearer tokens)

## Features
- User registration & login (JWT)
- Admin login with role-based access
- Product listing with categories, search, price filter, sort
- Product details with related products
- Shopping cart (persistent per user)
- Wishlist toggle
- Mock checkout (demo — no real charges)
- Order history
- Admin dashboard with stats, product CRUD, order/user views
- Responsive, brutalist / streetwear design

## Demo credentials
- **Admin**: `admin@shop.com` / `admin123`
- **User**:  `user@shop.com` / `user123`

## Folder structure
```
/app
├── backend/
│   ├── server.py           # auth, products, cart, wishlist, orders, admin
│   ├── requirements.txt
│   └── .env
└── frontend/
    ├── src/
    │   ├── App.js
    │   ├── context/        # AuthContext, CartContext
    │   ├── components/     # Navbar, Footer, ProductCard, Marquee, RequireAuth
    │   ├── pages/          # Home, Shop, ProductDetail, Cart, Wishlist, Checkout, Orders, Login, Register, Admin
    │   └── lib/api.js
    └── .env
```

## REST API (all prefixed with `/api`)
- **Auth**: `POST /auth/register`, `POST /auth/login`, `GET /auth/me`
- **Products**: `GET /products`, `GET /products/categories`, `GET /products/{id}`, `POST/PUT/DELETE /products` (admin)
- **Cart**: `GET /cart`, `POST /cart/add`, `PUT /cart/update`, `DELETE /cart/{id}`, `DELETE /cart`
- **Wishlist**: `GET /wishlist`, `POST /wishlist/toggle`
- **Orders**: `POST /orders`, `GET /orders`, `GET /orders/{id}`
- **Admin**: `GET /admin/stats`, `GET /admin/orders`, `GET /admin/users`

## Local development (VS Code)

### Backend
```bash
cd backend
pip install -r requirements.txt
# .env
# MONGO_URL="mongodb://localhost:27017"
# DB_NAME="one8store"
uvicorn server:app --reload --host 0.0.0.0 --port 8001
```

### Frontend
```bash
cd frontend
yarn install
# .env
# REACT_APP_BACKEND_URL=http://localhost:8001
yarn start
```

Open `http://localhost:3000`.

## Env vars
- Backend: `MONGO_URL`, `DB_NAME`, `JWT_SECRET` (optional), `CORS_ORIGINS` (optional)
- Frontend: `REACT_APP_BACKEND_URL`

## Notes
- 20+ sample products across 5 categories are auto-seeded on first backend start.
- Checkout is mocked — no gateway is called.
- Design: brutalist / streetwear — heavy borders, sharp corners, hard drop shadows, Anton + IBM Plex Mono.
