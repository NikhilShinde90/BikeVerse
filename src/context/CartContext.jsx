/* eslint-disable react-refresh/only-export-components */
import { createContext, useState, useEffect, useCallback } from "react";
import api from "../services/api";
import { toast } from "react-toastify";

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const getStoredUser = () => {
    try {
      const stored = localStorage.getItem("user");
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  };

  const refreshCart = useCallback(async () => {
    const user = getStoredUser();
    let items = [];

    if (user && user.id) {
      try {
        const res = await api.get(`/cart/${user.id}`);
        if (Array.isArray(res.data)) {
          items = res.data;
        }
      } catch (err) {
        console.warn("Backend cart load notice:", err);
      }
    }

    if (items.length === 0) {
      try {
        const localCart = JSON.parse(localStorage.getItem("cart")) || [];
        items = localCart.map((item, index) => ({
          cartId: item.cartId || item.id || `local-${index}`,
          id: item.cartId || item.id || `local-${index}`,
          bikeId: item.id || item.bikeId,
          bikeName: item.name || item.bikeName || "Bike",
          name: item.name || item.bikeName || "Bike",
          price: Number(item.price) || 0,
          quantity: Number(item.quantity) || 1,
          subtotal: (Number(item.price) || 0) * (Number(item.quantity) || 1),
          imageUrl: item.imageUrl || "",
        }));
      } catch {
        items = [];
      }
    }

    setCartItems(items);
  }, []);

  useEffect(() => {
    refreshCart();

    const handleCartUpdate = () => refreshCart();
    window.addEventListener("cartUpdated", handleCartUpdate);
    window.addEventListener("userChanged", handleCartUpdate);

    return () => {
      window.removeEventListener("cartUpdated", handleCartUpdate);
      window.removeEventListener("userChanged", handleCartUpdate);
    };
  }, [refreshCart]);

  const addToCart = async (bike, quantity = 1) => {
    const user = getStoredUser();
    const bikeId = bike?.id || bike?.bikeId;
    if (!bikeId) {
      toast.error("Invalid bike item");
      return false;
    }

    setLoading(true);
    try {
      if (user && user.id) {
        await api.post("/cart", {
          userId: user.id,
          bikeId,
          quantity,
        });
      } else {
        const localCart = JSON.parse(localStorage.getItem("cart")) || [];
        const existingIndex = localCart.findIndex((c) => String(c.id || c.bikeId) === String(bikeId));
        if (existingIndex >= 0) {
          localCart[existingIndex].quantity = (localCart[existingIndex].quantity || 1) + quantity;
        } else {
          localCart.push({
            id: bikeId,
            bikeId,
            name: bike.name,
            bikeName: bike.name,
            price: bike.price,
            imageUrl: bike.imageUrl,
            quantity,
          });
        }
        localStorage.setItem("cart", JSON.stringify(localCart));
      }

      await refreshCart();
      window.dispatchEvent(new Event("cartUpdated"));
      toast.success(`${bike.name || "Motorcycle"} added to cart!`);
      return true;
    } catch (err) {
      console.error("Add to cart error:", err);
      toast.error("Failed to add motorcycle to cart");
      return false;
    } finally {
      setLoading(false);
    }
  };

  const removeFromCart = async (cartId) => {
    const user = getStoredUser();
    try {
      if (user && user.id) {
        await api.delete(`/cart/${cartId}`);
      } else {
        const localCart = JSON.parse(localStorage.getItem("cart")) || [];
        const filtered = localCart.filter((c) => String(c.cartId || c.id || c.bikeId) !== String(cartId));
        localStorage.setItem("cart", JSON.stringify(filtered));
      }

      await refreshCart();
      window.dispatchEvent(new Event("cartUpdated"));
      toast.info("Item removed from cart");
    } catch (err) {
      console.error("Remove cart item error:", err);
      toast.error("Failed to remove item");
    }
  };

  const clearCart = async () => {
    const user = getStoredUser();
    try {
      if (user && user.id) {
        await api.delete(`/cart/user/${user.id}`);
      }
      localStorage.removeItem("cart");
      setCartItems([]);
      window.dispatchEvent(new Event("cartUpdated"));
    } catch (err) {
      console.error("Clear cart error:", err);
    }
  };

  const cartCount = cartItems.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);
  const cartTotal = cartItems.reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 1), 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        cartTotal,
        loading,
        addToCart,
        removeFromCart,
        clearCart,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export { useCart } from "./useCart";
export default CartContext;
