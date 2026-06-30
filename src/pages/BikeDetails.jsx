import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { load } from "@cashfreepayments/cashfree-js";
import api from "../services/api";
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
const addToCart = (bike) => {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];

  const index = cart.findIndex(item => item.id === bike.id);

  if (index !== -1) {
    cart[index].quantity += 1;
  } else {
    cart.push({
      id: bike.id,
      name: bike.name,
      price: bike.price,
      imageUrl: bike.imageUrl,
      quantity: 1
    });
  }

  localStorage.setItem("cart", JSON.stringify(cart));
  alert("Added to cart ✅");
};

  //This is the BUY NOW FUNCTION
  const buyNow = async (bike) => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));

      if (!user || !user.email) {
        alert("Please login first");
        navigate("/login");
        return;
      }

      // ADD VALIDATION HERE
      const address = order.address.trim();

      if (address.length < 10) {
        alert("Please enter full address");
        return;
      }

      const pinRegex = /\b\d{6}\b/;
      if (!pinRegex.test(address)) {
        alert("Enter valid PIN code");
        return;
      }

      localStorage.setItem("address", address);
      localStorage.setItem("bikeId", bike.id);

      const res = await api.post("/payment/create-order", {
        amount: bike.price,
        userEmail: user.email,
        address: address,
      });

      const cashfree = await load({ mode: "sandbox" });

      await cashfree.checkout({
        paymentSessionId: res.data.payment_session_id,
        redirectTarget: "_self",
      });
    } catch (error) {
      console.error("Payment error:", error);
      alert("Something went wrong");
    }
  };
  //  BUY NOW

  if (loading) return <p className="loading">Loading...</p>;
  if (!bike) return <p className="error">Bike not found</p>;

  return (
    <div className="bike-details">
      <div className="bike-left">
        <div className="bike-image-container">
          <img
            className="bike-image"
            src={
              bike.imageUrl
                ? bike.imageUrl.startsWith("http")
                  ? bike.imageUrl
                  : `http://localhost:8080/uploads/${bike.imageUrl}`
                : "https://via.placeholder.com/400"
            }
            alt={bike.name}
          />
        </div>
      </div>

      <div className="bike-info">
        <h1>{bike.name}</h1>

        <p>
          <strong>Brand:</strong> {bike.brand}
        </p>
        <p className="price">₹ {bike.price}</p>

        <h3>Description</h3>
        <p className="description">
          {bike.description || "No description available"}
        </p>

        <h3>Specifications</h3>
        {/* ⚡ ELECTRIC */}
        {bike.category?.toLowerCase() === "electric" && (
          <>
            <h3>Electric Details</h3>
            <p>Range: {bike.rangeKm} km</p>
            <p>Battery: {bike.batteryCapacity}</p>
            <p>Charging: {bike.chargingTime}</p>
            <p>Top Speed: {bike.topSpeed} km/h</p>
          </>
        )}

        {/* 🏔 ADVENTURE */}
        {bike.category?.toLowerCase() === "adventure" && (
          <>
            <h3>Adventure Specs</h3>
            <p>Ground Clearance: {bike.groundClearance} mm</p>
            <p>Fuel Capacity: {bike.fuelCapacity} L</p>
            <p>Weight: {bike.weight} kg</p>
          </>
        )}

        <table className="spec-table">
          <tbody>
            {bike.specs ? (
              bike.specs.split(",").map((item, index) => {
                const [key, value] = item.split(":").map((s) => s.trim());
                return (
                  <tr key={index}>
                    <td className="spec-key">{key}</td>
                    <td className="spec-value">{value || "-"}</td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td>No specifications available</td>
              </tr>
            )}
          </tbody>
        </table>

        <div className="address-box">
          <h3>Delivery Address</h3>
          <textarea
            placeholder="Enter your full delivery address with pin code"
            value={order.address}
            onChange={(e) => setOrder({ ...order, address: e.target.value })}
            rows="3"
            style={{ width: "100%", padding: "10px", borderRadius: "8px" }}
          />
        </div>

        <div className="action-buttons">
          {!bike.comingSoon ? (
            <>
              <button className="cart-btn" onClick={() => addToCart(bike)}>
                Add to Cart
              </button>

              {/* <button
                onClick={(e) => {
                  e.stopPropagation();
                  buyNow(bike);
                }}
              >
                Book Now
              </button> */}

              <button
                className="buy-btn"
                disabled={
                  !order.address.trim() || order.address.trim().length < 10
                }
                onClick={() => buyNow(bike)}
              >
                Buy Now
              </button>
            </>
          ) : (
            <button className="notify-btn">Coming Soon</button>
          )}

          <button className="back-btn" onClick={() => navigate(-1)}>
            Back
          </button>
          <button onClick={() => navigate("/cart")}>Go to Cart</button>
        </div>
      </div>
    </div>
  );
};

export default BikeDetails;
