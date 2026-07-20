import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Minus, Plus, Trash2, ArrowRight, ShoppingBag } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatINR } from "@/lib/currency";

const FREE_SHIPPING_THRESHOLD = 5000;
const SHIPPING_FEE = 199;
const TAX_RATE = 0.08;

export default function Cart() {
  const { cart, updateCart, removeFromCart, totalPrice } = useCart();
  const nav = useNavigate();

  if (cart.items.length === 0) {
    return (
      <div className="px-6 md:px-12 py-20 text-center" data-testid="cart-empty">
        <ShoppingBag className="w-16 h-16 mx-auto mb-6" strokeWidth={2} />
        <h1 className="font-['Anton'] uppercase text-5xl md:text-7xl">Your bag is empty</h1>
        <p className="text-sm mt-4 text-[#4A4A4A]">Nothing here yet. Time to change that.</p>
        <Link to="/shop" data-testid="empty-shop-btn" className="brutal-btn brutal-btn-accent mt-8 inline-flex">
          SHOP NOW <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div data-testid="cart-page" className="px-6 md:px-12 py-10">
      <div className="border-b-2 border-[#0A0A0A] pb-6 mb-8">
        <div className="label-mono text-[#FF3B30]">/ YOUR BAG</div>
        <h1 className="font-['Anton'] uppercase text-5xl md:text-7xl mt-2">Cart ({cart.items.length})</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="md:col-span-8 space-y-4">
          {cart.items.map(item => (
            <div key={item.product_id} data-testid={`cart-item-${item.product_id}`} className="brutal-border p-4 flex gap-4">
              <img src={item.product?.image} alt={item.product?.name} className="w-24 h-32 object-cover border-2 border-[#0A0A0A]" />
              <div className="flex-1 flex flex-col">
                <div className="label-mono text-[#FF3B30] text-[10px]">{item.product?.category}</div>
                <Link to={`/product/${item.product_id}`} className="font-['Anton'] uppercase text-xl md:text-2xl leading-tight mt-1 hover:text-[#FF3B30]">
                  {item.product?.name}
                </Link>
                <div className="font-['Anton'] text-2xl mt-auto">{formatINR(item.product?.price * item.quantity)}</div>
              </div>
              <div className="flex flex-col items-end gap-3">
                <button data-testid={`cart-remove-${item.product_id}`} onClick={() => removeFromCart(item.product_id)} className="p-2 hover:bg-[#FF3B30] hover:text-white border-2 border-[#0A0A0A]">
                  <Trash2 className="w-4 h-4" />
                </button>
                <div className="flex items-center brutal-border">
                  <button data-testid={`cart-dec-${item.product_id}`} onClick={() => updateCart(item.product_id, item.quantity - 1)} className="p-2 hover:bg-[#0A0A0A] hover:text-white border-r-2 border-[#0A0A0A]">
                    <Minus className="w-3 h-3" />
                  </button>
                  <span data-testid={`cart-qty-${item.product_id}`} className="px-3 font-['Anton'] text-lg min-w-[2.5rem] text-center">{item.quantity}</span>
                  <button data-testid={`cart-inc-${item.product_id}`} onClick={() => updateCart(item.product_id, item.quantity + 1)} className="p-2 hover:bg-[#0A0A0A] hover:text-white border-l-2 border-[#0A0A0A]">
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="md:col-span-4">
          <div className="brutal-border p-6 space-y-4 sticky top-24">
            <h3 className="font-['Anton'] uppercase text-3xl">Summary</h3>
            <div className="border-t-2 border-[#0A0A0A] pt-4 space-y-2 text-sm">
              <div className="flex justify-between"><span>Subtotal</span><span data-testid="cart-subtotal">{formatINR(totalPrice)}</span></div>
              <div className="flex justify-between"><span>Shipping</span><span>{totalPrice > FREE_SHIPPING_THRESHOLD ? "FREE" : formatINR(SHIPPING_FEE)}</span></div>
              <div className="flex justify-between"><span>Tax (est.)</span><span>{formatINR(totalPrice * TAX_RATE)}</span></div>
            </div>
            <div className="border-t-2 border-[#0A0A0A] pt-4 flex justify-between items-baseline">
              <span className="label-mono">Total</span>
              <span data-testid="cart-total" className="font-['Anton'] text-3xl">{formatINR(totalPrice + (totalPrice > FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE) + totalPrice * TAX_RATE)}</span>
            </div>
            <button data-testid="checkout-btn" onClick={() => nav("/checkout")} className="brutal-btn brutal-btn-accent w-full">
              CHECKOUT <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
