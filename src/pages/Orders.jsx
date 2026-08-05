import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import api from "../services/api";
import { getImageUrl } from "../utils/urlHelpers";
import "../styles/Orders.css";

const Orders = () => {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // Remove
  const [removingOrderId, setRemovingOrderId] = useState(null);

  // Track
  const [trackingOrderId, setTrackingOrderId] = useState(null);

  // Cancel
  const [cancellingOrderId, setCancellingOrderId] = useState(null);

  // Cancellation modal
  const [cancelOrder, setCancelOrder] = useState(null);
  const [cancellationReason, setCancellationReason] = useState("");
  const [customReason, setCustomReason] = useState("");

  // =========================================================
  // GET CURRENT USER
  // =========================================================

  const getCurrentUser = () => {
    try {
      const storedUser = localStorage.getItem("user");

      if (!storedUser) {
        return null;
      }

      return JSON.parse(storedUser);
    } catch (error) {
      console.error("Invalid user data:", error);
      return null;
    }
  };

  // =========================================================
  // LOAD USER ORDERS
  // =========================================================

  const loadOrders = useCallback(async (showToast = false) => {
    const user = getCurrentUser();

    if (!user) {
      setOrders([]);
      setLoading(false);
      setError("Please login to view your orders.");
      return;
    }

    const email =
      typeof user.email === "string"
        ? user.email.trim().toLowerCase()
        : "";

    if (!email) {
      setOrders([]);
      setLoading(false);

      setError(
        "Your login information does not contain an email address. Please login again."
      );

      return;
    }

    try {
      if (showToast) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await api.get("/orders/user", {
        params: {
          email,
        },
      });

      const orderData = Array.isArray(response.data)
        ? response.data
        : [];

      const sortedOrders = [...orderData].sort((a, b) => {
        const dateA = a.createdAt
          ? new Date(a.createdAt).getTime()
          : 0;

        const dateB = b.createdAt
          ? new Date(b.createdAt).getTime()
          : 0;

        return dateB - dateA;
      });

      setOrders(sortedOrders);

      if (showToast) {
        toast.success("Orders refreshed");
      }
    } catch (error) {
      console.error("Unable to load orders:", error);

      setOrders([]);

      const backendMessage =
        error.response?.data?.message;

      if (error.response?.status === 400) {
        setError(
          backendMessage ||
            "Invalid request while loading your orders."
        );
      } else if (error.response?.status === 401) {
        setError(
          "Your session has expired. Please login again."
        );
      } else if (error.response?.status === 403) {
        setError(
          "You are not authorized to view these orders."
        );
      } else if (error.response?.status === 404) {
        setError("Orders service was not found.");
      } else if (error.response?.status >= 500) {
        setError(
          backendMessage ||
            "Server error while loading your orders."
        );
      } else {
        setError(
          backendMessage ||
            "Unable to load your orders."
        );
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // =========================================================
  // INITIAL LOAD
  // =========================================================

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  // =========================================================
  // FORMAT PRICE
  // =========================================================

  const formatPrice = (amount) => {
    const value = Number(amount);

    if (Number.isNaN(value)) {
      return "₹0";
    }

    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(value);
  };

  // =========================================================
  // FORMAT DATE
  // =========================================================

  const formatDate = (date) => {
    if (!date) {
      return "Not available";
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not available";
    }

    return parsedDate.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // =========================================================
  // STATUS HELPERS
  // =========================================================

  const getStatus = (status) => {
    return status?.toUpperCase() || "PENDING";
  };

  const getPaymentStatus = (paymentStatus) => {
    return paymentStatus?.toUpperCase() || "PENDING";
  };

  const formatStatus = (status) => {
    if (!status) {
      return "Pending";
    }

    return status
      .toLowerCase()
      .split("_")
      .map(
        (word) =>
          word.charAt(0).toUpperCase() +
          word.slice(1)
      )
      .join(" ");
  };

  // =========================================================
  // STATUS MESSAGE
  // =========================================================

  const getStatusMessage = (status) => {
    switch (getStatus(status)) {
      case "PENDING":
        return "Your order is waiting for confirmation.";

      case "CONFIRMED":
        return "Your order has been confirmed.";

      case "PROCESSING":
        return "Your bike is being prepared for shipment.";

      case "SHIPPED":
        return "Your bike has been shipped.";

      case "OUT_FOR_DELIVERY":
        return "Your bike is out for delivery.";

      case "DELIVERED":
        return "Your bike has been delivered successfully.";

      case "CANCELLED":
        return "This order has been cancelled.";

      case "REJECTED":
        return "This order has been rejected.";

      default:
        return "Your order status is being updated.";
    }
  };

  // =========================================================
  // DELIVERY TRACKER
  // =========================================================

  const deliverySteps = [
    {
      status: "CONFIRMED",
      label: "Confirmed",
      icon: "✓",
    },
    {
      status: "PROCESSING",
      label: "Processing",
      icon: "⚙",
    },
    {
      status: "SHIPPED",
      label: "Shipped",
      icon: "🚚",
    },
    {
      status: "OUT_FOR_DELIVERY",
      label: "Out for Delivery",
      icon: "📍",
    },
    {
      status: "DELIVERED",
      label: "Delivered",
      icon: "✓",
    },
  ];

  const getCurrentStepIndex = (status) => {
    const normalizedStatus = getStatus(status);

    return deliverySteps.findIndex(
      (step) => step.status === normalizedStatus
    );
  };

  // =========================================================
  // FINAL STATUS
  // =========================================================

  const isFinalStatus = (status) => {
    return [
      "DELIVERED",
      "CANCELLED",
      "REJECTED",
    ].includes(getStatus(status));
  };

  // =========================================================
  // CAN REMOVE
  // =========================================================

  const canRemoveOrder = (status) => {
    return [
      "DELIVERED",
      "CANCELLED",
      "REJECTED",
    ].includes(getStatus(status));
  };

  // =========================================================
  // CAN CANCEL
  // =========================================================

  const canCancelOrder = (status) => {
    return [
      "PENDING",
      "CONFIRMED",
      "PROCESSING",
    ].includes(getStatus(status));
  };

  // =========================================================
  // OPEN CANCEL MODAL
  // =========================================================

  const openCancelModal = (order) => {
    if (!order?.orderId) {
      toast.error("Order ID is unavailable.");
      return;
    }

    if (!canCancelOrder(order.status)) {
      toast.error(
        "This order can no longer be cancelled."
      );
      return;
    }

    setCancelOrder(order);
    setCancellationReason("");
    setCustomReason("");
  };

  // =========================================================
  // CLOSE CANCEL MODAL
  // =========================================================

  const closeCancelModal = () => {
    if (cancellingOrderId) {
      return;
    }

    setCancelOrder(null);
    setCancellationReason("");
    setCustomReason("");
  };

  // =========================================================
  // CANCEL ORDER
  // =========================================================

  const handleCancelOrder = async () => {
    if (!cancelOrder?.orderId) {
      toast.error("Order ID is unavailable.");
      return;
    }

    const user = getCurrentUser();

    if (!user) {
      toast.error("Please login again.");
      navigate("/login/user");
      return;
    }

    const email =
      typeof user.email === "string"
        ? user.email.trim().toLowerCase()
        : "";

    if (!email) {
      toast.error("User email is unavailable.");
      return;
    }

    let finalReason = cancellationReason;

    if (cancellationReason === "Other") {
      finalReason = customReason.trim();
    }

    if (!finalReason || !finalReason.trim()) {
      toast.error(
        "Please select a cancellation reason."
      );
      return;
    }

    try {
      setCancellingOrderId(cancelOrder.orderId);

      const response = await api.put(
        `/orders/${cancelOrder.orderId}/cancel`,
        {
          email,
          reason: finalReason.trim(),
        }
      );

      const cancelledOrderId =
        cancelOrder.orderId;

      // Update selected order immediately.
      setOrders((currentOrders) =>
        currentOrders.map((currentOrder) =>
          currentOrder.orderId === cancelledOrderId
            ? {
                ...currentOrder,

                status:
                  response.data?.status ||
                  "CANCELLED",

                cancellationReason:
                  response.data?.cancellationReason ||
                  finalReason.trim(),

                paymentStatus:
                  response.data?.paymentStatus ||
                  currentOrder.paymentStatus,
              }
            : currentOrder
        )
      );

      toast.success(
        response.data?.message ||
          "Order cancelled successfully."
      );

      setCancelOrder(null);
      setCancellationReason("");
      setCustomReason("");
    } catch (error) {
      console.error(
        "Unable to cancel order:",
        error
      );

      const backendMessage =
        error.response?.data?.message;

      if (error.response?.status === 400) {
        toast.error(
          backendMessage ||
            "This order cannot be cancelled."
        );
      } else if (error.response?.status === 401) {
        toast.error(
          "Your session has expired. Please login again."
        );
      } else if (error.response?.status === 403) {
        toast.error(
          backendMessage ||
            "You are not allowed to cancel this order."
        );
      } else if (error.response?.status === 404) {
        toast.error(
          backendMessage ||
            "Order not found."
        );
      } else {
        toast.error(
          backendMessage ||
            "Unable to cancel order. Please try again."
        );
      }
    } finally {
      setCancellingOrderId(null);
    }
  };

  // =========================================================
  // REMOVE ORDER
  // =========================================================

  const handleRemoveOrder = async (order) => {
    const user = getCurrentUser();

    if (!user) {
      toast.error("Please login again.");
      navigate("/login/user");
      return;
    }

    const email =
      typeof user.email === "string"
        ? user.email.trim().toLowerCase()
        : "";

    if (!email) {
      toast.error("User email is unavailable.");
      return;
    }

    if (!order?.orderId) {
      toast.error("Order ID is unavailable.");
      return;
    }

    const status = getStatus(order.status);

    if (!canRemoveOrder(status)) {
      toast.error(
        "This order cannot be removed while it is active."
      );
      return;
    }

    const bikeName =
      order.bike?.name || "this order";

    const confirmed = window.confirm(
      `Remove ${bikeName} from My Orders?\n\n` +
        "This only removes the order from your order history. " +
        "The transaction will remain stored in BikeVerse."
    );

    if (!confirmed) {
      return;
    }

    try {
      setRemovingOrderId(order.orderId);

      const response = await api.put(
        `/orders/${order.orderId}/archive`,
        null,
        {
          params: {
            email,
          },
        }
      );

      setOrders((currentOrders) =>
        currentOrders.filter(
          (currentOrder) =>
            currentOrder.orderId !== order.orderId
        )
      );

      toast.success(
        response.data?.message ||
          "Order removed from My Orders successfully."
      );
    } catch (error) {
      console.error(
        "Unable to remove order:",
        error
      );

      const backendMessage =
        error.response?.data?.message;

      if (error.response?.status === 400) {
        toast.error(
          backendMessage ||
            "This order cannot be removed."
        );
      } else if (error.response?.status === 403) {
        toast.error(
          backendMessage ||
            "You are not allowed to remove this order."
        );
      } else if (error.response?.status === 404) {
        toast.error(
          backendMessage ||
            "Order not found."
        );
      } else {
        toast.error(
          backendMessage ||
            "Unable to remove order."
        );
      }
    } finally {
      setRemovingOrderId(null);
    }
  };

  // =========================================================
  // TRACK SINGLE ORDER
  // =========================================================

  const handleTrackOrder = async (order) => {
    if (!order?.orderId) {
      toast.error("Order ID is unavailable.");
      return;
    }

    try {
      setTrackingOrderId(order.orderId);

      const response = await api.get(
        `/orders/${order.orderId}`
      );

      const updatedOrder = response.data;

      if (!updatedOrder) {
        toast.error(
          "Unable to retrieve latest order status."
        );
        return;
      }

      setOrders((currentOrders) =>
        currentOrders.map((currentOrder) =>
          currentOrder.orderId === order.orderId
            ? {
                ...currentOrder,
                ...updatedOrder,

                bike:
                  updatedOrder.bike ??
                  currentOrder.bike,
              }
            : currentOrder
        )
      );

      const oldStatus =
        getStatus(order.status);

      const newStatus =
        getStatus(updatedOrder.status);

      if (oldStatus !== newStatus) {
        toast.success(
          `Order updated: ${formatStatus(newStatus)}`
        );
      } else {
        toast.info(
          `Your order is currently ${formatStatus(newStatus)}.`
        );
      }
    } catch (error) {
      console.error(
        "Unable to track order:",
        error
      );

      const message =
        error.response?.data?.message ||
        "Unable to get the latest order status.";

      if (error.response?.status === 404) {
        toast.error("Order not found.");
      } else if (error.response?.status === 401) {
        toast.error(
          "Your session has expired. Please login again."
        );
      } else {
        toast.error(message);
      }
    } finally {
      setTrackingOrderId(null);
    }
  };

  // =========================================================
  // REFRESH
  // =========================================================

  const handleRefresh = async () => {
    await loadOrders(true);
  };

  // =========================================================
  // LOADING
  // =========================================================

  if (loading) {
    return (
      <div className="orders-page">
        <div className="orders1-container">
          <div className="orders-loading">
            <div className="orders-spinner"></div>

            <h2>Loading your orders...</h2>

            <p>
              Please wait while we fetch your latest orders.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================
  // ERROR
  // =========================================================

  if (error && orders.length === 0) {
    return (
      <div className="orders-page">
        <div className="orders1-container">
          <div className="orders-empty-state">
            <div className="empty-icon">
              📦
            </div>

            <h2>Unable to Load Orders</h2>

            <p>{error}</p>

            <div className="orders-empty-actions">
              <button
                className="orders-primary-btn"
                onClick={() =>
                  navigate("/login/user")
                }
              >
                Login Again
              </button>

              <button
                className="orders-secondary-btn"
                onClick={() =>
                  loadOrders()
                }
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================
  // UI
  // =========================================================

  return (
    <>
      <div className="orders-page">
        <div className="orders1-container">

          {/* HEADER */}

          <div className="orders-page-header">
            <div>
              <h1 className="orders-title">
                My Orders
              </h1>

              <p className="orders-subtitle">
                Track your BikeVerse orders and delivery
                progress.
              </p>
            </div>

            <button
              className="orders-refresh-btn"
              disabled={refreshing}
              onClick={handleRefresh}
            >
              {refreshing
                ? "Refreshing..."
                : "Refresh Orders"}
            </button>
          </div>

          {/* EMPTY */}

          {orders.length === 0 ? (
            <div className="orders-empty-state">
              <div className="empty-icon">
                🏍️
              </div>

              <h2>No Orders Yet</h2>

              <p>
                You haven't purchased a bike yet.
                Explore BikeVerse and find your next ride.
              </p>

              <button
                className="orders-primary-btn"
                onClick={() =>
                  navigate("/categories")
                }
              >
                Explore Bikes
              </button>
            </div>
          ) : (
            <>
              <div className="orders-summary">
                <strong>{orders.length}</strong>

                <span>
                  {orders.length === 1
                    ? " Order"
                    : " Orders"}
                </span>
              </div>

              <div className="orders-grid">
                {orders.map((order) => {
                  const status =
                    getStatus(order.status);

                  const paymentStatus =
                    getPaymentStatus(
                      order.paymentStatus
                    );

                  const finalStatus =
                    isFinalStatus(status);

                  const removable =
                    canRemoveOrder(status);

                  const cancellable =
                    canCancelOrder(status);

                  const isRemoving =
                    removingOrderId ===
                    order.orderId;

                  const isTracking =
                    trackingOrderId ===
                    order.orderId;

                  const isCancelling =
                    cancellingOrderId ===
                    order.orderId;

                  return (
                    <div
                      key={
                        order.orderId ||
                        order.id
                      }
                      className="order1-card"
                    >
                      {/* IMAGE */}

                      <div className="order-image-wrapper">
                        <img
                          src={getImageUrl(
                            order.bike?.imageUrl
                          )}
                          className="bike-image"
                          alt={
                            order.bike?.name ||
                            "Bike"
                          }
                          onError={(event) => {
                            event.currentTarget.onerror =
                              null;

                            event.currentTarget.src =
                              "/placeholder-bike.png";
                          }}
                        />

                        <span
                          className={`order-status-badge ${status.toLowerCase()}`}
                        >
                          {formatStatus(status)}
                        </span>
                      </div>

                      {/* CONTENT */}

                      <div className="order-card-content">

                        <h2 className="order-bike-name">
                          {order.bike?.name ||
                            "Bike"}
                        </h2>

                        {order.bike?.brand && (
                          <p className="order-brand">
                            {order.bike.brand}
                          </p>
                        )}

                        <div className="order-price">
                          {formatPrice(
                            order.amount
                          )}
                        </div>

                        <p className="order-quantity">
                          Quantity:{" "}
                          <strong>
                            {order.quantity || 1}
                          </strong>
                        </p>

                        <div className="order-info-row">
                          <span>Order ID</span>

                          <strong
                            title={order.orderId}
                          >
                            {order.orderId ||
                              "Not available"}
                          </strong>
                        </div>

                        <div className="order-info-row">
                          <span>Ordered On</span>

                          <strong>
                            {formatDate(
                              order.createdAt
                            )}
                          </strong>
                        </div>

                        <div className="order-info-row">
                          <span>
                            Payment Status
                          </span>

                          <strong
                            className={`payment-status ${paymentStatus.toLowerCase()}`}
                          >
                            {formatStatus(
                              paymentStatus
                            )}
                          </strong>
                        </div>

                        <div className="order-info-row">
                          <span>
                            Order Status
                          </span>

                          <strong
                            className={`order-text-status ${status.toLowerCase()}`}
                          >
                            {formatStatus(
                              status
                            )}
                          </strong>
                        </div>

                        {order.paymentMethod && (
                          <div className="order-info-row">
                            <span>
                              Payment Method
                            </span>

                            <strong>
                              {order.paymentMethod}
                            </strong>
                          </div>
                        )}

                        {order.paymentId && (
                          <div className="order-info-row">
                            <span>
                              Payment ID
                            </span>

                            <strong
                              title={
                                order.paymentId
                              }
                            >
                              {order.paymentId}
                            </strong>
                          </div>
                        )}

                        {order.address && (
                          <div className="order-address">
                            <span>
                              Delivery Address
                            </span>

                            <p>
                              {order.address}
                            </p>
                          </div>
                        )}

                        {/* CANCELLATION REASON */}

                        {status === "CANCELLED" &&
                          order.cancellationReason && (
                            <div className="order-cancellation-reason">
                              <span>
                                Cancellation Reason
                              </span>

                              <p>
                                {
                                  order.cancellationReason
                                }
                              </p>
                            </div>
                          )}

                        <div className="order-status-message">
                          {getStatusMessage(
                            status
                          )}
                        </div>

                        {/* DELIVERY TRACKER */}

                        {![
                          "PENDING",
                          "CANCELLED",
                          "REJECTED",
                        ].includes(status) && (
                          <div className="delivery-tracker">
                            {deliverySteps.map(
                              (step, index) => {
                                const currentStepIndex =
                                  getCurrentStepIndex(
                                    status
                                  );

                                const completed =
                                  index <
                                  currentStepIndex;

                                const active =
                                  index ===
                                  currentStepIndex;

                                const delivered =
                                  status ===
                                  "DELIVERED";

                                return (
                                  <div
                                    key={
                                      step.status
                                    }
                                    className={`delivery-step ${
                                      completed ||
                                      delivered
                                        ? "completed"
                                        : ""
                                    } ${
                                      active
                                        ? "active"
                                        : ""
                                    }`}
                                  >
                                    {index !== 0 && (
                                      <div
                                        className={`delivery-line ${
                                          index <=
                                          currentStepIndex
                                            ? "completed"
                                            : ""
                                        }`}
                                      />
                                    )}

                                    <div className="delivery-step-circle">
                                      {completed ||
                                      delivered
                                        ? "✓"
                                        : step.icon}
                                    </div>

                                    <div className="delivery-step-label">
                                      {step.label}
                                    </div>
                                  </div>
                                );
                              }
                            )}
                          </div>
                        )}

                        {/* ACTIONS */}

                        <div className="order-actions">

                          {order.bike?.id && (
                            <button
                              className="orders-secondary-btn"
                              disabled={
                                isRemoving ||
                                isCancelling
                              }
                              onClick={() =>
                                navigate(
                                  `/bike/${order.bike.id}`
                                )
                              }
                            >
                              View Bike
                            </button>
                          )}

                          {/* CANCEL */}

                          {cancellable && (
                            <button
                              className="orders-cancel-btn"
                              disabled={
                                isCancelling ||
                                isRemoving ||
                                isTracking
                              }
                              onClick={() =>
                                openCancelModal(
                                  order
                                )
                              }
                            >
                              {isCancelling
                                ? "Cancelling..."
                                : "Cancel Order"}
                            </button>
                          )}

                          {/* TRACK */}

                          {!finalStatus && (
                            <button
                              className="orders-primary-btn"
                              disabled={
                                isTracking ||
                                isRemoving ||
                                isCancelling
                              }
                              onClick={() =>
                                handleTrackOrder(
                                  order
                                )
                              }
                            >
                              {isTracking
                                ? "Tracking..."
                                : "Track Order"}
                            </button>
                          )}

                          {/* REMOVE */}

                          {removable && (
                            <button
                              className="orders-remove-btn"
                              disabled={
                                isRemoving
                              }
                              onClick={() =>
                                handleRemoveOrder(
                                  order
                                )
                              }
                            >
                              {isRemoving
                                ? "Removing..."
                                : "Remove Order"}
                            </button>
                          )}

                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>

      {/* =====================================================
          CANCEL ORDER MODAL
          ===================================================== */}

      {cancelOrder && (
        <div
          className="cancel-modal-overlay"
          onMouseDown={(event) => {
            if (
              event.target ===
              event.currentTarget
            ) {
              closeCancelModal();
            }
          }}
        >
          <div
            className="cancel-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-order-title"
          >
            <div className="cancel-modal-header">
              <div>
                <h2 id="cancel-order-title">
                  Cancel Order
                </h2>

                <p>
                  {cancelOrder.bike?.name ||
                    "Bike Order"}
                </p>
              </div>

              <button
                type="button"
                className="cancel-modal-close"
                disabled={
                  cancellingOrderId ===
                  cancelOrder.orderId
                }
                onClick={
                  closeCancelModal
                }
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <div className="cancel-modal-warning">
              Once cancelled, this order cannot be
              restored.
            </div>

            <p className="cancel-modal-question">
              Why would you like to cancel this order?
            </p>

            <div className="cancel-reasons">

              {[
                "Ordered by mistake",
                "Changed my mind",
                "Found another bike",
                "Delivery taking too long",
                "Other",
              ].map((reason) => (
                <label
                  key={reason}
                  className={`cancel-reason-option ${
                    cancellationReason ===
                    reason
                      ? "selected"
                      : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="cancellationReason"
                    value={reason}
                    checked={
                      cancellationReason ===
                      reason
                    }
                    disabled={
                      cancellingOrderId ===
                      cancelOrder.orderId
                    }
                    onChange={(event) => {
                      setCancellationReason(
                        event.target.value
                      );

                      if (
                        event.target.value !==
                        "Other"
                      ) {
                        setCustomReason("");
                      }
                    }}
                  />

                  <span>{reason}</span>
                </label>
              ))}

            </div>

            {cancellationReason ===
              "Other" && (
              <div className="custom-reason-wrapper">
                <label
                  htmlFor="customCancellationReason"
                >
                  Cancellation reason
                </label>

                <textarea
                  id="customCancellationReason"
                  value={customReason}
                  maxLength={500}
                  disabled={
                    cancellingOrderId ===
                    cancelOrder.orderId
                  }
                  placeholder="Tell us why you are cancelling this order..."
                  onChange={(event) =>
                    setCustomReason(
                      event.target.value
                    )
                  }
                />

                <div className="custom-reason-count">
                  {customReason.length}/500
                </div>
              </div>
            )}

            <div className="cancel-modal-actions">
              <button
                type="button"
                className="cancel-keep-btn"
                disabled={
                  cancellingOrderId ===
                  cancelOrder.orderId
                }
                onClick={
                  closeCancelModal
                }
              >
                Keep Order
              </button>

              <button
                type="button"
                className="cancel-confirm-btn"
                disabled={
                  cancellingOrderId ===
                    cancelOrder.orderId ||
                  !cancellationReason ||
                  (cancellationReason ===
                    "Other" &&
                    !customReason.trim())
                }
                onClick={
                  handleCancelOrder
                }
              >
                {cancellingOrderId ===
                cancelOrder.orderId
                  ? "Cancelling..."
                  : "Confirm Cancellation"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Orders;