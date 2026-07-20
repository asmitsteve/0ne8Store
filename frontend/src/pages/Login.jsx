import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { LogIn } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const u = await login(email, password);
      toast.success(`Welcome back, ${u.name}`);
      nav(loc.state?.from || (u.role === "admin" ? "/admin" : "/"));
    } catch (err) {
      toast.error(err.response?.data?.detail || "Login failed");
    } finally { setLoading(false); }
  };

  const quick = (e, r) => {
    e.preventDefault();
    if (r === "admin") { setEmail("admin@shop.com"); setPassword("admin123"); }
    else { setEmail("user@shop.com"); setPassword("user123"); }
  };

  return (
    <div data-testid="login-page" className="min-h-[80vh] grid md:grid-cols-2">
      <div className="hidden md:flex bg-[#0A0A0A] text-white p-12 flex-col justify-between border-r-2 border-[#0A0A0A]">
        <Link to="/" className="font-['Anton'] uppercase text-3xl">OBSIDIAN<span className="text-[#FF3B30]">/</span>SHOP</Link>
        <div>
          <h1 className="font-['Anton'] uppercase text-6xl leading-none">Sign in.<br/>Stay <span className="text-[#FF3B30]">raw</span>.</h1>
          <p className="text-sm mt-4 opacity-70 max-w-md">Access your bag, wishlist, and order history. Members get first look at drops.</p>
        </div>
        <div className="label-mono opacity-50">CAPSTONE / 2026</div>
      </div>
      <div className="p-8 md:p-16 flex flex-col justify-center">
        <div className="max-w-md w-full">
          <div className="label-mono text-[#FF3B30]">/ ACCESS</div>
          <h2 className="font-['Anton'] uppercase text-5xl mt-2">Sign in</h2>
          <form onSubmit={submit} className="mt-8 space-y-4">
            <div>
              <div className="label-mono mb-2">Email</div>
              <input data-testid="login-email" required type="email" value={email} onChange={e => setEmail(e.target.value)} className="brutal-input" />
            </div>
            <div>
              <div className="label-mono mb-2">Password</div>
              <input data-testid="login-password" required type="password" value={password} onChange={e => setPassword(e.target.value)} className="brutal-input" />
            </div>
            <button data-testid="login-submit" disabled={loading} className="brutal-btn brutal-btn-accent w-full">
              <LogIn className="w-4 h-4" /> {loading ? "SIGNING IN..." : "SIGN IN"}
            </button>
          </form>
          <div className="mt-6 text-sm">
            No account? <Link to="/register" className="underline font-bold hover:text-[#FF3B30]">Create one</Link>
          </div>
          <div className="mt-8 border-t-2 border-[#0A0A0A] pt-6">
            <div className="label-mono mb-3">Quick demo access</div>
            <div className="flex gap-2 flex-wrap">
              <button data-testid="quick-user" onClick={(e) => quick(e, "user")} className="brutal-btn text-xs">USER DEMO</button>
              <button data-testid="quick-admin" onClick={(e) => quick(e, "admin")} className="brutal-btn text-xs">ADMIN DEMO</button>
            </div>
            <div className="text-xs mt-3 text-[#4A4A4A]">
              user@shop.com / user123 · admin@shop.com / admin123
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
