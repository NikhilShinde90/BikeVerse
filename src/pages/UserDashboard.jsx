/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/dashboard.css";
import api from "../services/api";

const UserDashboard = () => {
  const navigate = useNavigate();
  const storedUserStr = localStorage.getItem("user");
  const user = storedUserStr ? JSON.parse(storedUserStr) : null;

  const [orders, setOrders] = useState([]);

  const fetchOrders = useCallback(async (userEmail) => {
    if (!userEmail) return;
    try {
      const res = await api.get(
        `/orders/user?email=${userEmail}`   
      );
      setOrders(res.data || []);
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    if (!user) {
      navigate("/login/user");
      return;
    }

    if (user?.email) {
      fetchOrders(user.email);
    }
  }, [user, navigate, fetchOrders]);

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/login/user");
  };

  return (
    <div className="user-dashboard">
      <div className="dashboard-header">
        <div>
          <h1>Welcome, {user.name || user.email} </h1>
          <p>{user.email}</p>
        </div>

        <button className="dashboard-logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </div>

      <div className="stats">
        <div className="stat-card">
          <h2>{orders.length}</h2>
          <p>Total Orders</p>
        </div>

        <div className="stat-card">
          <h2>{orders.filter(o => o.status === "PENDING").length}</h2>
          <p>Pending</p>
        </div>

        <div className="stat-card">
          <h2>{orders.filter(o => o.status === "SUCCESS").length}</h2>
          <p>Completed</p>
        </div>
      </div>

      <h2>Your Purchases</h2>

      <div className="orders-grid">
        {orders.length === 0 ? (
          <p>No bikes purchased yet</p>
        ) : (
          orders.map((order) => (
            <div key={order.orderId} className="order-card">
              
              <img
                src={order.image || "/images/default-bike.png"}
                alt="bike"
                className="order-img"
              />

              <h3>{order.bikeName}</h3>
              <p>₹ {order.amount}</p>
              <p>Status: {order.status}</p>

            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default UserDashboard;