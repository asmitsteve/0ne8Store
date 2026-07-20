import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShoppingBag, Heart, User, Menu, X, LogOut, LayoutDashboard, Package } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { totalItems } = useCart();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const nav = useNavigate();

  const doLogout = () => { logout(); setMenu(false); nav("/"); };

  const links = [
    { to: "/", label: "Home" },
    { to: "/shop", label: "Shop" },
    { to: "/shop?featured=true", label: "Drops" },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white border-b-2 border-[#0A0A0A]" data-testid="site-navbar">
      <div className="flex items-center justify-between px-6 md:px-12 py-4">
        <Link to="/" data-testid="nav-logo" className="text-3xl md:text-4xl font-['Anton'] uppercase tracking-tight leading-none">
          OBSIDIAN<span className="text-[#FF3B30]">/</span>SHOP
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          {links.map(l => (
            <Link key={l.to} to={l.to} data-testid={`nav-${l.label.toLowerCase()}`} className="label-mono hover:text-[#FF3B30] transition-colors">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 md:gap-4">
          <Link to="/wishlist" data-testid="nav-wishlist-btn" className="p-2 hover:bg-[#0A0A0A] hover:text-white transition-colors border-2 border-transparent hover:border-[#0A0A0A]">
            <Heart className="w-5 h-5" strokeWidth={2.5} />
          </Link>
          <Link to="/cart" data-testid="nav-cart-btn" className="relative p-2 hover:bg-[#0A0A0A] hover:text-white transition-colors border-2 border-transparent hover:border-[#0A0A0A]">
            <ShoppingBag className="w-5 h-5" strokeWidth={2.5} />
            {totalItems > 0 && (
              <span data-testid="nav-cart-count" className="absolute -top-1 -right-1 bg-[#FF3B30] text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center border-2 border-[#0A0A0A]">
                {totalItems}
              </span>
            )}
          </Link>

          <div className="relative">
            <button data-testid="nav-user-btn" onClick={() => user ? setMenu(!menu) : nav("/login")} className="p-2 hover:bg-[#0A0A0A] hover:text-white transition-colors border-2 border-transparent hover:border-[#0A0A0A]">
              <User className="w-5 h-5" strokeWidth={2.5} />
            </button>
            {menu && user && (
              <div data-testid="user-menu" className="absolute right-0 mt-2 w-56 bg-white brutal-border brutal-shadow z-50">
                <div className="px-4 py-3 border-b-2 border-[#0A0A0A]">
                  <div className="label-mono text-[10px]">Signed in as</div>
                  <div className="font-bold text-sm truncate">{user.email}</div>
                </div>
                <Link to="/orders" onClick={() => setMenu(false)} data-testid="menu-orders" className="flex items-center gap-2 px-4 py-3 hover:bg-[#0A0A0A] hover:text-white text-sm">
                  <Package className="w-4 h-4" /> Orders
                </Link>
                {user.role === "admin" && (
                  <Link to="/admin" onClick={() => setMenu(false)} data-testid="menu-admin" className="flex items-center gap-2 px-4 py-3 hover:bg-[#0A0A0A] hover:text-white text-sm">
                    <LayoutDashboard className="w-4 h-4" /> Admin
                  </Link>
                )}
                <button onClick={doLogout} data-testid="menu-logout" className="w-full text-left flex items-center gap-2 px-4 py-3 hover:bg-[#FF3B30] hover:text-white text-sm border-t-2 border-[#0A0A0A]">
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              </div>
            )}
          </div>

          <button data-testid="nav-mobile-toggle" onClick={() => setOpen(!open)} className="md:hidden p-2">
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t-2 border-[#0A0A0A] bg-white">
          {links.map(l => (
            <Link key={l.to} to={l.to} onClick={() => setOpen(false)} className="block px-6 py-4 label-mono border-b border-[#0A0A0A]/20 hover:bg-[#0A0A0A] hover:text-white">
              {l.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
