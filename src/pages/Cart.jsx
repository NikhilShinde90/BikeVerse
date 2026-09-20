/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { toast } from "react-toastify";
import { getImageUrl } from "../utils/urlHelpers";
import {
  FiTrash2,
  FiMinus,
  FiPlus,
  FiShoppingBag,
  FiArrowRight,
} from "react-icons/fi";

import "../styles/Cart.css";

const Cart = () => {
  const navigate = useNavigate();

  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);

  const storedUserStr = localStorage.getItem("user");
  const user = storedUserStr ? JSON.parse(storedUserStr) : null;

  // ===========================
  // LOAD CART FROM DATABASE
  // ===========================

  const loadCart = useCallback(async () => {
    let items = [];

    if (user && user.id) {
      try {
        const res = await api.get(`/cart/${user.id}`);
        if (Array.isArray(res.data) && res.data.length > 0) {
          items = res.data;
        }
      } catch (err) {
        console.warn("Backend cart load notice:", err);
      }
    }

    if (items.length === 0) {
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
    }

    setCart(items);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  // ===========================
  // UPDATE QUANTITY
  // ===========================

  const updateQuantity = async (item, newQuantity) => {
    const targetId = String(item.cartId || item.id || item.bikeId || "");

    if (newQuantity <= 0) {
      removeItem(item);
      return;
    }

    // 1. Update localStorage
    let localCart = JSON.parse(localStorage.getItem("cart")) || [];
    localCart = localCart.map((i) => {
      const match =
        String(i.cartId || i.id || i.bikeId) === targetId ||
        (item.bikeId && String(i.id || i.bikeId) === String(item.bikeId));

      if (match) {
        return { ...i, quantity: newQuantity };
      }
      return i;
    });
    localStorage.setItem("cart", JSON.stringify(localCart));

    // 2. Update React state immediately
    setCart((prev) =>
      prev.map((i) => {
        const match =
          String(i.cartId || i.id || i.bikeId) === targetId ||
          (item.bikeId && String(i.id || i.bikeId) === String(item.bikeId));

        if (match) {
          const price = Number(i.price) || 0;
          return { ...i, quantity: newQuantity, subtotal: price * newQuantity };
        }
        return i;
      })
    );

    // 3. Sync backend if logged in
    if (user && user.id && item.cartId) {
      try {
        await api.put(`/cart/${item.cartId}?quantity=${newQuantity}`);
      } catch (err) {
        console.warn("Backend update quantity notice:", err);
      }
    }

    window.dispatchEvent(new Event("cartUpdated"));
  };

  const increaseQty = (item) => {
    updateQuantity(item, (Number(item.quantity) || 1) + 1);
  };

  const decreaseQty = (item) => {
    updateQuantity(item, (Number(item.quantity) || 1) - 1);
  };

  // ===========================
  // REMOVE ITEM
  // ===========================

  const removeItem = async (item) => {
    const targetId = typeof item === "object" && item !== null
      ? String(item.cartId || item.id || item.bikeId || "")
      : String(item);

    // 1. Remove from localStorage
    let localCart = JSON.parse(localStorage.getItem("cart")) || [];
    localCart = localCart.filter((i) => {
      const matchId = String(i.cartId || i.id || i.bikeId);
      const matchBike = typeof item === "object" && item?.bikeId
        ? String(i.id || i.bikeId) === String(item.bikeId)
        : false;
      return matchId !== targetId && !matchBike;
    });
    localStorage.setItem("cart", JSON.stringify(localCart));

    // 2. Remove from React State immediately
    setCart((prev) =>
      prev.filter((i) => {
        const matchId = String(i.cartId || i.id || i.bikeId);
        const matchBike = typeof item === "object" && item?.bikeId
          ? String(i.id || i.bikeId) === String(item.bikeId)
          : false;
        return matchId !== targetId && !matchBike;
      })
    );

    // 3. Sync with backend API if logged in
    if (user && user.id && typeof item === "object" && item?.cartId) {
      try {
        await api.delete(`/cart/${item.cartId}`);
      } catch (err) {
        console.warn("Backend remove item notice:", err);
      }
    }

    toast.success("Item removed from cart");
    window.dispatchEvent(new Event("cartUpdated"));
  };

  // ===========================
  // TOTAL
  // ===========================

  const totalAmount = cart.reduce(

    (sum, item) =>

      sum + item.subtotal,

    0

  );

  // ===========================
  // LOADING
  // ===========================

  if (loading) {

    return (

      <div className="cart-page">

        <h2 style={{ textAlign: "center" }}>

          Loading Cart...

        </h2>

      </div>

    );

  }
    return (
    <div className="cart-page">
      <div className="cart-container">

        {/* LEFT SECTION */}
        <div className="cart-left">

          <h2 className="cart-header">
            <FiShoppingBag className="cart-icon" />
            {" "}My Cart
          </h2>

          {cart.length === 0 ? (

            <div className="empty-cart">

              <div className="empty-cart-circle">
                <FiShoppingBag />
              </div>

              <h3>Your cart is empty</h3>

              <p>
                Looks like you haven't added any bikes yet.
              </p>

              <button
                className="browse-btn"
                onClick={() => navigate("/categories")}
              >
                Browse Bikes
              </button>

            </div>

          ) : (

            cart.map((item) => (

              <div
                className="cart-card"
                key={item.cartId}
              >

                {/* IMAGE */}

                <div className="cart-item-image">

                  <img
                    src={getImageUrl(item.imageUrl)}
                    alt={item.bikeName}
                  />

                </div>

                {/* DETAILS */}

                <div className="cart-item-info">

                  <h3>{item.bikeName}</h3>

                  <p className="cart-brand">
                    {item.brand}
                  </p>

                  <h4 className="cart-item-price">
                    ₹ {item.price.toLocaleString("en-IN")}
                  </h4>

                </div>

                {/* ACTIONS */}

                <div className="cart-item-actions">

                  <div className="cart-qty-controls">

                    <button
                      onClick={() => decreaseQty(item)}
                    >
                      <FiMinus />
                    </button>

                    <span>
                      {item.quantity}
                    </span>

                    <button
                      onClick={() => increaseQty(item)}
                    >
                      <FiPlus />
                    </button>

                  </div>

                  <button
                    className="remove-btn"
                    onClick={() =>
                      removeItem(item)
                    }
                  >

                    <FiTrash2 />

                    <span>Remove</span>

                  </button>

                </div>

              </div>

            ))

          )}

        </div>

        {/* RIGHT SECTION */}

        {cart.length > 0 && (

          <div className="cart-right">

            <div className="price-summary-box">

              <h3>Order Summary</h3>

              <div className="summary-details">

                <div className="price-row">

                  <span>
                    Items ({cart.length})
                  </span>

                  <span>
                    ₹ {totalAmount.toLocaleString("en-IN")}
                  </span>

                </div>

                <div className="price-row">

                  <span>Delivery</span>

                  <span
                    className="free-delivery"
                  >
                    FREE
                  </span>

                </div>

                <div className="price-row">

                  <span>Tax</span>

                  <span>Included</span>

                </div>

              </div>

              <div className="price-row price-total">

                <span>Total</span>

                <span>
                  ₹ {totalAmount.toLocaleString("en-IN")}
                </span>

              </div>

              <button
                className="checkout-btn"
                onClick={() =>
                  navigate("/checkout")
                }
              >

                Proceed To Checkout

                <FiArrowRight />

              </button>

              <p className="secure-checkout-text">

                🔒 Secure Checkout

              </p>

            </div>

          </div>

        )}

      </div>
    </div>
  );
};

export default Cart;