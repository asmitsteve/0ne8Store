import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cart, setCart] = useState({ items: [] });
  const [wishlist, setWishlist] = useState({ items: [] });

  const refreshCart = useCallback(async () => {
    if (!user) { setCart({ items: [] }); return; }
    const { data } = await api.get("/cart");
    setCart(data);
  }, [user]);

  const refreshWishlist = useCallback(async () => {
    if (!user) { setWishlist({ items: [] }); return; }
    const { data } = await api.get("/wishlist");
    setWishlist(data);
  }, [user]);

  useEffect(() => { refreshCart(); refreshWishlist(); }, [refreshCart, refreshWishlist]);

  const addToCart = async (product_id, quantity = 1) => {
    if (!user) { toast.error("Sign in to add to cart"); return; }
    await api.post("/cart/add", { product_id, quantity });
    await refreshCart();
    toast.success("Added to cart");
  };

  const updateCart = async (product_id, quantity) => {
    await api.put("/cart/update", { product_id, quantity });
    await refreshCart();
  };

  const removeFromCart = async (product_id) => {
    await api.delete(`/cart/${product_id}`);
    await refreshCart();
  };

  const clearCart = async () => {
    await api.delete("/cart");
    await refreshCart();
  };

  const toggleWishlist = async (product_id) => {
    if (!user) { toast.error("Sign in to use wishlist"); return; }
    const { data } = await api.post("/wishlist/toggle", { product_id });
    await refreshWishlist();
    toast.success(data.action === "added" ? "Added to wishlist" : "Removed from wishlist");
  };

  const isWishlisted = (product_id) => wishlist.items.some(p => p.id === product_id);

  const totalItems = cart.items.reduce((s, i) => s + i.quantity, 0);
  const totalPrice = cart.items.reduce((s, i) => s + i.quantity * (i.product?.price || 0), 0);

  return (
    <CartContext.Provider value={{ cart, wishlist, addToCart, updateCart, removeFromCart, clearCart, toggleWishlist, isWishlisted, refreshCart, refreshWishlist, totalItems, totalPrice }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
