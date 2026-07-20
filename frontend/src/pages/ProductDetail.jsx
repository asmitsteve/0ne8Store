import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Heart, ShoppingBag, Minus, Plus, ArrowLeft, Star } from "lucide-react";
import { api } from "@/lib/api";
import { useCart } from "@/context/CartContext";
import ProductCard from "@/components/ProductCard";
import { formatINR } from "@/lib/currency";

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [qty, setQty] = useState(1);
  const { addToCart, toggleWishlist, isWishlisted } = useCart();

  useEffect(() => {
    api.get(`/products/${id}`).then(r => {
      setProduct(r.data);
      api.get(`/products?category=${r.data.category}&limit=4`).then(rr => {
        setRelated(rr.data.filter(p => p.id !== id).slice(0, 4));
      });
    });
    setQty(1);
    window.scrollTo(0, 0);
  }, [id]);

  if (!product) return <div className="p-12 label-mono">Loading...</div>;

  const wished = isWishlisted(product.id);

  return (
    <div data-testid="product-detail-page" className="px-6 md:px-12 py-8">
      <Link to="/shop" data-testid="back-to-shop" className="label-mono inline-flex items-center gap-2 hover:text-[#FF3B30] mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to shop
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-0 brutal-border">
        <div className="md:col-span-7 border-b-2 md:border-b-0 md:border-r-2 border-[#0A0A0A] bg-[#F4F4F0]">
          <img data-testid="product-image" src={product.image} alt={product.name} className="w-full h-full object-cover aspect-[4/5]" />
        </div>
        <div className="md:col-span-5 p-6 md:p-10 flex flex-col">
          <div className="label-mono text-[#FF3B30]" data-testid="product-category">{product.category}</div>
          <h1 data-testid="product-name" className="font-['Anton'] uppercase text-4xl md:text-6xl leading-none mt-3">{product.name}</h1>
          <div className="flex items-center gap-4 mt-4">
            <div className="flex items-center gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="w-4 h-4" fill={i < Math.round(product.rating) ? "#0A0A0A" : "none"} strokeWidth={2} />
              ))}
            </div>
            <span className="label-mono text-xs">{product.rating.toFixed(1)}</span>
          </div>
          <div data-testid="product-price" className="font-['Anton'] text-5xl mt-6">{formatINR(product.price)}</div>
          <p className="text-sm mt-6 leading-relaxed text-[#4A4A4A]">{product.description}</p>

          <div className="mt-8 border-t-2 border-[#0A0A0A] pt-6">
            <div className="label-mono mb-3">Quantity</div>
            <div className="flex items-center gap-0 w-fit brutal-border">
              <button data-testid="qty-decrease" onClick={() => setQty(Math.max(1, qty - 1))} className="p-3 hover:bg-[#0A0A0A] hover:text-white border-r-2 border-[#0A0A0A]">
                <Minus className="w-4 h-4" />
              </button>
              <span data-testid="qty-value" className="px-6 font-['Anton'] text-2xl min-w-[3rem] text-center">{qty}</span>
              <button data-testid="qty-increase" onClick={() => setQty(qty + 1)} className="p-3 hover:bg-[#0A0A0A] hover:text-white border-l-2 border-[#0A0A0A]">
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            <button data-testid="add-to-cart-btn" onClick={() => addToCart(product.id, qty)} className="brutal-btn brutal-btn-accent flex-1">
              <ShoppingBag className="w-4 h-4" /> ADD TO CART
            </button>
            <button
              data-testid="wishlist-btn"
              onClick={() => toggleWishlist(product.id)}
              className={`brutal-btn ${wished ? "brutal-btn-invert" : ""}`}
            >
              <Heart className="w-4 h-4" fill={wished ? "currentColor" : "none"} /> {wished ? "SAVED" : "SAVE"}
            </button>
          </div>

          <div className="mt-8 grid grid-cols-3 gap-2 text-xs">
            {[
              { k: "SHIP", v: "24H" },
              { k: "RETURN", v: "30D" },
              { k: "STOCK", v: product.stock },
            ].map(x => (
              <div key={x.k} className="brutal-border p-3">
                <div className="label-mono text-[#FF3B30]">{x.k}</div>
                <div className="font-['Anton'] text-xl">{x.v}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <div className="mt-16">
          <div className="label-mono text-[#FF3B30]">/ RELATED</div>
          <h2 className="font-['Anton'] uppercase text-4xl md:text-5xl mt-2 mb-8">More {product.category}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      )}
    </div>
  );
}
