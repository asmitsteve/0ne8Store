import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Zap } from "lucide-react";
import { api } from "@/lib/api";
import Marquee from "@/components/Marquee";
import ProductCard from "@/components/ProductCard";

const HERO_1 = "https://images.pexels.com/photos/7880141/pexels-photo-7880141.jpeg?auto=compress&cs=tinysrgb&w=940";
const HERO_2 = "https://images.unsplash.com/photo-1532332248682-206cc786359f?w=940&q=85";

export default function Home() {
  const [featured, setFeatured] = useState([]);

  useEffect(() => {
    api.get("/products?featured=true&limit=8").then(r => setFeatured(r.data));
  }, []);

  return (
    <div data-testid="home-page">
      {/* HERO */}
      <section className="relative border-b-2 border-[#0A0A0A]">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-0">
          <div className="md:col-span-7 border-b-2 md:border-b-0 md:border-r-2 border-[#0A0A0A] p-6 md:p-12 relative">
            <div className="label-mono text-[#FF3B30] mb-8">SS26 / DROP 01</div>
            <h1 className="font-['Anton'] uppercase text-[16vw] md:text-[10vw] leading-[0.85] tracking-tighter">
              BUILT<br/>
              FOR THE<br/>
              <span className="outline-text">CONCRETE</span>
            </h1>
            <div className="mt-10 max-w-md text-sm">
              Streetwear engineered without apology. Heavyweight fabrics, sharp cuts, zero fluff. Shipped from our studio to your city.
            </div>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/shop" data-testid="hero-shop-btn" className="brutal-btn brutal-btn-accent">
                SHOP THE DROP <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/shop?featured=true" data-testid="hero-featured-btn" className="brutal-btn">
                FEATURED <Zap className="w-4 h-4" />
              </Link>
            </div>
          </div>
          <div className="md:col-span-5 grid grid-rows-2">
            <div className="border-b-2 border-[#0A0A0A] aspect-[4/3] md:aspect-auto relative overflow-hidden">
              <img src={HERO_1} alt="Hero" className="w-full h-full object-cover" />
              <div className="absolute bottom-4 left-4 bg-white border-2 border-[#0A0A0A] px-3 py-2">
                <div className="label-mono">JACKETS / 01</div>
              </div>
            </div>
            <div className="aspect-[4/3] md:aspect-auto relative overflow-hidden bg-[#0A0A0A]">
              <img src={HERO_2} alt="Hero 2" className="w-full h-full object-cover opacity-90" />
              <div className="absolute bottom-4 left-4 bg-[#FF3B30] text-white border-2 border-[#0A0A0A] px-3 py-2">
                <div className="label-mono">LOOKBOOK / 02</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Marquee text="NEW DROP LIVE" />

      {/* CATEGORIES */}
      <section className="px-6 md:px-12 py-16 border-b-2 border-[#0A0A0A]">
        <div className="flex items-end justify-between mb-10">
          <div>
            <div className="label-mono text-[#FF3B30]">01 / SHOP BY CATEGORY</div>
            <h2 className="font-['Anton'] uppercase text-5xl md:text-7xl mt-2">Pick your weapon.</h2>
          </div>
          <Link to="/shop" data-testid="all-products-link" className="hidden md:inline-flex brutal-btn text-xs">
            ALL PRODUCTS <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-0 brutal-border">
          {[
            { name: "Sneakers", n: "01" },
            { name: "Jackets", n: "02" },
            { name: "Tops", n: "03" },
            { name: "Bottoms", n: "04" },
            { name: "Accessories", n: "05" },
          ].map((c, i, arr) => (
            <Link
              key={c.name}
              to={`/shop?category=${c.name}`}
              data-testid={`category-${c.name.toLowerCase()}`}
              className={`p-6 md:p-8 hover:bg-[#0A0A0A] hover:text-white transition-colors ${i < arr.length - 1 ? "md:border-r-2" : ""} border-b-2 md:border-b-0 ${i % 2 === 0 ? "border-r-2 md:border-r-2" : ""} border-[#0A0A0A]`}
            >
              <div className="label-mono opacity-60">{c.n}</div>
              <div className="font-['Anton'] uppercase text-3xl md:text-4xl mt-3">{c.name}</div>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED */}
      <section className="px-6 md:px-12 py-16">
        <div className="flex items-end justify-between mb-10">
          <div>
            <div className="label-mono text-[#FF3B30]">02 / FEATURED</div>
            <h2 className="font-['Anton'] uppercase text-5xl md:text-7xl mt-2">Hero pieces.</h2>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featured.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      {/* MANIFESTO */}
      <section className="bg-[#0A0A0A] text-white px-6 md:px-12 py-24 border-y-2 border-[#0A0A0A]">
        <div className="grid md:grid-cols-12 gap-8">
          <div className="md:col-span-4">
            <div className="label-mono text-[#FF3B30]">03 / MANIFESTO</div>
          </div>
          <div className="md:col-span-8">
            <h2 className="font-['Anton'] uppercase text-4xl md:text-6xl leading-none">
              We don't do <span className="text-[#FF3B30]">soft</span>. We don't do <span className="text-[#FF3B30]">safe</span>. We ship raw fabric, sharp cuts, and zero apologies.
            </h2>
            <div className="mt-10 grid grid-cols-3 gap-6">
              {[
                { k: "24H", v: "Ship-out" },
                { k: "30D", v: "Free returns" },
                { k: "100%", v: "Made responsibly" },
              ].map(x => (
                <div key={x.k} className="border-t-2 border-white pt-4">
                  <div className="font-['Anton'] text-4xl">{x.k}</div>
                  <div className="label-mono opacity-70 mt-1">{x.v}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
