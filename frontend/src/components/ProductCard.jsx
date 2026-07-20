import React from "react";
import { Link } from "react-router-dom";
import { Heart, ShoppingBag } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatINR } from "@/lib/currency";

export default function ProductCard({ product }) {
  const { addToCart, toggleWishlist, isWishlisted } = useCart();
  const wished = isWishlisted(product.id);

  return (
    <div data-testid={`product-card-${product.id}`} className="group brutal-card flex flex-col">
      <Link to={`/product/${product.id}`} className="block relative overflow-hidden border-b-2 border-[#0A0A0A] aspect-[4/5]">
        <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        <button
          data-testid={`product-wishlist-${product.id}`}
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleWishlist(product.id); }}
          className={`absolute top-3 right-3 p-2 border-2 border-[#0A0A0A] transition-colors ${wished ? "bg-[#FF3B30] text-white" : "bg-white hover:bg-[#0A0A0A] hover:text-white"}`}
        >
          <Heart className="w-4 h-4" strokeWidth={2.5} fill={wished ? "currentColor" : "none"} />
        </button>
        <div className="absolute top-3 left-3 label-mono bg-white border-2 border-[#0A0A0A] px-2 py-1 text-[10px]">
          {product.category}
        </div>
      </Link>
      <div className="p-4 flex flex-col gap-3 flex-1">
        <div>
          <h3 className="font-['Anton'] uppercase text-xl leading-tight tracking-tight line-clamp-1">{product.name}</h3>
          <p className="text-xs text-[#4A4A4A] line-clamp-2 mt-1">{product.description}</p>
        </div>
        <div className="mt-auto flex items-center justify-between gap-2 pt-2 border-t-2 border-[#0A0A0A]">
          <span className="font-['Anton'] text-2xl">{formatINR(product.price)}</span>
          <button
            data-testid={`product-add-${product.id}`}
            onClick={() => addToCart(product.id, 1)}
            className="brutal-btn brutal-btn-accent text-xs px-3 py-2"
            style={{ boxShadow: "none" }}
          >
            <ShoppingBag className="w-4 h-4" /> ADD
          </button>
        </div>
      </div>
    </div>
  );
}
