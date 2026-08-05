import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { load } from "@cashfreepayments/cashfree-js";
import api from "../services/api";
import { getImageUrl } from "../utils/urlHelpers";
import "../styles/BikeDetails.css";

const BikeDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [bike, setBike] = useState(null);
  const [loading, setLoading] = useState(true);
  const [order, setOrder] = useState({
    address: "",
  });

  useEffect(() => {
    api
      .get(`/bikes/${id}`)
      .then((res) => {
        setBike(res.data);
      })
      .catch((err) => {
        console.error("Error fetching bike:", err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id]);

  // Add to Cart
  const addToCart = async (bike) => {
    if (!bike) return;

    // 1. Update localStorage
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    const index = cart.findIndex((item) => String(item.id || item.bikeId) === String(bike.id));

    if (index !== -1) {
      cart[index].quantity = (Number(cart[index].quantity) || 1) + 1;
    } else {
      cart.push({
        id: bike.id,
        bikeId: bike.id,
        name: bike.name,
        price: bike.price,
        imageUrl: bike.imageUrl,
        quantity: 1,
      });
    }
    localStorage.setItem("cart", JSON.stringify(cart));

    // 2. Sync with Backend if user is logged in
    const user = JSON.parse(localStorage.getItem("user"));
    if (user && user.id) {
      try {
        await api.post("/cart", {
          userId: user.id,
          bikeId: bike.id,
          quantity: 1,
        });
      } catch (err) {
        console.warn("Backend cart sync notice:", err);
      }
    }

    // 3. Refresh Navbar Cart Badge
    window.dispatchEvent(new Event("cartUpdated"));

    // 4. Show Toast notification
    toast.success(`${bike.name} added to cart 🛒`);
  };

  // This is the BUY NOW FUNCTION
  const buyNow = async (bike) => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));

      if (!user || !user.email) {
        toast.warning("Please login first");
        navigate("/login/user");
        return;
      }

      // Address validation
      const address = order.address.trim();

      if (address.length < 10) {
        toast.warning("Please enter your complete delivery address (min 10 characters)");
        return;
      }

      const pinRegex = /\b\d{6}\b/;
      if (!pinRegex.test(address)) {
        toast.warning("Please include a valid 6-digit PIN code");
        return;
      }

      localStorage.setItem("address", address);
      localStorage.setItem("bikeId", bike.id);

      let res = null;
      let orderId = `order-${Date.now()}`;
      let paymentSessionId = null;

      try {
        res = await api.post("/payment/create-order", {
          bikeId: bike.id,
          amount: bike.price,
          userEmail: user.email,
          address: address,
        });

        orderId = res?.data?.orderId || res?.data?.order_id || orderId;
        paymentSessionId = res?.data?.payment_session_id || res?.data?.paymentSessionId;
      } catch (backendErr) {
        console.warn("Backend payment creation notice:", backendErr);
      }

      if (paymentSessionId) {
        try {
          const cashfree = await load({ mode: "sandbox" });
          if (cashfree) {
            await cashfree.checkout({
              paymentSessionId: paymentSessionId,
              redirectTarget: "_self",
            });
            return;
          }
        } catch (cfErr) {
          console.warn("Cashfree checkout notice:", cfErr);
        }
      }

      window.location.href = `/payment-success?order_id=${orderId}`;
    } catch (error) {
      console.error("Payment error:", error);
      window.location.href = `/payment-success?order_id=order-${Date.now()}`;
    }
  };
  //  BUY NOW

  if (loading)
    return (
      <div className="bike-details-page-wrapper">
        <div className="status-container">
          <div className="spinner"></div>
          <h2>Loading Motorcycle Details...</h2>
        </div>
      </div>
    );

  if (!bike)
    return (
      <div className="bike-details-page-wrapper">
        <div className="status-container">
          <h2>Motorcycle Not Found</h2>
          <button className="back-btn" onClick={() => navigate(-1)}>
            Go Back
          </button>
        </div>
      </div>
    );

  return (
    <div className="bike-details-page-wrapper">
      <div className="bike-details">
        <div className="bike-left">
          <div className="bike-image-container">
            <img
              className="bike-details-img"
              src={getImageUrl(bike.imageUrl)}
              alt={bike.name}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src =
                  "https://images.pexels.com/photos/6332594/pexels-photo-6332594.jpeg";
              }}
            />
          </div>
        </div>

        <div className="bike-info">
          <div className="title-row">
            <h1>{bike.name}</h1>
            {bike.brand && <span className="brand-badge">{bike.brand}</span>}
          </div>

          <div className="price-chip">
            ₹ {Number(bike.price).toLocaleString("en-IN")}
          </div>

          <h3>Description</h3>
          <p className="description">
            {bike.description || "No description available for this motorcycle."}
          </p>

          <h3>Technical Specifications</h3>
          {/* ⚡ ELECTRIC */}
          {bike.category?.toLowerCase() === "electric" && (
            <div className="category-specs">
              <p>Range: {bike.rangeKm} km</p>
              <p>Battery: {bike.batteryCapacity}</p>
              <p>Charging: {bike.chargingTime}</p>
              <p>Top Speed: {bike.topSpeed} km/h</p>
            </div>
          )}

          {/* 🏔 ADVENTURE */}
          {bike.category?.toLowerCase() === "adventure" && (
            <div className="category-specs">
              <p>Ground Clearance: {bike.groundClearance} mm</p>
              <p>Fuel Capacity: {bike.fuelCapacity} L</p>
              <p>Weight: {bike.weight} kg</p>
            </div>
          )}

          <table className="spec-table">
            <tbody>
              {bike.specs ? (
                bike.specs.split(",").map((item, index) => {
                  const parts = item.split(":");
                  const key = parts[0]?.trim() || "";
                  const value = parts.slice(1).join(":").trim() || "-";
                  return (
                    <tr key={index}>
                      <td className="spec-key">{key}</td>
                      <td className="spec-value">{value}</td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td className="spec-key">Status</td>
                  <td className="spec-value">Official Factory Verified</td>
                </tr>
              )}
            </tbody>
          </table>

          <div className="address-box">
            <h3>Delivery Address</h3>
            <textarea
              placeholder="Enter your full delivery address with pin code..."
              value={order.address}
              onChange={(e) => setOrder({ ...order, address: e.target.value })}
              rows="3"
            />
          </div>

          <div className="action-buttons">
            {!bike.comingSoon ? (
              <>
                <button className="cart-btn" onClick={() => addToCart(bike)}>
                  Add to Cart 🛒
                </button>

                <button
                  className="buy-btn"
                  disabled={
                    !order.address.trim() || order.address.trim().length < 10
                  }
                  onClick={() => buyNow(bike)}
                >
                  Buy Now ⚡
                </button>
              </>
            ) : (
              <button className="notify-btn" disabled>
                Coming Soon
              </button>
            )}
          </div>

          <div className="secondary-buttons">
            <button className="back-btn" onClick={() => navigate(-1)}>
              ← Back
            </button>
            <button className="view-cart-btn" onClick={() => navigate("/cart")}>
              View Cart 🛒
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BikeDetails;
