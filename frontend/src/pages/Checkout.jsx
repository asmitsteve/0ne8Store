import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, Lock } from "lucide-react";
import { api } from "@/lib/api";
import { useCart } from "@/context/CartContext";
import { toast } from "sonner";
import { formatINR } from "@/lib/currency";

const FREE_SHIPPING_THRESHOLD = 5000;
const SHIPPING_FEE = 199;
const TAX_RATE = 0.08;

export default function Checkout() {
  const { cart, totalPrice, refreshCart } = useCart();
  const nav = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: "", email: "", address: "", city: "", zip: "", country: "USA",
    card_number: "4242 4242 4242 4242", card_expiry: "12/28", card_cvc: "123",
  });

  const set = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    if (cart.items.length === 0) { toast.error("Cart is empty"); return; }
    setSubmitting(true);
    try {
      const { data } = await api.post("/orders", {
        shipping_address: { name: form.name, email: form.email, address: form.address, city: form.city, zip: form.zip, country: form.country },
        payment_method: "mock",
      });
      await refreshCart();
      toast.success("Order placed!");
      nav(`/orders?highlight=${data.id}`);
    } catch (err) {
      toast.error(err.response?.data?.detail || "Checkout failed");
    } finally {
      setSubmitting(false);
    }
  };

  const shipping = totalPrice > FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const tax = totalPrice * TAX_RATE;
  const grand = totalPrice + shipping + tax;

  return (
    <div data-testid="checkout-page" className="px-6 md:px-12 py-10">
      <div className="border-b-2 border-[#0A0A0A] pb-6 mb-8">
        <div className="label-mono text-[#FF3B30]">/ CHECKOUT</div>
        <h1 className="font-['Anton'] uppercase text-5xl md:text-7xl mt-2">Finish it.</h1>
      </div>

      <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="md:col-span-8 space-y-6">
          <section className="brutal-border p-6">
            <h3 className="font-['Anton'] uppercase text-2xl mb-4">Shipping</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input data-testid="ship-name" required placeholder="Full name" value={form.name} onChange={(e) => set("name", e.target.value)} className="brutal-input" />
              <input data-testid="ship-email" required type="email" placeholder="Email" value={form.email} onChange={(e) => set("email", e.target.value)} className="brutal-input" />
              <input data-testid="ship-address" required placeholder="Street address" value={form.address} onChange={(e) => set("address", e.target.value)} className="brutal-input sm:col-span-2" />
              <input data-testid="ship-city" required placeholder="City" value={form.city} onChange={(e) => set("city", e.target.value)} className="brutal-input" />
              <input data-testid="ship-zip" required placeholder="ZIP / Postcode" value={form.zip} onChange={(e) => set("zip", e.target.value)} className="brutal-input" />
              <input data-testid="ship-country" required placeholder="Country" value={form.country} onChange={(e) => set("country", e.target.value)} className="brutal-input sm:col-span-2" />
            </div>
          </section>
          <section className="brutal-border p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-['Anton'] uppercase text-2xl">Payment</h3>
              <div className="label-mono text-[#FF3B30] flex items-center gap-1 text-[10px]"><Lock className="w-3 h-3" /> MOCK / DEMO</div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <input data-testid="pay-card" placeholder="Card number" value={form.card_number} onChange={(e) => set("card_number", e.target.value)} className="brutal-input sm:col-span-3" />
              <input data-testid="pay-exp" placeholder="MM/YY" value={form.card_expiry} onChange={(e) => set("card_expiry", e.target.value)} className="brutal-input" />
              <input data-testid="pay-cvc" placeholder="CVC" value={form.card_cvc} onChange={(e) => set("card_cvc", e.target.value)} className="brutal-input" />
            </div>
            <p className="text-xs mt-3 text-[#4A4A4A]">This is a demo checkout — no real charge will be made.</p>
          </section>
        </div>

        <aside className="md:col-span-4">
          <div className="brutal-border p-6 space-y-4 sticky top-24">
            <h3 className="font-['Anton'] uppercase text-3xl">Order</h3>
            <div className="border-t-2 border-[#0A0A0A] pt-4 max-h-64 overflow-y-auto space-y-3">
              {cart.items.map(it => (
                <div key={it.product_id} className="flex justify-between text-xs gap-2">
                  <span className="truncate">{it.product?.name} × {it.quantity}</span>
                  <span className="font-bold">{formatINR(it.product?.price * it.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="border-t-2 border-[#0A0A0A] pt-4 space-y-2 text-sm">
              <div className="flex justify-between"><span>Subtotal</span><span>{formatINR(totalPrice)}</span></div>
              <div className="flex justify-between"><span>Shipping</span><span>{shipping === 0 ? "FREE" : formatINR(shipping)}</span></div>
              <div className="flex justify-between"><span>Tax</span><span>{formatINR(tax)}</span></div>
            </div>
            <div className="border-t-2 border-[#0A0A0A] pt-4 flex justify-between items-baseline">
              <span className="label-mono">Total</span>
              <span data-testid="checkout-total" className="font-['Anton'] text-3xl">{formatINR(grand)}</span>
            </div>
            <button data-testid="place-order-btn" type="submit" disabled={submitting} className="brutal-btn brutal-btn-accent w-full disabled:opacity-60">
              <CheckCircle2 className="w-4 h-4" /> {submitting ? "PROCESSING..." : "PLACE ORDER"}
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
}
