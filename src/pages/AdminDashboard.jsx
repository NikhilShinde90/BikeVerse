import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/AdminDashboard.css";
import { addBike } from "../services/api";

const AdminDashboard = () => {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("dashboard");
  const [bikes, setBikes] = useState([]);
  const [users, setUsers] = useState([]);
  const [dealers, setDealers] = useState([]); //
  const [orders, setOrders] = useState([]);
  const [orderCount, setOrderCount] = useState(0);
  const [search, setSearch] = useState("");

  const [selectedOrder, setSelectedOrder] = useState(null);

  const [newBike, setNewBike] = useState({
    name: "",
    brand: "",
    price: "",
    category: "",
    imageUrl: "",
    dealerName: "ADMIN",
    description: "",
    specs: "",
    // ⚡ Electric
    rangeKm: "",
    batteryCapacity: "",
    chargingTime: "",
    topSpeed: "",

    // 🏔 Adventure
    groundClearance: "",
    fuelCapacity: "",
    weight: "",
  });

  //  FETCH DATA
  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      const [bikeRes, userRes, dealerRes, orderRes, countRes] =
        await Promise.all([
          axios.get("http://localhost:8080/admin/bikes"),
          axios.get("http://localhost:8080/admin/users"),
          axios.get("http://localhost:8080/admin/dealers"),
          axios.get("http://localhost:8080/admin/orders"),
          axios.get("http://localhost:8080/admin/orders/count"),
        ]);

      setBikes(bikeRes.data || []);
      setUsers(userRes.data || []);
      setDealers(dealerRes.data || []); // store list
      setOrders(orderRes.data || []);
      setOrderCount(countRes.data || 0);
    } catch (err) {
      console.error(" FETCH ERROR:", err);
    }
  };
  const deleteUser = async (id) => {
    if (!window.confirm("Delete this user?")) return;

    try {
      await axios.delete(`http://localhost:8080/admin/users/${id}`);

      //  instant UI update
      setUsers((prev) => prev.filter((u) => u.id !== id));
    } catch (err) {
      console.error("Delete User Error:", err);
    }
  };

  // LOGOUT
  const handleLogout = () => {
    if (window.confirm("Logout?")) {
      localStorage.removeItem("user");
      navigate("/login/admin");
    }
  };

  //  UPDATE ORDER STATUS
  const updateOrderStatus = async (id, status) => {
    try {
      console.log("Sending:", { status });

      const res = await axios({
        method: "PUT",
        url: `http://localhost:8080/admin/orders/${id}/status`,
        data: { status: status },
        headers: {
          "Content-Type": "application/json",
        },
      });

      console.log("Response:", res.data);

      fetchAllData();
    } catch (err) {
      console.error("UPDATE ERROR:", err.response || err);
    }
  };
  //  FORMAT MONEY
  const formatINR = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(amount || 0);

  //  REVENUE
  const totalRevenue = orders
    .filter((o) => o.status === "APPROVED")
    .reduce((sum, o) => sum + o.amount, 0);

  //  SEARCH FILTER
  const filteredOrders = orders.filter(
    (o) =>
      o.userEmail?.toLowerCase().includes(search.toLowerCase()) ||
      o.bike?.name?.toLowerCase().includes(search.toLowerCase()),
  );
  //  DELETE DEALER
  const deleteDealer = async (id) => {
    if (!window.confirm("Delete this dealer?")) return;

    try {
      await axios.delete(`http://localhost:8080/admin/dealers/${id}`);
      fetchAllData(); // refresh
    } catch (err) {
      console.error("Delete Error:", err);
    }
  };

  //  EDIT DEALER
  const editDealer = async (dealer) => {
    const newName = prompt("Enter new name", dealer.name);
    if (!newName) return;

    try {
      await axios.put(`http://localhost:8080/admin/dealers/${dealer.id}`, {
        ...dealer,
        name: newName,
      });

      fetchAllData();
    } catch (err) {
      console.error("Edit Error:", err);
    }
  };

  return (
    <div className="admin-layout">
      {/* SIDEBAR */}
      <aside className="admin-sidebar">
        <div className="sidebar-top">
          <h2>
            BikeVerse <span>ADMIN</span>
          </h2>

          <ul className="sidebar-nav">
            {[
              { key: "dashboard", label: "Dashboard" },
              { key: "bikes", label: "Manage Bikes" },
              { key: "users", label: "Manage Users" },
              { key: "dealers", label: "Manage Dealers" },
              { key: "orders", label: "Orders" },
              { key: "revenue", label: "Revenue" },
            ].map((item) => (
              <li
                key={item.key}
                className={activeTab === item.key ? "active" : ""}
                onClick={() => setActiveTab(item.key)}
              >
                {item.label}
              </li>
            ))}
          </ul>
        </div>

        <button className="admin-logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </aside>

      {/* MAIN */}
      <main className="admin-main">
        {/* DASHBOARD */}
        {activeTab === "dashboard" && (
          <>
            <h1>Dashboard Overview</h1>

            <div className="admin-stats-grid">
              <div className="admin-stat-card">
                <h3>Total Bikes</h3>
                <div className="stat-value">{bikes.length}</div>
              </div>
              <div className="admin-stat-card">
                <h3>Total Users</h3>
                <div className="stat-value">{users.length}</div>
              </div>
              <div className="admin-stat-card">
                <h3>Total Dealers</h3>
                <div className="stat-value">{dealers.length}</div>
              </div>
              <div className="admin-stat-card">
                <h3>Total Orders</h3>
                <div className="stat-value">{orderCount}</div>
              </div>
            </div>
          </>
        )}

        {/* BIKES */}
        {activeTab === "bikes" && (
          <>
            <h1>Manage Bikes</h1>
            <div className="add-bike-form" style={{ marginBottom: "20px" }}>
              <h3>Add New Bike</h3>

              <input
                placeholder="Name"
                value={newBike.name}
                onChange={(e) =>
                  setNewBike({ ...newBike, name: e.target.value })
                }
              />

              <input
                placeholder="Brand"
                value={newBike.brand}
                onChange={(e) =>
                  setNewBike({ ...newBike, brand: e.target.value })
                }
              />

              <input
                placeholder="Price"
                value={newBike.price}
                onChange={(e) =>
                  setNewBike({ ...newBike, price: e.target.value })
                }
              />

              <input
                placeholder="Category"
                value={newBike.category}
                onChange={(e) =>
                  setNewBike({ ...newBike, category: e.target.value })
                }
              />

              <input
                placeholder="Image URL"
                value={newBike.imageUrl}
                onChange={(e) =>
                  setNewBike({ ...newBike, imageUrl: e.target.value })
                }
              />

              <textarea
                placeholder="Description"
                value={newBike.description}
                onChange={(e) =>
                  setNewBike({ ...newBike, description: e.target.value })
                }
              />

              <textarea
                placeholder="Specs (Engine:999cc, Mileage:...)"
                value={newBike.specs}
                onChange={(e) =>
                  setNewBike({ ...newBike, specs: e.target.value })
                }
              />

              <button
                onClick={async () => {
                  try {
                    await addBike(newBike);
                    fetchAllData();

                    setNewBike({
                      name: "",
                      brand: "",
                      price: "",
                      category: "",
                      imageUrl: "",
                      dealerName: "ADMIN",
                      description: "",
                      specs: "",
                      // ⚡ Electric
                      rangeKm: "",
                      batteryCapacity: "",
                      chargingTime: "",
                      topSpeed: "",

                      // 🏔 Adventure
                      groundClearance: "",
                      fuelCapacity: "",
                      weight: "",
                    });
                  } catch (err) {
                    console.error("Add bike error:", err);
                  }
                }}
              >
                Add Bike
              </button>
            </div>

            <div className="bikes-container">
              {bikes.length > 0 ? (
                bikes.map((bike) => (
                  <div key={bike.id} className="bike-card">
                    <img src={bike.imageUrl} className="bike-image" />
                    <h2>{bike.name}</h2>
                    <p>Brand: {bike.brand}</p>
                    <p>Price: ₹{bike.price}</p>
                  </div>
                ))
              ) : (
                <p>No Bikes Found</p>
              )}
            </div>
          </>
        )}

        {/* USERS */}
        {activeTab === "users" && (
          <>
            <h1>Manage Users ({users.length})</h1>

            {users.length > 0 ? (
              <div className="user-grid">
                {users.map((u) => (
                  <div key={u.id} className="user-card">
                    <h3>{u.name}</h3>
                    <p>{u.email}</p>
                    <p>Role: {u.role}</p>

                    <button
                      className="delete-btn"
                      onClick={() => deleteUser(u.id)}
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p>No Users Found</p>
            )}
          </>
        )}
        {/* DEALERS */}
        {activeTab === "dealers" && (
          <>
            <h1>Manage Dealers</h1>

            <p>Total Dealers: {dealers.length}</p>

            {dealers.length > 0 ? (
              <div className="dealer-grid">
                {dealers.map((d) => (
                  <div key={d.id} className="dealer-card">
                    <h3>{d.name}</h3>
                    <p>{d.email}</p>

                    <div className="dealer-actions">
                      <button
                        className="edit-btn"
                        onClick={() => editDealer(d)}
                      >
                        Edit
                      </button>

                      <button
                        className="delete-btn"
                        onClick={() => deleteDealer(d.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p>No Dealers Found</p>
            )}
          </>
        )}

        {/* ORDERS */}
        {activeTab === "orders" && (
          <>
            <h1>Orders ({orderCount})</h1>

            <input
              className="search-box"
              placeholder="Search orders..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <div className="orders-container">
              {filteredOrders.length > 0 ? (
                filteredOrders.map((order) => (
                  <div key={order.id} className="order-card">
                    <img
                      src={
                        order.bike?.imageUrl ||
                        "https://via.placeholder.com/200"
                      }
                      className="order-image"
                    />

                    <h2>{order.bike?.name}</h2>

                    <p>Brand: {order.bike?.brand}</p>
                    <p>Price: ₹{order.bike?.price}</p>

                    <p>
                      Status: <strong>{order.status}</strong>
                    </p>

                    {/*  Payment badge */}
                    <span
                      className={`status-badge ${
                        order.paymentStatus === "SUCCESS" ? "success" : "failed"
                      }`}
                    >
                      {order.paymentStatus || "PENDING"}
                    </span>

                    {/*  ADMIN ACTIONS */}
                    <div className="order-actions">
                      <button
                        disabled={order.status === "APPROVED"}
                        onClick={() => updateOrderStatus(order.id, "APPROVED")}
                      >
                        Approve
                      </button>

                      <button
                        disabled={order.status === "REJECTED"}
                        onClick={() => updateOrderStatus(order.id, "REJECTED")}
                      >
                        Reject
                      </button>

                      <button onClick={() => setSelectedOrder(order)}>
                        View Details
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <p>No Orders Found</p>
              )}
            </div>

            {/* MODAL */}
            {selectedOrder && (
              <div
                className="modal-overlay"
                onClick={() => setSelectedOrder(null)}
              >
                <div
                  className="modal-image-only"
                  onClick={(e) => e.stopPropagation()}
                >
                  <img
                    src={selectedOrder.bike?.imageUrl}
                    className="fullscreen-image"
                  />
                </div>
              </div>
            )}
          </>
        )}

        {/* REVENUE */}
        {activeTab === "revenue" && (
          <div className="revenue-card">
            <h2>Total Revenue</h2>
            <div className="revenue-value">{formatINR(totalRevenue)}</div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;
