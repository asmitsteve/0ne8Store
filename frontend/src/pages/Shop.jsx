import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { api } from "@/lib/api";
import ProductCard from "@/components/ProductCard";

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  const category = params.get("category") || "All";
  const search = params.get("search") || "";
  const sort = params.get("sort") || "";
  const minPrice = params.get("min_price") || "";
  const maxPrice = params.get("max_price") || "";
  const featured = params.get("featured") === "true";

  useEffect(() => {
    api.get("/products/categories").then(r => setCategories(["All", ...r.data.categories]));
  }, []);

  useEffect(() => {
    setLoading(true);
    const q = new URLSearchParams();
    if (category && category !== "All") q.set("category", category);
    if (search) q.set("search", search);
    if (sort) q.set("sort", sort);
    if (minPrice) q.set("min_price", minPrice);
    if (maxPrice) q.set("max_price", maxPrice);
    if (featured) q.set("featured", "true");
    api.get(`/products?${q.toString()}`).then(r => setProducts(r.data)).finally(() => setLoading(false));
  }, [category, search, sort, minPrice, maxPrice, featured]);

  const setParam = (k, v) => {
    const next = new URLSearchParams(params);
    if (v == null || v === "" || v === false) next.delete(k);
    else next.set(k, v);
    setParams(next);
  };

  const clearAll = () => setParams(new URLSearchParams());

  const activeCount = useMemo(() => {
    let n = 0;
    if (category !== "All") n++;
    if (search) n++;
    if (sort) n++;
    if (minPrice) n++;
    if (maxPrice) n++;
    if (featured) n++;
    return n;
  }, [category, search, sort, minPrice, maxPrice, featured]);

  return (
    <div data-testid="shop-page" className="px-6 md:px-12 py-10">
      <div className="border-b-2 border-[#0A0A0A] pb-6 mb-8">
        <div className="label-mono text-[#FF3B30]">/ CATALOG</div>
        <h1 className="font-['Anton'] uppercase text-5xl md:text-7xl mt-2">
          {category === "All" ? "Everything" : category}
        </h1>
        <div className="mt-2 text-sm text-[#4A4A4A]">{products.length} items</div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Filters */}
        <aside className={`md:col-span-3 ${showFilters ? "block" : "hidden md:block"}`}>
          <div className="brutal-border p-5 space-y-6 sticky top-24">
            <div className="flex items-center justify-between">
              <h3 className="font-['Anton'] uppercase text-2xl">Filters</h3>
              {activeCount > 0 && (
                <button data-testid="filter-clear" onClick={clearAll} className="label-mono text-[#FF3B30] flex items-center gap-1">
                  <X className="w-3 h-3" /> Clear
                </button>
              )}
            </div>

            <div>
              <div className="label-mono mb-3">Search</div>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  data-testid="filter-search"
                  value={search}
                  onChange={(e) => setParam("search", e.target.value)}
                  placeholder="Search products"
                  className="brutal-input pl-9 text-sm"
                />
              </div>
            </div>

            <div>
              <div className="label-mono mb-3">Category</div>
              <div className="space-y-1">
                {categories.map(c => (
                  <button
                    key={c}
                    data-testid={`filter-category-${c.toLowerCase()}`}
                    onClick={() => setParam("category", c === "All" ? "" : c)}
                    className={`w-full text-left px-3 py-2 border-2 label-mono text-xs transition-colors ${
                      (category === c || (c === "All" && category === "All"))
                        ? "bg-[#0A0A0A] text-white border-[#0A0A0A]"
                        : "border-transparent hover:border-[#0A0A0A]"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="label-mono mb-3">Price</div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  data-testid="filter-min-price"
                  type="number"
                  placeholder="Min"
                  value={minPrice}
                  onChange={(e) => setParam("min_price", e.target.value)}
                  className="brutal-input text-sm"
                />
                <input
                  data-testid="filter-max-price"
                  type="number"
                  placeholder="Max"
                  value={maxPrice}
                  onChange={(e) => setParam("max_price", e.target.value)}
                  className="brutal-input text-sm"
                />
              </div>
            </div>

            <div>
              <div className="label-mono mb-3">Sort By</div>
              <select
                data-testid="filter-sort"
                value={sort}
                onChange={(e) => setParam("sort", e.target.value)}
                className="brutal-input text-sm"
              >
                <option value="">Default</option>
                <option value="price_asc">Price: Low → High</option>
                <option value="price_desc">Price: High → Low</option>
                <option value="newest">Newest</option>
              </select>
            </div>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                data-testid="filter-featured"
                type="checkbox"
                checked={featured}
                onChange={(e) => setParam("featured", e.target.checked ? "true" : "")}
                className="w-4 h-4 accent-[#FF3B30]"
              />
              <span className="label-mono">Featured only</span>
            </label>
          </div>
        </aside>

        {/* Products */}
        <div className="md:col-span-9">
          <div className="md:hidden mb-4">
            <button data-testid="filter-toggle" onClick={() => setShowFilters(!showFilters)} className="brutal-btn text-xs w-full">
              <SlidersHorizontal className="w-4 h-4" /> {showFilters ? "Hide" : "Show"} Filters {activeCount ? `(${activeCount})` : ""}
            </button>
          </div>

          {loading ? (
            <div className="text-center py-20 label-mono">Loading...</div>
          ) : products.length === 0 ? (
            <div className="border-2 border-dashed border-[#0A0A0A] p-16 text-center">
              <h3 className="font-['Anton'] uppercase text-3xl">No products found</h3>
              <p className="text-sm mt-2 text-[#4A4A4A]">Try adjusting your filters.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
