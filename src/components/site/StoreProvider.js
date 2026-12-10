"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const StoreContext = createContext(null);
const CART_KEY = "lb_cart_v1";
const WISH_KEY = "lb_wish_v1";

function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || "[]");
  } catch {
    return [];
  }
}

export function StoreProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [ready, setReady] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCart(read(CART_KEY));
    setWishlist(read(WISH_KEY));
    setReady(true);
    const onStorage = (e) => {
      if (e.key === CART_KEY) setCart(read(CART_KEY));
      if (e.key === WISH_KEY) setWishlist(read(WISH_KEY));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart, ready]);
  useEffect(() => {
    if (ready) localStorage.setItem(WISH_KEY, JSON.stringify(wishlist));
  }, [wishlist, ready]);

  const notify = useCallback((message, type = "success") => {
    setToast({ message, type, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  /** item: { productId, variantId, name, slug, image, variantLabel, price, mrp } */
  const addToCart = useCallback(
    (item, qty = 1, { open = true } = {}) => {
      const key = `${item.productId}:${item.variantId || ""}`;
      setCart((prev) => {
        const found = prev.find((i) => i.key === key);
        if (found) return prev.map((i) => (i.key === key ? { ...i, qty: Math.min(i.qty + qty, 99) } : i));
        return [...prev, { ...item, key, qty }];
      });
      if (open) setCartOpen(true);
      else notify(`${item.name} added to cart`);
    },
    [notify]
  );

  const updateQty = useCallback((key, qty) => {
    setCart((prev) =>
      qty <= 0 ? prev.filter((i) => i.key !== key) : prev.map((i) => (i.key === key ? { ...i, qty: Math.min(qty, 99) } : i))
    );
  }, []);

  const removeFromCart = useCallback((key) => setCart((prev) => prev.filter((i) => i.key !== key)), []);
  const clearCart = useCallback(() => setCart([]), []);

  /** Replace prices with server-validated prices. */
  const syncPrices = useCallback((serverItems = []) => {
    setCart((prev) =>
      prev.map((i) => {
        const s = serverItems.find(
          (x) => String(x.product) === String(i.productId) && (x.variantId || "") === (i.variantId || "")
        );
        return s ? { ...i, price: s.price, name: s.name } : i;
      })
    );
  }, []);

  const toggleWishlist = useCallback(
    (p) => {
      const exists = wishlist.some((w) => w.productId === p.productId);
      setWishlist(exists ? wishlist.filter((w) => w.productId !== p.productId) : [...wishlist, p]);
      notify(exists ? "Removed from wishlist" : "Added to wishlist", exists ? "info" : "success");
    },
    [wishlist, notify]
  );

  const value = useMemo(() => {
    const count = cart.reduce((s, i) => s + i.qty, 0);
    const subtotal = cart.reduce((s, i) => s + i.qty * i.price, 0);
    return {
      ready,
      cart,
      count,
      subtotal,
      addToCart,
      updateQty,
      removeFromCart,
      clearCart,
      syncPrices,
      cartOpen,
      setCartOpen,
      wishlist,
      toggleWishlist,
      inWishlist: (id) => wishlist.some((w) => w.productId === id),
      notify,
      toast,
    };
  }, [ready, cart, addToCart, updateQty, removeFromCart, clearCart, syncPrices, cartOpen, wishlist, toggleWishlist, notify, toast]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
