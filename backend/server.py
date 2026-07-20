from fastapi import FastAPI, APIRouter, HTTPException, Depends, status, Query
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional, Annotated
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT
JWT_SECRET = os.environ.get('JWT_SECRET', 'one8store-secret-key-change-in-prod')
JWT_ALGORITHM = 'HS256'
JWT_EXPIRATION_HOURS = 24 * 7

app = FastAPI(title="One8Store API")
api_router = APIRouter(prefix="/api")
security = HTTPBearer(auto_error=False)

# ============ Models ============
class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserOut(BaseModel):
    id: str
    name: str
    email: str
    role: str
    created_at: str

class TokenResponse(BaseModel):
    token: str
    user: UserOut

class ProductBase(BaseModel):
    name: str
    description: str
    price: float
    category: str
    image: str
    stock: int = 0
    rating: float = 4.5
    featured: bool = False

class ProductCreate(ProductBase):
    pass

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    category: Optional[str] = None
    image: Optional[str] = None
    stock: Optional[int] = None
    featured: Optional[bool] = None

class ProductOut(ProductBase):
    id: str
    created_at: str

class CartItem(BaseModel):
    product_id: str
    quantity: int = 1

class WishlistToggle(BaseModel):
    product_id: str

class OrderItem(BaseModel):
    product_id: str
    name: str
    price: float
    image: str
    quantity: int

class OrderCreate(BaseModel):
    shipping_address: dict
    payment_method: str = "mock"

class OrderOut(BaseModel):
    id: str
    user_id: str
    items: List[OrderItem]
    total: float
    status: str
    shipping_address: dict
    payment_method: str
    created_at: str

# ============ Helpers ============
def hash_password(pw: str) -> str:
    return bcrypt.hashpw(pw.encode(), bcrypt.gensalt()).decode()

def verify_password(pw: str, hashed: str) -> bool:
    return bcrypt.checkpw(pw.encode(), hashed.encode())

def create_token(user_id: str, role: str) -> str:
    payload = {
        "sub": user_id,
        "role": role,
        "exp": datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(credentials: Optional[HTTPAuthorizationCredentials] = Depends(security)):
    if not credentials:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(credentials.credentials, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user_id = payload.get("sub")
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid token")
    user = await db.users.find_one({"id": user_id})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user

async def require_admin(user=Depends(get_current_user)):
    if user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin only")
    return user

def user_public(u: dict) -> dict:
    return {"id": u["id"], "name": u["name"], "email": u["email"], "role": u["role"], "created_at": u["created_at"]}

def product_public(p: dict) -> dict:
    return {k: p[k] for k in ["id","name","description","price","category","image","stock","rating","featured","created_at"] if k in p}

# ============ Auth ============
@api_router.post("/auth/register", response_model=TokenResponse)
async def register(payload: UserCreate):
    existing = await db.users.find_one({"email": payload.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    user = {
        "id": str(uuid.uuid4()),
        "name": payload.name,
        "email": payload.email,
        "password_hash": hash_password(payload.password),
        "role": "user",
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.users.insert_one(user)
    token = create_token(user["id"], user["role"])
    return {"token": token, "user": user_public(user)}

@api_router.post("/auth/login", response_model=TokenResponse)
async def login(payload: UserLogin):
    user = await db.users.find_one({"email": payload.email})
    if not user or not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = create_token(user["id"], user["role"])
    return {"token": token, "user": user_public(user)}

@api_router.get("/auth/me", response_model=UserOut)
async def me(user=Depends(get_current_user)):
    return user_public(user)

# ============ Products ============
@api_router.get("/products", response_model=List[ProductOut])
async def list_products(
    category: Optional[str] = None,
    search: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    featured: Optional[bool] = None,
    sort: Optional[str] = None,
    limit: int = 100,
):
    q = {}
    if category and category.lower() != "all":
        q["category"] = category
    if search:
        q["name"] = {"$regex": search, "$options": "i"}
    if min_price is not None or max_price is not None:
        pr = {}
        if min_price is not None: pr["$gte"] = min_price
        if max_price is not None: pr["$lte"] = max_price
        q["price"] = pr
    if featured is not None:
        q["featured"] = featured
    cursor = db.products.find(q, {"_id": 0})
    if sort == "price_asc":
        cursor = cursor.sort("price", 1)
    elif sort == "price_desc":
        cursor = cursor.sort("price", -1)
    elif sort == "newest":
        cursor = cursor.sort("created_at", -1)
    docs = await cursor.to_list(limit)
    return [product_public(d) for d in docs]

@api_router.get("/products/categories")
async def list_categories():
    cats = await db.products.distinct("category")
    return {"categories": sorted(cats)}

@api_router.get("/products/{product_id}", response_model=ProductOut)
async def get_product(product_id: str):
    p = await db.products.find_one({"id": product_id}, {"_id": 0})
    if not p:
        raise HTTPException(status_code=404, detail="Product not found")
    return product_public(p)

@api_router.post("/products", response_model=ProductOut)
async def create_product(payload: ProductCreate, admin=Depends(require_admin)):
    p = payload.model_dump()
    p["id"] = str(uuid.uuid4())
    p["created_at"] = datetime.now(timezone.utc).isoformat()
    await db.products.insert_one(p)
    return product_public(p)

@api_router.put("/products/{product_id}", response_model=ProductOut)
async def update_product(product_id: str, payload: ProductUpdate, admin=Depends(require_admin)):
    updates = {k: v for k, v in payload.model_dump().items() if v is not None}
    if not updates:
        raise HTTPException(status_code=400, detail="No fields to update")
    res = await db.products.update_one({"id": product_id}, {"$set": updates})
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    p = await db.products.find_one({"id": product_id}, {"_id": 0})
    return product_public(p)

@api_router.delete("/products/{product_id}")
async def delete_product(product_id: str, admin=Depends(require_admin)):
    res = await db.products.delete_one({"id": product_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    return {"ok": True}

# ============ Cart ============
@api_router.get("/cart")
async def get_cart(user=Depends(get_current_user)):
    cart = await db.carts.find_one({"user_id": user["id"]}, {"_id": 0}) or {"user_id": user["id"], "items": []}
    # enrich with product data
    enriched = []
    for it in cart.get("items", []):
        prod = await db.products.find_one({"id": it["product_id"]}, {"_id": 0})
        if prod:
            enriched.append({**it, "product": product_public(prod)})
    return {"items": enriched}

@api_router.post("/cart/add")
async def add_to_cart(item: CartItem, user=Depends(get_current_user)):
    cart = await db.carts.find_one({"user_id": user["id"]})
    if not cart:
        await db.carts.insert_one({"user_id": user["id"], "items": [item.model_dump()]})
    else:
        found = False
        for it in cart["items"]:
            if it["product_id"] == item.product_id:
                it["quantity"] += item.quantity
                found = True
                break
        if not found:
            cart["items"].append(item.model_dump())
        await db.carts.update_one({"user_id": user["id"]}, {"$set": {"items": cart["items"]}})
    return {"ok": True}

@api_router.put("/cart/update")
async def update_cart(item: CartItem, user=Depends(get_current_user)):
    cart = await db.carts.find_one({"user_id": user["id"]})
    if not cart:
        raise HTTPException(status_code=404, detail="Cart empty")
    new_items = []
    for it in cart["items"]:
        if it["product_id"] == item.product_id:
            if item.quantity > 0:
                new_items.append({"product_id": item.product_id, "quantity": item.quantity})
        else:
            new_items.append(it)
    await db.carts.update_one({"user_id": user["id"]}, {"$set": {"items": new_items}})
    return {"ok": True}

@api_router.delete("/cart/{product_id}")
async def remove_from_cart(product_id: str, user=Depends(get_current_user)):
    cart = await db.carts.find_one({"user_id": user["id"]})
    if not cart:
        return {"ok": True}
    new_items = [it for it in cart["items"] if it["product_id"] != product_id]
    await db.carts.update_one({"user_id": user["id"]}, {"$set": {"items": new_items}})
    return {"ok": True}

@api_router.delete("/cart")
async def clear_cart(user=Depends(get_current_user)):
    await db.carts.update_one({"user_id": user["id"]}, {"$set": {"items": []}}, upsert=True)
    return {"ok": True}

# ============ Wishlist ============
@api_router.get("/wishlist")
async def get_wishlist(user=Depends(get_current_user)):
    wl = await db.wishlists.find_one({"user_id": user["id"]}, {"_id": 0}) or {"user_id": user["id"], "product_ids": []}
    products = []
    for pid in wl.get("product_ids", []):
        prod = await db.products.find_one({"id": pid}, {"_id": 0})
        if prod:
            products.append(product_public(prod))
    return {"items": products}

@api_router.post("/wishlist/toggle")
async def toggle_wishlist(payload: WishlistToggle, user=Depends(get_current_user)):
    wl = await db.wishlists.find_one({"user_id": user["id"]})
    ids = wl["product_ids"] if wl else []
    if payload.product_id in ids:
        ids.remove(payload.product_id)
        action = "removed"
    else:
        ids.append(payload.product_id)
        action = "added"
    await db.wishlists.update_one({"user_id": user["id"]}, {"$set": {"product_ids": ids}}, upsert=True)
    return {"action": action, "product_ids": ids}

# ============ Orders ============
@api_router.post("/orders", response_model=OrderOut)
async def create_order(payload: OrderCreate, user=Depends(get_current_user)):
    cart = await db.carts.find_one({"user_id": user["id"]})
    if not cart or not cart.get("items"):
        raise HTTPException(status_code=400, detail="Cart is empty")
    items = []
    total = 0.0
    for it in cart["items"]:
        prod = await db.products.find_one({"id": it["product_id"]}, {"_id": 0})
        if not prod:
            continue
        items.append({
            "product_id": prod["id"],
            "name": prod["name"],
            "price": prod["price"],
            "image": prod["image"],
            "quantity": it["quantity"],
        })
        total += prod["price"] * it["quantity"]
    order = {
        "id": str(uuid.uuid4()),
        "user_id": user["id"],
        "items": items,
        "total": round(total, 2),
        "status": "confirmed",
        "shipping_address": payload.shipping_address,
        "payment_method": payload.payment_method,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.orders.insert_one(order)
    await db.carts.update_one({"user_id": user["id"]}, {"$set": {"items": []}})
    order.pop("_id", None)
    return order

@api_router.get("/orders", response_model=List[OrderOut])
async def list_orders(user=Depends(get_current_user)):
    docs = await db.orders.find({"user_id": user["id"]}, {"_id": 0}).sort("created_at", -1).to_list(200)
    return docs

@api_router.get("/orders/{order_id}", response_model=OrderOut)
async def get_order(order_id: str, user=Depends(get_current_user)):
    o = await db.orders.find_one({"id": order_id, "user_id": user["id"]}, {"_id": 0})
    if not o:
        raise HTTPException(status_code=404, detail="Order not found")
    return o

# ============ Admin ============
@api_router.get("/admin/stats")
async def admin_stats(admin=Depends(require_admin)):
    total_products = await db.products.count_documents({})
    total_users = await db.users.count_documents({})
    total_orders = await db.orders.count_documents({})
    orders = await db.orders.find({}, {"_id": 0, "total": 1}).to_list(1000)
    revenue = sum(o.get("total", 0) for o in orders)
    return {
        "total_products": total_products,
        "total_users": total_users,
        "total_orders": total_orders,
        "revenue": round(revenue, 2),
    }

@api_router.get("/admin/orders", response_model=List[OrderOut])
async def admin_all_orders(admin=Depends(require_admin)):
    docs = await db.orders.find({}, {"_id": 0}).sort("created_at", -1).to_list(500)
    return docs

@api_router.get("/admin/users")
async def admin_users(admin=Depends(require_admin)):
    docs = await db.users.find({}, {"_id": 0, "password_hash": 0}).to_list(500)
    return docs

# ============ Seed ============
SEED_PRODUCTS = [
    # Sneakers
    {"name": "ONE8 LOW-TOP", "description": "Raw canvas silhouette. Vulcanized rubber sole. Made for concrete.", "price": 10699.00, "category": "Sneakers", "image": "https://images.unsplash.com/photo-1603808033192-082d6919d3e1?crop=entropy&cs=srgb&fm=jpg&w=940&q=80", "stock": 24, "rating": 4.7, "featured": True},
    {"name": "STATIC RUNNER 002", "description": "High-density foam midsole. Reflective heel tab. Everyday brutalism.", "price": 15699.00, "category": "Sneakers", "image": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=940&q=80", "stock": 18, "rating": 4.5, "featured": True},
    {"name": "CONCRETE HI 07", "description": "High-top leather. Chunky sole. Reinforced toe cap.", "price": 17899.00, "category": "Sneakers", "image": "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=940&q=80", "stock": 12, "rating": 4.6, "featured": False},
    {"name": "ARCH LO SLATE", "description": "Suede upper. Grey palette. Minimal branding.", "price": 12399.00, "category": "Sneakers", "image": "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=940&q=80", "stock": 30, "rating": 4.4, "featured": False},
    # Jackets
    {"name": "BLOCK LEATHER JKT", "description": "Full-grain leather. Boxy cut. Zero apologies.", "price": 45599.00, "category": "Jackets", "image": "https://images.pexels.com/photos/12955710/pexels-photo-12955710.jpeg?auto=compress&cs=tinysrgb&w=940", "stock": 8, "rating": 4.9, "featured": True},
    {"name": "GREY WINTER PARKA", "description": "Wind-resistant shell. Recycled insulation. Built for winter.", "price": 32299.00, "category": "Jackets", "image": "https://images.pexels.com/photos/28758137/pexels-photo-28758137.jpeg?auto=compress&cs=tinysrgb&w=940", "stock": 14, "rating": 4.7, "featured": True},
    {"name": "STEEL BOMBER", "description": "Satin bomber jacket with ribbed cuffs. Utilitarian silhouette.", "price": 18999.00, "category": "Jackets", "image": "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=940&q=80", "stock": 20, "rating": 4.3, "featured": False},
    {"name": "DENIM RAW WORK", "description": "13oz raw selvedge denim. Reinforced stitching.", "price": 15699.00, "category": "Jackets", "image": "https://images.unsplash.com/photo-1544022613-e87ca75a784a?w=940&q=80", "stock": 22, "rating": 4.5, "featured": False},
    # Tops
    {"name": "MONO TEE - CORE", "description": "Heavyweight 240gsm cotton. Boxed fit. Pure black.", "price": 5399.00, "category": "Tops", "image": "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=940&q=80", "stock": 60, "rating": 4.6, "featured": True},
    {"name": "GRAPHIC HOODIE 03", "description": "Loop-back French terry. Screen-printed backprint.", "price": 11999.00, "category": "Tops", "image": "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=940&q=80", "stock": 40, "rating": 4.7, "featured": False},
    {"name": "STATIC LONGSLEEVE", "description": "Ribbed cuffs. Oversized drop shoulder.", "price": 7499.00, "category": "Tops", "image": "https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=940&q=80", "stock": 45, "rating": 4.4, "featured": False},
    {"name": "GRID CREWNECK", "description": "Cotton fleece crewneck. Structured grid embroidery.", "price": 9999.00, "category": "Tops", "image": "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=940&q=80", "stock": 35, "rating": 4.5, "featured": False},
    # Bottoms
    {"name": "CARGO WORK PANT", "description": "Ripstop cotton. Utility pockets. Elasticated hem.", "price": 13699.00, "category": "Bottoms", "image": "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=940&q=80", "stock": 28, "rating": 4.5, "featured": True},
    {"name": "WIDE-LEG DENIM", "description": "Rigid denim. Wide-leg silhouette. Contrast stitch.", "price": 14999.00, "category": "Bottoms", "image": "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=940&q=80", "stock": 26, "rating": 4.6, "featured": False},
    {"name": "TRACK PANT V2", "description": "Technical nylon. Zippered cuffs. Athletic taper.", "price": 12399.00, "category": "Bottoms", "image": "https://images.unsplash.com/photo-1552902865-b72c031ac5ea?w=940&q=80", "stock": 32, "rating": 4.3, "featured": False},
    # Accessories
    {"name": "ONE8 CAP", "description": "6-panel structured cap. Woven label. Black on black.", "price": 4599.00, "category": "Accessories", "image": "https://images.unsplash.com/photo-1521369909029-2afed882baee?w=940&q=80", "stock": 80, "rating": 4.5, "featured": False},
    {"name": "SIGNAL CROSSBODY", "description": "Water-resistant nylon crossbody. Modular strap system.", "price": 7999.00, "category": "Accessories", "image": "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=940&q=80", "stock": 40, "rating": 4.6, "featured": True},
    {"name": "GRAPHITE SUNGLASSES", "description": "Acetate frame. UV400 lenses. Sharp geometry.", "price": 14999.00, "category": "Accessories", "image": "https://images.unsplash.com/photo-1508296695146-257a814070b4?w=940&q=80", "stock": 50, "rating": 4.4, "featured": False},
    {"name": "CHAIN BELT", "description": "Anodized aluminum chain belt. Adjustable fit.", "price": 6599.00, "category": "Accessories", "image": "https://images.unsplash.com/photo-1624222247344-550fb60583dc?w=940&q=80", "stock": 30, "rating": 4.2, "featured": False},
    {"name": "MONO SOCKS 3PK", "description": "Combed cotton crew socks. Woven logo. 3-pack.", "price": 2899.00, "category": "Accessories", "image": "https://images.unsplash.com/photo-1586350977771-b3714d1ea8f9?w=940&q=80", "stock": 100, "rating": 4.5, "featured": False},
]

@app.on_event("startup")
async def seed_db():
    # Seed admin
    admin = await db.users.find_one({"email": "admin@shop.com"})
    if not admin:
        await db.users.insert_one({
            "id": str(uuid.uuid4()),
            "name": "Admin",
            "email": "admin@shop.com",
            "password_hash": hash_password("admin123"),
            "role": "admin",
            "created_at": datetime.now(timezone.utc).isoformat(),
        })
    # Seed demo user
    demo = await db.users.find_one({"email": "user@shop.com"})
    if not demo:
        await db.users.insert_one({
            "id": str(uuid.uuid4()),
            "name": "Demo User",
            "email": "user@shop.com",
            "password_hash": hash_password("user123"),
            "role": "user",
            "created_at": datetime.now(timezone.utc).isoformat(),
        })
    # Rebrand: rename any legacy OBSIDIAN product names to One8Store equivalents
    await db.products.update_many({"name": "OBSIDIAN LOW-TOP"}, {"$set": {"name": "ONE8 LOW-TOP"}})
    await db.products.update_many({"name": "MONO TEE - OBSIDIAN"}, {"$set": {"name": "MONO TEE - CORE"}})
    await db.products.update_many({"name": "OBSIDIAN CAP"}, {"$set": {"name": "ONE8 CAP"}})
    # Currency migration: convert legacy USD prices to INR (one-time, idempotent via flag)
    flag = await db.settings.find_one({"key": "currency_migrated_to_inr"})
    if not flag:
        USD_TO_INR = 83
        async for prod in db.products.find({}):
            new_price = round(prod.get("price", 0) * USD_TO_INR, 2)
            await db.products.update_one({"_id": prod["_id"]}, {"$set": {"price": new_price}})
        async for order in db.orders.find({}):
            new_total = round(order.get("total", 0) * USD_TO_INR, 2)
            new_items = []
            for it in order.get("items", []):
                new_items.append({**it, "price": round(it.get("price", 0) * USD_TO_INR, 2)})
            await db.orders.update_one({"_id": order["_id"]}, {"$set": {"total": new_total, "items": new_items}})
        await db.settings.insert_one({"key": "currency_migrated_to_inr", "at": datetime.now(timezone.utc).isoformat()})
        logger.info("Currency migration to INR complete")
    # Seed products
    count = await db.products.count_documents({})
    if count == 0:
        docs = []
        for p in SEED_PRODUCTS:
            docs.append({
                **p,
                "id": str(uuid.uuid4()),
                "created_at": datetime.now(timezone.utc).isoformat(),
            })
        await db.products.insert_many(docs)
    logger.info("DB seeded")

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
