import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserPlus } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

export default function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      toast.success("Account created!");
      nav("/");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Registration failed");
    } finally { setLoading(false); }
  };

  return (
    <div data-testid="register-page" className="min-h-[80vh] grid md:grid-cols-2">
      <div className="hidden md:flex bg-[#FF3B30] text-white p-12 flex-col justify-between border-r-2 border-[#0A0A0A]">
        <Link to="/" className="font-['Anton'] uppercase text-3xl">OBSIDIAN<span className="text-[#0A0A0A]">/</span>SHOP</Link>
        <div>
          <h1 className="font-['Anton'] uppercase text-6xl leading-none">Join the <span className="outline-text" style={{ WebkitTextStrokeColor: "#0A0A0A" }}>fam</span>.</h1>
          <p className="text-sm mt-4 opacity-90 max-w-md">Early drops. Members-only sizes. Fast lane checkout.</p>
        </div>
        <div className="label-mono opacity-70">CAPSTONE / 2026</div>
      </div>
      <div className="p-8 md:p-16 flex flex-col justify-center">
        <div className="max-w-md w-full">
          <div className="label-mono text-[#FF3B30]">/ NEW ACCOUNT</div>
          <h2 className="font-['Anton'] uppercase text-5xl mt-2">Register</h2>
          <form onSubmit={submit} className="mt-8 space-y-4">
            <div>
              <div className="label-mono mb-2">Full name</div>
              <input data-testid="register-name" required value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="brutal-input" />
            </div>
            <div>
              <div className="label-mono mb-2">Email</div>
              <input data-testid="register-email" required type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="brutal-input" />
            </div>
            <div>
              <div className="label-mono mb-2">Password</div>
              <input data-testid="register-password" required minLength={6} type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} className="brutal-input" />
            </div>
            <button data-testid="register-submit" disabled={loading} className="brutal-btn brutal-btn-accent w-full">
              <UserPlus className="w-4 h-4" /> {loading ? "CREATING..." : "CREATE ACCOUNT"}
            </button>
          </form>
          <div className="mt-6 text-sm">
            Have an account? <Link to="/login" className="underline font-bold hover:text-[#FF3B30]">Sign in</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
