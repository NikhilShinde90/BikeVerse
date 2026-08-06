import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import ConfirmDialog from "../components/ConfirmDialog";
import PromptDialog from "../components/PromptDialog";

import "../styles/AdminDashboard.css";

import api, { adminApi, addBike } from "../services/api";

const AdminDashboard = () => {
  const navigate = useNavigate();

  // =========================================================
  // GENERAL STATE
  // =========================================================

  const [activeTab, setActiveTab] = useState("dashboard");

  const [bikes, setBikes] = useState([]);
  const [users, setUsers] = useState([]);
  const [dealers, setDealers] = useState([]);
  const [orders, setOrders] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [selectedOrder, setSelectedOrder] = useState(null);

  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  const [pendingDelete, setPendingDelete] = useState({
    type: "",
    id: null,
  });

  // =========================================================
  // CONFIRM DIALOG
  // =========================================================

  const [confirmState, setConfirmState] = useState({
    open: false,
    title: "",
    message: "",
    onConfirm: null,
  });

  // =========================================================
  // PROMPT DIALOG
  // =========================================================

  const [promptState, setPromptState] = useState({
    open: false,
    title: "",
    label: "",
    value: "",
    onConfirm: null,
  });

  // =========================================================
  // NEW BIKE
  // =========================================================

  const initialBikeState = {
    name: "",
    brand: "",
    price: "",
    category: "",
    imageUrl: "",
    dealerName: "ADMIN",
    description: "",
    specs: "",

    rangeKm: "",
    batteryCapacity: "",
    chargingTime: "",
    topSpeed: "",

    groundClearance: "",
    fuelCapacity: "",
    weight: "",
  };

  const [newBike, setNewBike] = useState(initialBikeState);

  // =========================================================
  // ORDER STATUS CONFIGURATION
  // =========================================================

  const ORDER_STATUS_LABELS = {
    PENDING: "Pending",
    CONFIRMED: "Confirmed",
    PROCESSING: "Processing",
    SHIPPED: "Shipped",
    OUT_FOR_DELIVERY: "Out for Delivery",
    DELIVERED: "Delivered",
    CANCELLED: "Cancelled",
    REJECTED: "Rejected",
  };

  /*
   * This matches the backend OrderServiceImpl workflow.
   *
   * PENDING -> CONFIRMED / CANCELLED / REJECTED
   * CONFIRMED -> PROCESSING / CANCELLED
   * PROCESSING -> SHIPPED / CANCELLED
   * SHIPPED -> OUT_FOR_DELIVERY
   * OUT_FOR_DELIVERY -> DELIVERED
   *
   * DELIVERED / CANCELLED / REJECTED are final states.
   */

  const STATUS_TRANSITIONS = {
    PENDING: ["CONFIRMED", "CANCELLED", "REJECTED"],

    CONFIRMED: ["PROCESSING", "CANCELLED"],

    PROCESSING: ["SHIPPED", "CANCELLED"],

    SHIPPED: ["OUT_FOR_DELIVERY"],

    OUT_FOR_DELIVERY: ["DELIVERED"],

    DELIVERED: [],

    CANCELLED: [],

    REJECTED: [],
  };

  const getNextStatuses = (currentStatus) => {
    const status = currentStatus?.toUpperCase();

    return STATUS_TRANSITIONS[status] || [];
  };

  const formatStatusLabel = (status) => {
    if (!status) {
      return "Unknown";
    }

    return (
      ORDER_STATUS_LABELS[status.toUpperCase()] ||
      status.replaceAll("_", " ")
    );
  };

  // =========================================================
  // IMAGE ERROR HANDLER
  // =========================================================

  const handleImageError = (e) => {
    e.currentTarget.onerror = null;

    e.currentTarget.src =
      "https://images.pexels.com/photos/6332594/pexels-photo-6332594.jpeg";
  };

  // =========================================================
  // LOAD DATA
  // =========================================================

  const fetchAllData = async (showRefreshToast = false) => {
    try {
      if (showRefreshToast) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const results = await Promise.allSettled([
        adminApi.get("/admin/bikes"),
        adminApi.get("/admin/users"),
        adminApi.get("/admin/dealers"),
        api.get("/orders"),
      ]);

      const [
        bikeResult,
        userResult,
        dealerResult,
        orderResult,
      ] = results;

      if (bikeResult.status === "fulfilled") {
        setBikes(bikeResult.value.data || []);
      } else {
        console.error("Bike fetch error:", bikeResult.reason);
      }

      if (userResult.status === "fulfilled") {
        setUsers(userResult.value.data || []);
      } else {
        console.error("User fetch error:", userResult.reason);
      }

      if (dealerResult.status === "fulfilled") {
        setDealers(dealerResult.value.data || []);
      } else {
        console.error(
          "Dealer fetch error:",
          dealerResult.reason
        );
      }

      if (orderResult.status === "fulfilled") {
        setOrders(orderResult.value.data || []);
      } else {
        console.error(
          "Order fetch error:",
          orderResult.reason
        );
      }

      if (showRefreshToast) {
        toast.success("Dashboard refreshed");
      }
    } catch (error) {
      console.error("Dashboard fetch error:", error);

      toast.error("Unable to load dashboard data");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // =========================================================
  // MONEY FORMAT
  // =========================================================

  const formatINR = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(amount) || 0);
  };

  // =========================================================
  // DATE FORMAT
  // =========================================================

  const formatDate = (date) => {
    if (!date) {
      return "Not available";
    }

    try {
      return new Date(date).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      });
    } catch {
      return date;
    }
  };

  // =========================================================
  // DASHBOARD ANALYTICS
  // =========================================================

  const orderCount = orders.length;

  // Revenue is based on PAYMENT status, not order status.
  const paidOrders = useMemo(() => {
    return orders.filter(
      (order) =>
        order.paymentStatus?.toUpperCase() === "PAID"
    );
  }, [orders]);

  const totalRevenue = useMemo(() => {
    return paidOrders.reduce(
      (sum, order) =>
        sum + (Number(order.amount) || 0),
      0
    );
  }, [paidOrders]);

  const paidCount = useMemo(() => {
    return orders.filter(
      (order) =>
        order.paymentStatus?.toUpperCase() === "PAID"
    ).length;
  }, [orders]);

  const pendingCount = useMemo(() => {
    return orders.filter(
      (order) =>
        order.status?.toUpperCase() === "PENDING"
    ).length;
  }, [orders]);

  const confirmedCount = useMemo(() => {
    return orders.filter(
      (order) =>
        order.status?.toUpperCase() === "CONFIRMED"
    ).length;
  }, [orders]);

  const processingCount = useMemo(() => {
    return orders.filter(
      (order) =>
        order.status?.toUpperCase() === "PROCESSING"
    ).length;
  }, [orders]);

  const shippedCount = useMemo(() => {
    return orders.filter(
      (order) =>
        order.status?.toUpperCase() === "SHIPPED"
    ).length;
  }, [orders]);

  const outForDeliveryCount = useMemo(() => {
    return orders.filter(
      (order) =>
        order.status?.toUpperCase() ===
        "OUT_FOR_DELIVERY"
    ).length;
  }, [orders]);

  const deliveredCount = useMemo(() => {
    return orders.filter(
      (order) =>
        order.status?.toUpperCase() === "DELIVERED"
    ).length;
  }, [orders]);

  const cancelledCount = useMemo(() => {
    return orders.filter((order) =>
      ["CANCELLED", "REJECTED"].includes(
        order.status?.toUpperCase()
      )
    ).length;
  }, [orders]);

  // =========================================================
  // RECENT ORDERS
  // =========================================================

  const recentOrders = useMemo(() => {
    return [...orders]
      .sort(
        (a, b) =>
          new Date(b.createdAt || 0) -
          new Date(a.createdAt || 0)
      )
      .slice(0, 5);
  }, [orders]);

  // =========================================================
  // SEARCH + FILTER
  // =========================================================

  const filteredOrders = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return orders.filter((order) => {
      const status =
        order.status?.toUpperCase() || "";

      const paymentStatus =
        order.paymentStatus?.toUpperCase() || "";

      const matchesSearch =
        !searchText ||
        order.orderId
          ?.toLowerCase()
          .includes(searchText) ||
        order.userEmail
          ?.toLowerCase()
          .includes(searchText) ||
        order.bike?.name
          ?.toLowerCase()
          .includes(searchText) ||
        order.bike?.brand
          ?.toLowerCase()
          .includes(searchText) ||
        order.address
          ?.toLowerCase()
          .includes(searchText) ||
        status
          .toLowerCase()
          .includes(searchText) ||
        paymentStatus
          .toLowerCase()
          .includes(searchText);

      const matchesStatus =
        statusFilter === "ALL" ||
        status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [orders, search, statusFilter]);

  // =========================================================
  // DELETE USER
  // =========================================================

  const deleteUser = (id) => {
    setConfirmState({
      open: true,

      title: "Delete User",

      message:
        "Are you sure you want to permanently delete this user?",

      onConfirm: async () => {
        setConfirmState((prev) => ({
          ...prev,
          open: false,
        }));

        const previousUsers = [...users];

        setPendingDelete({
          type: "user",
          id,
        });

        setUsers((prev) =>
          prev.filter((user) => user.id !== id)
        );

        try {
          await adminApi.delete(`/admin/users/${id}`);

          toast.success("User deleted successfully");
        } catch (error) {
          console.error("Delete user error:", error);

          setUsers(previousUsers);

          toast.error("Failed to delete user");
        } finally {
          setPendingDelete({
            type: "",
            id: null,
          });
        }
      },
    });
  };

  // =========================================================
  // DELETE DEALER
  // =========================================================

  const deleteDealer = (id) => {
    setConfirmState({
      open: true,

      title: "Delete Dealer",

      message:
        "Are you sure you want to permanently delete this dealer?",

      onConfirm: async () => {
        setConfirmState((prev) => ({
          ...prev,
          open: false,
        }));

        const previousDealers = [...dealers];

        setPendingDelete({
          type: "dealer",
          id,
        });

        setDealers((prev) =>
          prev.filter((dealer) => dealer.id !== id)
        );

        try {
          await adminApi.delete(
            `/admin/dealers/${id}`
          );

          toast.success(
            "Dealer deleted successfully"
          );
        } catch (error) {
          console.error(
            "Delete dealer error:",
            error
          );

          setDealers(previousDealers);

          toast.error("Failed to delete dealer");
        } finally {
          setPendingDelete({
            type: "",
            id: null,
          });
        }
      },
    });
  };

  // =========================================================
  // EDIT DEALER
  // =========================================================

  const editDealer = (dealer) => {
    setPromptState({
      open: true,

      title: "Edit Dealer",

      label: "Dealer Name",

      value: dealer.name || "",

      onConfirm: async (newValue) => {
        try {
          await adminApi.put(
            `/admin/dealers/${dealer.id}`,
            {
              ...dealer,
              name: newValue,
            }
          );

          toast.success(
            "Dealer updated successfully"
          );

          await fetchAllData();
        } catch (error) {
          console.error(
            "Edit dealer error:",
            error
          );

          toast.error("Failed to update dealer");
        }
      },
    });
  };

  // =========================================================
  // DELETE BIKE
  // =========================================================

  const deleteBike = (id) => {
    setConfirmState({
      open: true,

      title: "Delete Bike",

      message:
        "Are you sure you want to permanently delete this bike?",

      onConfirm: async () => {
        setConfirmState((prev) => ({
          ...prev,
          open: false,
        }));

        const previousBikes = [...bikes];

        setBikes((prev) =>
          prev.filter((bike) => bike.id !== id)
        );

        try {
          await adminApi.delete(
            `/admin/bikes/${id}`
          );

          toast.success("Bike deleted successfully");
        } catch (error) {
          console.error(
            "Delete bike error:",
            error
          );

          setBikes(previousBikes);

          toast.error("Failed to delete bike");
        }
      },
    });
  };

  // =========================================================
  // ADD BIKE
  // =========================================================

  const handleAddBike = async () => {
    if (
      !newBike.name.trim() ||
      !newBike.brand.trim() ||
      !newBike.price ||
      !newBike.category.trim() ||
      !newBike.imageUrl.trim()
    ) {
      toast.warning(
        "Please fill all required bike fields"
      );

      return;
    }

    if (
      Number.isNaN(Number(newBike.price)) ||
      Number(newBike.price) <= 0
    ) {
      toast.warning("Please enter a valid price");
      return;
    }

    try {
      await addBike({
        ...newBike,
        price: Number(newBike.price),
      });

      toast.success("Bike added successfully");

      setNewBike(initialBikeState);

      await fetchAllData();
    } catch (error) {
      console.error("Add bike error:", error);

      toast.error(
        error.response?.data?.message ||
          "Failed to add bike"
      );
    }
  };

  // =========================================================
  // UPDATE ORDER STATUS
  // =========================================================

  const updateOrderStatus = async (
    orderId,
    status
  ) => {
    if (!orderId || !status) {
      toast.error("Invalid order information");
      return;
    }

    try {
      setUpdatingOrderId(orderId);

      const response = await api.put(
        `/orders/${orderId}/status`,
        null,
        {
          params: {
            status,
          },
        }
      );

      const returnedStatus =
        response.data?.status || status;

      setOrders((prev) =>
        prev.map((order) =>
          order.orderId === orderId
            ? {
                ...order,
                status: returnedStatus,
              }
            : order
        )
      );

      if (
        selectedOrder?.orderId === orderId
      ) {
        setSelectedOrder((prev) => ({
          ...prev,
          status: returnedStatus,
        }));
      }

      toast.success(
        `Order marked as ${formatStatusLabel(
          returnedStatus
        )}`
      );
    } catch (error) {
      console.error(
        "Update order status error:",
        error
      );

      toast.error(
        error.response?.data?.message ||
          "Failed to update order status"
      );
    } finally {
      setUpdatingOrderId(null);
    }
  };

  // =========================================================
  // DELETE ORDER
  // =========================================================

  const deleteOrder = (order) => {
    setConfirmState({
      open: true,

      title: "Delete Order",

      message: `Permanently delete order ${
        order.orderId || ""
      }?`,

      onConfirm: async () => {
        setConfirmState((prev) => ({
          ...prev,
          open: false,
        }));

        setPendingDelete({
          type: "order",
          id: order.id,
        });

        try {
          await api.delete(
            `/orders/${order.id}`
          );

          setOrders((prev) =>
            prev.filter(
              (item) => item.id !== order.id
            )
          );

          if (
            selectedOrder?.id === order.id
          ) {
            setSelectedOrder(null);
          }

          toast.success(
            "Order deleted successfully"
          );
        } catch (error) {
          console.error(
            "Delete order error:",
            error
          );

          toast.error(
            error.response?.data?.message ||
              "Failed to delete order"
          );
        } finally {
          setPendingDelete({
            type: "",
            id: null,
          });
        }
      },
    });
  };

  // =========================================================
  // LOGOUT
  // =========================================================

  const handleLogout = () => {
    setConfirmState({
      open: true,

      title: "Logout",

      message:
        "Are you sure you want to logout from the admin panel?",

      onConfirm: () => {
        localStorage.removeItem("user");

        window.dispatchEvent(
          new Event("userChanged")
        );

        navigate("/login/admin");
      },
    });
  };

  // =========================================================
  // LOADING
  // =========================================================

  if (loading) {
    return (
      <div className="admin-layout">
        <main className="admin-main">
          <div className="admin-loading">
            <h2>
              Loading Admin Dashboard...
            </h2>
          </div>
        </main>
      </div>
    );
  }

  // =========================================================
  // JSX
  // =========================================================

  return (
    <div className="admin-layout">

      {/* ================================================= */}
      {/* SIDEBAR */}
      {/* ================================================= */}

      <aside className="admin-sidebar">

        <div className="sidebar-top">

          <h2>
            BikeVerse <span>ADMIN</span>
          </h2>

          <ul className="sidebar-nav">

            {[
              {
                key: "dashboard",
                label: "Dashboard",
              },
              {
                key: "orders",
                label: "Orders",
              },
              {
                key: "bikes",
                label: "Manage Bikes",
              },
              {
                key: "users",
                label: "Manage Users",
              },
              {
                key: "dealers",
                label: "Manage Dealers",
              },
              {
                key: "revenue",
                label: "Revenue",
              },
            ].map((item) => (
              <li
                key={item.key}
                className={
                  activeTab === item.key
                    ? "active"
                    : ""
                }
                onClick={() =>
                  setActiveTab(item.key)
                }
              >
                {item.label}
              </li>
            ))}

          </ul>

        </div>

        <button
          className="admin-logout-btn"
          onClick={handleLogout}
        >
          Logout
        </button>

      </aside>

      {/* ================================================= */}
      {/* MAIN */}
      {/* ================================================= */}

      <main className="admin-main">

        {/* ================================================= */}
        {/* DASHBOARD */}
        {/* ================================================= */}

        {activeTab === "dashboard" && (
          <>

            <div className="admin-section-header">

              <div>
                <h1>Dashboard Overview</h1>

                <p>
                  Monitor BikeVerse orders,
                  customers, dealers and revenue.
                </p>
              </div>

              <button
                className="refresh-btn"
                disabled={refreshing}
                onClick={() =>
                  fetchAllData(true)
                }
              >
                {refreshing
                  ? "Refreshing..."
                  : "Refresh"}
              </button>

            </div>

            {/* GENERAL STATS */}

            <div className="admin-stats-grid">

              <div className="admin-stat-card">
                <h3>Total Revenue</h3>

                <div className="stat-value">
                  {formatINR(totalRevenue)}
                </div>
              </div>

              <div className="admin-stat-card">
                <h3>Total Orders</h3>

                <div className="stat-value">
                  {orderCount}
                </div>
              </div>

              <div className="admin-stat-card">
                <h3>Paid Payments</h3>

                <div className="stat-value">
                  {paidCount}
                </div>
              </div>

              <div className="admin-stat-card">
                <h3>Total Bikes</h3>

                <div className="stat-value">
                  {bikes.length}
                </div>
              </div>

              <div className="admin-stat-card">
                <h3>Total Users</h3>

                <div className="stat-value">
                  {users.length}
                </div>
              </div>

              <div className="admin-stat-card">
                <h3>Total Dealers</h3>

                <div className="stat-value">
                  {dealers.length}
                </div>
              </div>

            </div>

            {/* ORDER STATUS STATS */}

            <div className="admin-stats-grid">

              <div className="admin-stat-card">
                <h3>Pending</h3>

                <div className="stat-value">
                  {pendingCount}
                </div>
              </div>

              <div className="admin-stat-card">
                <h3>Confirmed</h3>

                <div className="stat-value">
                  {confirmedCount}
                </div>
              </div>

              <div className="admin-stat-card">
                <h3>Processing</h3>

                <div className="stat-value">
                  {processingCount}
                </div>
              </div>

              <div className="admin-stat-card">
                <h3>Shipped</h3>

                <div className="stat-value">
                  {shippedCount}
                </div>
              </div>

              <div className="admin-stat-card">
                <h3>Out for Delivery</h3>

                <div className="stat-value">
                  {outForDeliveryCount}
                </div>
              </div>

              <div className="admin-stat-card">
                <h3>Delivered</h3>

                <div className="stat-value">
                  {deliveredCount}
                </div>
              </div>

              <div className="admin-stat-card">
                <h3>Cancelled / Rejected</h3>

                <div className="stat-value">
                  {cancelledCount}
                </div>
              </div>

            </div>

            {/* RECENT ORDERS */}

            <div className="recent-orders-section">

              <div className="admin-section-header">

                <div>
                  <h2>Recent Orders</h2>

                  <p>
                    Latest customer orders.
                  </p>
                </div>

                <button
                  onClick={() =>
                    setActiveTab("orders")
                  }
                >
                  View All Orders
                </button>

              </div>

              {recentOrders.length === 0 ? (
                <p>No recent orders found.</p>
              ) : (

                <div className="admin-table-wrapper">

                  <table className="admin-table">

                    <thead>
                      <tr>
                        <th>Order</th>
                        <th>Customer</th>
                        <th>Bike</th>
                        <th>Amount</th>
                        <th>Payment</th>
                        <th>Order Status</th>
                        <th>Date</th>
                      </tr>
                    </thead>

                    <tbody>

                      {recentOrders.map((order) => (
                        <tr key={order.id}>

                          <td>
                            {order.orderId}
                          </td>

                          <td>
                            {order.userEmail}
                          </td>

                          <td>
                            {order.bike?.name ||
                              "Bike unavailable"}
                          </td>

                          <td>
                            {formatINR(
                              order.amount
                            )}
                          </td>

                          <td>
                            <span
                              className={`status-badge ${
                                order.paymentStatus
                                  ?.toLowerCase() ||
                                ""
                              }`}
                            >
                              {order.paymentStatus ||
                                "PENDING"}
                            </span>
                          </td>

                          <td>
                            <span
                              className={`status-badge ${
                                order.status
                                  ?.toLowerCase() ||
                                ""
                              }`}
                            >
                              {formatStatusLabel(
                                order.status
                              )}
                            </span>
                          </td>

                          <td>
                            {formatDate(
                              order.createdAt
                            )}
                          </td>

                        </tr>
                      ))}

                    </tbody>

                  </table>

                </div>
              )}

            </div>

          </>
        )}

        {/* ================================================= */}
        {/* ORDERS */}
        {/* ================================================= */}

        {activeTab === "orders" && (
          <>

            <div className="admin-section-header">

              <div>
                <h1>
                  Order Management
                </h1>

                <p>
                  Manage the complete order
                  lifecycle.
                </p>
              </div>

              <button
                className="refresh-btn"
                disabled={refreshing}
                onClick={() =>
                  fetchAllData(true)
                }
              >
                {refreshing
                  ? "Refreshing..."
                  : "Refresh"}
              </button>

            </div>

            {/* SEARCH + FILTER */}

            <div className="order-toolbar">

              <input
                className="search-box"
                type="text"
                placeholder="Search order ID, email, bike, address..."
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
              />

              <select
                className="status-filter"
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(
                    e.target.value
                  )
                }
              >

                <option value="ALL">
                  All Orders
                </option>

                <option value="PENDING">
                  Pending
                </option>

                <option value="CONFIRMED">
                  Confirmed
                </option>

                <option value="PROCESSING">
                  Processing
                </option>

                <option value="SHIPPED">
                  Shipped
                </option>

                <option value="OUT_FOR_DELIVERY">
                  Out for Delivery
                </option>

                <option value="DELIVERED">
                  Delivered
                </option>

                <option value="CANCELLED">
                  Cancelled
                </option>

                <option value="REJECTED">
                  Rejected
                </option>

              </select>

            </div>

            {filteredOrders.length === 0 ? (
              <p>No orders found.</p>
            ) : (

              <div className="admin-table-wrapper">

                <table className="admin-table order-table">

                  <thead>
                    <tr>
                      <th>Bike</th>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Amount</th>
                      <th>Payment</th>
                      <th>Order Status</th>
                      <th>Date</th>
                      <th>Next Action</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>

                    {filteredOrders.map((order) => {

                      const nextStatuses =
                        getNextStatuses(
                          order.status
                        );

                      const isUpdating =
                        updatingOrderId ===
                        order.orderId;

                      return (
                        <tr key={order.id}>

                          {/* BIKE */}

                          <td>

                            <div className="admin-bike-cell">

                              <img
                                src={
                                  order.bike?.imageUrl ||
                                  "/bikes/default-bike.jpg"
                                }
                                alt={
                                  order.bike?.name ||
                                  "Bike"
                                }
                                onError={handleImageError}
                              />

                              <div>

                                <strong>
                                  {order.bike?.name ||
                                    "Bike unavailable"}
                                </strong>

                                <small>
                                  {order.bike?.brand ||
                                    ""}
                                </small>

                              </div>

                            </div>

                          </td>

                          {/* ORDER ID */}

                          <td>
                            {order.orderId}
                          </td>

                          {/* CUSTOMER */}

                          <td>
                            {order.userEmail}
                          </td>

                          {/* AMOUNT */}

                          <td>
                            {formatINR(
                              order.amount
                            )}
                          </td>

                          {/* PAYMENT STATUS */}

                          <td>

                            <span
                              className={`status-badge ${
                                order.paymentStatus
                                  ?.toLowerCase() ||
                                ""
                              }`}
                            >
                              {order.paymentStatus ||
                                "PENDING"}
                            </span>

                          </td>

                          {/* ORDER STATUS */}

                          <td>

                            <span
                              className={`status-badge ${
                                order.status
                                  ?.toLowerCase() ||
                                ""
                              }`}
                            >
                              {formatStatusLabel(
                                order.status
                              )}
                            </span>

                          </td>

                          {/* DATE */}

                          <td>
                            {formatDate(
                              order.createdAt
                            )}
                          </td>

                          {/* NEXT ACTION */}

                          <td>

                            {nextStatuses.length >
                            0 ? (

                              <select
                                value=""
                                disabled={
                                  isUpdating
                                }
                                onChange={(e) => {
                                  const value =
                                    e.target.value;

                                  if (value) {
                                    updateOrderStatus(
                                      order.orderId,
                                      value
                                    );
                                  }
                                }}
                              >
                                <option value="">
                                  {isUpdating
                                    ? "Updating..."
                                    : "Select action"}
                                </option>

                                {nextStatuses.map(
                                  (status) => (
                                    <option
                                      key={status}
                                      value={status}
                                    >
                                      {formatStatusLabel(
                                        status
                                      )}
                                    </option>
                                  )
                                )}

                              </select>

                            ) : (

                              <span>
                                Final Status
                              </span>

                            )}

                          </td>

                          {/* ACTIONS */}

                          <td>

                            <div className="order-admin-actions">

                              <button
                                className="view-btn"
                                onClick={() =>
                                  setSelectedOrder(
                                    order
                                  )
                                }
                              >
                                View
                              </button>

                              <button
                                className="delete-btn"
                                disabled={
                                  pendingDelete.type ===
                                    "order" &&
                                  pendingDelete.id ===
                                    order.id
                                }
                                onClick={() =>
                                  deleteOrder(order)
                                }
                              >
                                {pendingDelete.type ===
                                  "order" &&
                                pendingDelete.id ===
                                  order.id
                                  ? "Deleting..."
                                  : "Delete"}
                              </button>

                            </div>

                          </td>

                        </tr>
                      );
                    })}

                  </tbody>

                </table>

              </div>
            )}

          </>
        )}

        {/* ================================================= */}
        {/* BIKES */}
        {/* ================================================= */}

        {activeTab === "bikes" && (
          <>

            <div className="admin-section-header">

              <div>
                <h1>Manage Bikes</h1>

                <p>
                  Add and manage bikes in the
                  BikeVerse catalog.
                </p>
              </div>

            </div>

            <div className="add-bike-form">

              <h3>Add New Bike</h3>

              <input
                placeholder="Bike Name *"
                value={newBike.name}
                onChange={(e) =>
                  setNewBike({
                    ...newBike,
                    name: e.target.value,
                  })
                }
              />

              <input
                placeholder="Brand *"
                value={newBike.brand}
                onChange={(e) =>
                  setNewBike({
                    ...newBike,
                    brand: e.target.value,
                  })
                }
              />

              <input
                type="number"
                placeholder="Price *"
                value={newBike.price}
                onChange={(e) =>
                  setNewBike({
                    ...newBike,
                    price: e.target.value,
                  })
                }
              />

              <input
                placeholder="Category *"
                value={newBike.category}
                onChange={(e) =>
                  setNewBike({
                    ...newBike,
                    category:
                      e.target.value,
                  })
                }
              />

              <input
                placeholder="Image URL *"
                value={newBike.imageUrl}
                onChange={(e) =>
                  setNewBike({
                    ...newBike,
                    imageUrl:
                      e.target.value,
                  })
                }
              />

              <textarea
                placeholder="Description"
                value={newBike.description}
                onChange={(e) =>
                  setNewBike({
                    ...newBike,
                    description:
                      e.target.value,
                  })
                }
              />

              <textarea
                placeholder="Specs - Engine: 999cc, Mileage: 20kmpl"
                value={newBike.specs}
                onChange={(e) =>
                  setNewBike({
                    ...newBike,
                    specs: e.target.value,
                  })
                }
              />

              <button
                onClick={handleAddBike}
              >
                Add Bike
              </button>

            </div>

            <div className="bikes-container">

              {bikes.length > 0 ? (

                bikes.map((bike) => (

                  <div
                    key={bike.id}
                    className="bike-card"
                  >

                    <img
                      src={
                        bike.imageUrl ||
                        "/bikes/default-bike.jpg"
                      }
                      className="bike-image"
                      alt={bike.name || "Bike"}
                      onError={handleImageError}
                    />

                    <h2>{bike.name}</h2>

                    <p>
                      Brand: {bike.brand}
                    </p>

                    <p>
                      Category:{" "}
                      {bike.category}
                    </p>

                    <p>
                      Price:{" "}
                      {formatINR(
                        bike.price
                      )}
                    </p>

                    <div className="bike-actions">

                      <button
                        className="delete-btn"
                        onClick={() =>
                          deleteBike(
                            bike.id
                          )
                        }
                      >
                        Delete
                      </button>

                    </div>

                  </div>

                ))

              ) : (
                <p>No Bikes Found</p>
              )}

            </div>

          </>
        )}

        {/* ================================================= */}
        {/* USERS */}
        {/* ================================================= */}

        {activeTab === "users" && (
          <>

            <div className="admin-section-header">

              <div>

                <h1>
                  Manage Users ({users.length})
                </h1>

                <p>
                  Manage BikeVerse customer
                  accounts.
                </p>

              </div>

            </div>

            {users.length > 0 ? (

              <div className="user-grid">

                {users.map((user) => (

                  <div
                    key={user.id}
                    className="user-card"
                  >

                    <h3>
                      {user.name || "User"}
                    </h3>

                    <p>
                      {user.email}
                    </p>

                    <p>
                      Role:{" "}
                      {user.role || "USER"}
                    </p>

                    <button
                      className="delete-btn"
                      disabled={
                        pendingDelete.type ===
                          "user" &&
                        pendingDelete.id ===
                          user.id
                      }
                      onClick={() =>
                        deleteUser(
                          user.id
                        )
                      }
                    >
                      {pendingDelete.type ===
                        "user" &&
                      pendingDelete.id ===
                        user.id
                        ? "Deleting..."
                        : "Delete"}
                    </button>

                  </div>

                ))}

              </div>

            ) : (
              <p>No Users Found</p>
            )}

          </>
        )}

        {/* ================================================= */}
        {/* DEALERS */}
        {/* ================================================= */}

        {activeTab === "dealers" && (
          <>

            <div className="admin-section-header">

              <div>

                <h1>
                  Manage Dealers ({dealers.length})
                </h1>

                <p>
                  Manage registered dealer
                  accounts.
                </p>

              </div>

            </div>

            {dealers.length > 0 ? (

              <div className="dealer-grid">

                {dealers.map((dealer) => (

                  <div
                    key={dealer.id}
                    className="dealer-card"
                  >

                    <h3>
                      {dealer.name}
                    </h3>

                    <p>
                      {dealer.email}
                    </p>

                    <div className="dealer-actions">

                      <button
                        className="edit-btn"
                        onClick={() =>
                          editDealer(
                            dealer
                          )
                        }
                      >
                        Edit
                      </button>

                      <button
                        className="delete-btn"
                        disabled={
                          pendingDelete.type ===
                            "dealer" &&
                          pendingDelete.id ===
                            dealer.id
                        }
                        onClick={() =>
                          deleteDealer(
                            dealer.id
                          )
                        }
                      >
                        {pendingDelete.type ===
                          "dealer" &&
                        pendingDelete.id ===
                          dealer.id
                          ? "Deleting..."
                          : "Delete"}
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

        {/* ================================================= */}
        {/* REVENUE */}
        {/* ================================================= */}

        {activeTab === "revenue" && (
          <>

            <div className="admin-section-header">

              <div>

                <h1>
                  Sales & Revenue
                </h1>

                <p>
                  Financial overview of
                  BikeVerse orders.
                </p>

              </div>

            </div>

            <div className="admin-stats-grid">

              <div className="admin-stat-card">

                <h3>
                  Total Revenue
                </h3>

                <div className="stat-value">
                  {formatINR(
                    totalRevenue
                  )}
                </div>

              </div>

              <div className="admin-stat-card">

                <h3>
                  Paid Orders
                </h3>

                <div className="stat-value">
                  {paidOrders.length}
                </div>

              </div>

              <div className="admin-stat-card">

                <h3>
                  Delivered Orders
                </h3>

                <div className="stat-value">
                  {deliveredCount}
                </div>

              </div>

              <div className="admin-stat-card">

                <h3>
                  Cancelled / Rejected
                </h3>

                <div className="stat-value">
                  {cancelledCount}
                </div>

              </div>

            </div>

            <div className="revenue-card">

              <h2>
                Total Sales Revenue
              </h2>

              <div className="revenue-value">
                {formatINR(
                  totalRevenue
                )}
              </div>

              <p>
                Calculated from orders with a
                successful PAID payment status.
              </p>

            </div>

          </>
        )}

      </main>

      {/* ================================================= */}
      {/* ORDER DETAILS MODAL */}
      {/* ================================================= */}

      {selectedOrder && (

        <div
          className="modal-overlay"
          onClick={() =>
            setSelectedOrder(null)
          }
        >

          <div
            className="order-details-modal"
            onClick={(e) =>
              e.stopPropagation()
            }
          >

            <button
              className="modal-close-btn"
              onClick={() =>
                setSelectedOrder(null)
              }
            >
              ×
            </button>

            <h2>Order Details</h2>

            <img
              src={
                selectedOrder.bike?.imageUrl ||
                "/bikes/default-bike.jpg"
              }
              alt={
                selectedOrder.bike?.name ||
                "Bike"
              }
              className="order-details-image"
              onError={handleImageError}
            />

            <div className="order-detail-row">
              <strong>Order ID</strong>

              <span>
                {selectedOrder.orderId}
              </span>
            </div>

            <div className="order-detail-row">
              <strong>Customer</strong>

              <span>
                {selectedOrder.userEmail}
              </span>
            </div>

            <div className="order-detail-row">
              <strong>Bike</strong>

              <span>
                {selectedOrder.bike?.name ||
                  "Unavailable"}
              </span>
            </div>

            <div className="order-detail-row">
              <strong>Brand</strong>

              <span>
                {selectedOrder.bike?.brand ||
                  "-"}
              </span>
            </div>

            <div className="order-detail-row">
              <strong>Quantity</strong>

              <span>
                {selectedOrder.quantity || 1}
              </span>
            </div>

            <div className="order-detail-row">
              <strong>Amount</strong>

              <span>
                {formatINR(
                  selectedOrder.amount
                )}
              </span>
            </div>

            {/* PAYMENT STATUS */}

            <div className="order-detail-row">

              <strong>
                Payment Status
              </strong>

              <span
                className={`status-badge ${
                  selectedOrder.paymentStatus
                    ?.toLowerCase() ||
                  ""
                }`}
              >
                {selectedOrder.paymentStatus ||
                  "PENDING"}
              </span>

            </div>

            {/* ORDER STATUS */}

            <div className="order-detail-row">

              <strong>
                Order Status
              </strong>

              <span
                className={`status-badge ${
                  selectedOrder.status
                    ?.toLowerCase() ||
                  ""
                }`}
              >
                {formatStatusLabel(
                  selectedOrder.status
                )}
              </span>

            </div>

            <div className="order-detail-row">
              <strong>
                Payment ID
              </strong>

              <span>
                {selectedOrder.paymentId ||
                  "Not available"}
              </span>
            </div>

            <div className="order-detail-row">
              <strong>
                Payment Method
              </strong>

              <span>
                {selectedOrder.paymentMethod ||
                  "Not available"}
              </span>
            </div>

            <div className="order-detail-row">
              <strong>
                Delivery Address
              </strong>

              <span>
                {selectedOrder.address ||
                  "Not available"}
              </span>
            </div>

            <div className="order-detail-row">
              <strong>
                Ordered At
              </strong>

              <span>
                {formatDate(
                  selectedOrder.createdAt
                )}
              </span>
            </div>

            {/* MODAL ORDER ACTIONS */}

            <div className="modal-order-actions">

              {getNextStatuses(
                selectedOrder.status
              ).length > 0 ? (

                <select
                  value=""
                  disabled={
                    updatingOrderId ===
                    selectedOrder.orderId
                  }
                  onChange={(e) => {
                    const value =
                      e.target.value;

                    if (value) {
                      updateOrderStatus(
                        selectedOrder.orderId,
                        value
                      );
                    }
                  }}
                >

                  <option value="">
                    {updatingOrderId ===
                    selectedOrder.orderId
                      ? "Updating..."
                      : "Select next action"}
                  </option>

                  {getNextStatuses(
                    selectedOrder.status
                  ).map((status) => (

                    <option
                      key={status}
                      value={status}
                    >
                      {formatStatusLabel(
                        status
                      )}
                    </option>

                  ))}

                </select>

              ) : (

                <span className="final-status-message">
                  This order has reached a final
                  status.
                </span>

              )}

              <button
                className="delete-btn"
                disabled={
                  pendingDelete.type ===
                    "order" &&
                  pendingDelete.id ===
                    selectedOrder.id
                }
                onClick={() =>
                  deleteOrder(
                    selectedOrder
                  )
                }
              >
                {pendingDelete.type ===
                  "order" &&
                pendingDelete.id ===
                  selectedOrder.id
                  ? "Deleting..."
                  : "Delete Order"}
              </button>

            </div>

          </div>

        </div>

      )}

      {/* ================================================= */}
      {/* CONFIRM DIALOG */}
      {/* ================================================= */}

      <ConfirmDialog
        open={confirmState.open}
        title={confirmState.title}
        message={confirmState.message}
        confirmText="Confirm"
        cancelText="Cancel"
        onConfirm={
          confirmState.onConfirm
        }
        onCancel={() =>
          setConfirmState((prev) => ({
            ...prev,
            open: false,
          }))
        }
      />

      {/* ================================================= */}
      {/* PROMPT DIALOG */}
      {/* ================================================= */}

      <PromptDialog
        open={promptState.open}
        title={promptState.title}
        label={promptState.label}
        value={promptState.value}
        onChange={(value) =>
          setPromptState((prev) => ({
            ...prev,
            value,
          }))
        }
        placeholder="Enter dealer name"
        onConfirm={async () => {
          const value =
            promptState.value.trim();

          if (!value) {
            toast.warning(
              "Please enter a valid name"
            );

            return;
          }

          try {
            await promptState.onConfirm(
              value
            );

            setPromptState((prev) => ({
              ...prev,
              open: false,
            }));
          } catch (error) {
            console.error(error);
          }
        }}
        onCancel={() =>
          setPromptState((prev) => ({
            ...prev,
            open: false,
          }))
        }
      />

    </div>
  );
};

export default AdminDashboard;