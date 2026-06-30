import { useState } from "react";
import api from "../services/api";
import "../styles/Checkout.css";

const Checkout = () => {
  const [address, setAddress] = useState("");

 const handlePayment = async () => {
  try {
    if (!address.trim()) {
      alert("Enter address");
      return;
    }

    const cart = JSON.parse(localStorage.getItem("cart")) || [];

    const totalAmount = cart.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    //  Call backend
    const res = await api.post("/payment/create-order", {
      amount: totalAmount,
      address: address,
    });

    const paymentSessionId = res.data.payment_session_id;

    if (!paymentSessionId) {
      alert("Payment session not created");
      return;
    }

    //  Initialize Cashfree
    const cashfree = new window.Cashfree({
      mode: "sandbox", // change to production later
    });

    //  Open payment page
    cashfree.checkout({
      paymentSessionId: paymentSessionId,
      redirectTarget: "_blank",
    });

  } catch (error) {
    console.error(error);
    alert("Payment failed");
  }
};

  return (
  <div className="checkout-page">
    <div className="checkout-container">

      {/* LEFT */}
      <div className="checkout-left">
        <div className="checkout-card">
          <h3>Delivery Address</h3>

          <textarea
            className="checkout-textarea"
            placeholder="Enter address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
        </div>
      </div>

      {/* RIGHT */}
      <div className="checkout-right">
        <div className="price-box">
          <h3>Price Details</h3>

          <div className="price-row">
            <span>Total Items</span>
            <span>{JSON.parse(localStorage.getItem("cart") || "[]").length}</span>
          </div>

          <div className="price-row price-total">
            <span>Total Amount</span>
            <span>
              ₹{JSON.parse(localStorage.getItem("cart") || "[]")
                .reduce((sum, item) => sum + item.price * item.quantity, 0)}
            </span>
          </div>

          <button className="pay-btn" onClick={handlePayment}>
            Pay Now
          </button>
        </div>
      </div>

    </div>
  </div>
);
};
export default Checkout;