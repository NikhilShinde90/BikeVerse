import { useEffect, useState } from "react";
import "../styles/Orders.css";

const Orders = () => {
  const [orders, setOrders] = useState([]);

useEffect(() => {
  const user = JSON.parse(localStorage.getItem("user"));

  if (user && user.email) {
    fetch(`http://localhost:8080/api/orders/user?email=${user.email}`)
      .then((res) => res.json())
      .then((data) => {
        console.log("Orders:", data); // ✅ DEBUG
        setOrders(data);
      })
      .catch((err) => console.error(err));
  }
}, []);

  return (
    <div className="orders-page">
      <div className="orders1-container">
        <h2 className="orders-title">My Orders</h2>

        {orders.length === 0 ? (
          <p className="no-orders">No orders found</p>
        ) : (
          <div className="orders-grid">
            {orders.map((order) => (
              <div key={order.orderId} className="order1-card">

                <img
                  src={order.imageUrl}
                  alt={order.bikeName}
                  className="bike-image"
                  onError={(e) => {
                    e.target.src =
                      "https://via.placeholder.com/300x200?text=Bike";
                  }}
                />

                <h3>{order.bikeName}</h3>

                <p className="amount">₹{order.amount}</p>

                <p className={`status ${order.status.toLowerCase()}`}>
                  {order.status}
                </p>

                <p className="order-id">
                  Order ID: {order.orderId}
                </p>

              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;