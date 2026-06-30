import { useSearchParams, useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import "../styles/PaymentSuccess.css";
import api from "../services/api";

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { orderId: routeOrderId } = useParams();

  const orderId =
    routeOrderId ||
    searchParams.get("order_id") ||
    searchParams.get("orderId");

  const [status, setStatus] = useState("loading");
  const [orderDetails, setOrderDetails] = useState(null);

  useEffect(() => {
    if (!orderId) return;

    const verifyPayment = async () => {
      try {
        // ✅ 1. VERIFY PAYMENT
        const res = await api.get(`/payment/verify/${orderId}`);

        if (res.data.status === "SUCCESS") {
          setStatus("success");

          const user = JSON.parse(localStorage.getItem("user"));

          const email = user?.email || "test@gmail.com";
          const bikeId = localStorage.getItem("bikeId");

          // ✅ SAFE ADDRESS
          const address =
            localStorage.getItem("address") || "Pune, Maharashtra";

          // ❗ IMPORTANT: prevent duplicate API call
          const alreadySaved = localStorage.getItem(`order_${orderId}`);

          if (!alreadySaved) {
            // ✅ 2. SAVE ORDER
            await api.post("/orders/create-after-payment", {
              orderId,
              email,
              bikeId,
              address,
            });

            // ✅ 3. UPDATE STATUS
            await api.put(`/payment/update-status/${orderId}`);

            // ✅ mark as saved
            localStorage.setItem(`order_${orderId}`, "true");
          }

          // ✅ OPTIONAL: show details (UI improvement)
          setOrderDetails({
            bikeName: "Your Bike",
            amount: "Paid",
            status: "PAID",
            image:
              "https://via.placeholder.com/300x200?text=Bike",
          });

        } else {
          setStatus("failed");
        }

      } catch (error) {
        console.error("Payment Error:", error);
        setStatus("failed");
      }
    };

    verifyPayment();
  }, [orderId]);

  return (
    <div className="success-container">
      <div className="success-card">

        <h1 className="success-title">
          {status === "loading" && "⏳ Verifying Payment..."}
          {status === "success" && "🎉 Payment Successful"}
          {status === "failed" && "❌ Payment Failed"}
        </h1>

        <p className="order-id">Order ID: {orderId}</p>

        {orderDetails && status === "success" && (
          <div className="order-details">
            <img src={orderDetails.image} alt="bike" />
            <h2>{orderDetails.bikeName}</h2>
            <p>Amount Paid: ₹{orderDetails.amount}</p>
            <p className="status">Status: {orderDetails.status}</p>
          </div>
        )}

        <div className="btn-group">
          <button onClick={() => navigate("/")}>Go Home</button>
          <button onClick={() => navigate("/orders")}>
            View Orders
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccess;