import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Package, ArrowRight } from "lucide-react";
import { api } from "@/lib/api";
import { formatINR } from "@/lib/currency";

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [params] = useSearchParams();
  const highlight = params.get("highlight");

  useEffect(() => {
    api.get("/orders").then(r => setOrders(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-12 label-mono">Loading...</div>;

  if (orders.length === 0) {
    return (
      <div className="px-6 md:px-12 py-20 text-center" data-testid="orders-empty">
        <Package className="w-16 h-16 mx-auto mb-6" strokeWidth={2} />
        <h1 className="font-['Anton'] uppercase text-5xl md:text-7xl">No orders yet</h1>
        <Link to="/shop" className="brutal-btn brutal-btn-accent mt-8 inline-flex">
          START SHOPPING <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div data-testid="orders-page" className="px-6 md:px-12 py-10">
      <div className="border-b-2 border-[#0A0A0A] pb-6 mb-8">
        <div className="label-mono text-[#FF3B30]">/ HISTORY</div>
        <h1 className="font-['Anton'] uppercase text-5xl md:text-7xl mt-2">Your Orders</h1>
      </div>
      <div className="space-y-6">
        {orders.map(o => (
          <div key={o.id} data-testid={`order-${o.id}`} className={`brutal-border p-6 ${highlight === o.id ? "brutal-shadow-accent" : ""}`}>
            <div className="flex flex-wrap justify-between items-start gap-4 border-b-2 border-[#0A0A0A] pb-4">
              <div>
                <div className="label-mono text-[#FF3B30]">ORDER # {o.id.slice(0, 8).toUpperCase()}</div>
                <div className="font-['Anton'] text-2xl mt-1">
                  {new Date(o.created_at).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })}
                </div>
              </div>
              <div className="text-right">
                <div className="label-mono">Total</div>
                <div className="font-['Anton'] text-3xl">{formatINR(o.total)}</div>
              </div>
              <div>
                <div className="label-mono">Status</div>
                <div className="bg-[#0A0A0A] text-white uppercase font-bold text-xs px-3 py-1 mt-1 inline-block">{o.status}</div>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
              {o.items.map((it, i) => (
                <div key={i} className="flex gap-3">
                  <img src={it.image} alt={it.name} className="w-16 h-20 object-cover border-2 border-[#0A0A0A]" />
                  <div className="text-xs">
                    <div className="font-bold uppercase line-clamp-2">{it.name}</div>
                    <div className="text-[#4A4A4A] mt-1">Qty {it.quantity}</div>
                    <div className="font-bold">{formatINR(it.price)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
