import React from "react";
import { Link } from "react-router-dom";
import { Heart, ArrowRight } from "lucide-react";
import { useCart } from "@/context/CartContext";
import ProductCard from "@/components/ProductCard";

export default function Wishlist() {
  const { wishlist } = useCart();

  if (wishlist.items.length === 0) {
    return (
      <div className="px-6 md:px-12 py-20 text-center" data-testid="wishlist-empty">
        <Heart className="w-16 h-16 mx-auto mb-6" strokeWidth={2} />
        <h1 className="font-['Anton'] uppercase text-5xl md:text-7xl">Wishlist empty</h1>
        <p className="text-sm mt-4 text-[#4A4A4A]">Save pieces you love and come back for them.</p>
        <Link to="/shop" className="brutal-btn brutal-btn-accent mt-8 inline-flex">
          SHOP NOW <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div data-testid="wishlist-page" className="px-6 md:px-12 py-10">
      <div className="border-b-2 border-[#0A0A0A] pb-6 mb-8">
        <div className="label-mono text-[#FF3B30]">/ SAVED</div>
        <h1 className="font-['Anton'] uppercase text-5xl md:text-7xl mt-2">Wishlist ({wishlist.items.length})</h1>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {wishlist.items.map(p => <ProductCard key={p.id} product={p} />)}
      </div>
    </div>
  );
}
