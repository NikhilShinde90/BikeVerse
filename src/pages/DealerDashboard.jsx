import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import ConfirmDialog from "../components/ConfirmDialog";
import DealerAnalytics from "../components/dealer/DealerAnalytics";

import {
  getDealerBikes,
  addBike,
  deleteBike,
  uploadImage,
  updateBike,
} from "../services/bikeService";

import "../styles/DealerDashboard.css";

const emptyBike = {
  name: "",
  brand: "",
  price: "",
  category: "",
  imageUrl: "",
  dealerName: "",
  comingSoon: false,
  description: "",
  specs: "",
  stockQuantity: "",

  rangeKm: "",
  batteryCapacity: "",
  chargingTime: "",
  topSpeed: "",

  groundClearance: "",
  fuelCapacity: "",
  weight: "",
};

const DealerDashboard = () => {
  const navigate = useNavigate();

  const [dealer, setDealer] = useState(null);
  const [bikes, setBikes] = useState([]);

  const [editingId, setEditingId] = useState(null);
  const [activeTab, setActiveTab] = useState("dashboard");

  const [bike, setBike] = useState({ ...emptyBike });
  const [preview, setPreview] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [confirmState, setConfirmState] = useState({
    open: false,
    title: "",
    message: "",
    onConfirm: null,
  });

  /* =========================================================
     LOAD DEALER
  ========================================================= */

  useEffect(() => {
    const storedDealer = localStorage.getItem("dealer");

    if (!storedDealer) {
      navigate("/login/dealer");
      return;
    }

    try {
      const parsedDealer = JSON.parse(storedDealer);

      setDealer(parsedDealer);
    } catch (error) {
      console.error("Invalid dealer data:", error);

      localStorage.removeItem("dealer");

      navigate("/login/dealer");
    }
  }, [navigate]);

  /* =========================================================
     LOAD DEALER BIKES
  ========================================================= */

  const fetchBikes = useCallback(async () => {
    if (!dealer?.email) return;
    try {
      setLoading(true);

      const data = await getDealerBikes(dealer.email);

      setBikes(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error loading bikes:", error);

      toast.error("Failed to load motorcycles");

      setBikes([]);
    } finally {
      setLoading(false);
    }
  }, [dealer?.email]);

  useEffect(() => {
    if (!dealer?.email) return;

    fetchBikes();
  }, [dealer, fetchBikes]);

  /* =========================================================
     IMAGE URL
  ========================================================= */

  const resolveImageUrl = (imageUrl) => {
    if (!imageUrl || typeof imageUrl !== "string") {
      return "";
    }

    if (
      imageUrl.startsWith("http://") ||
      imageUrl.startsWith("https://") ||
      imageUrl.startsWith("data:")
    ) {
      return imageUrl;
    }

    const apiBase = (
      import.meta.env.VITE_API_BASE_URL ||
      "http://localhost:8081/api"
    ).replace(/\/api\/?$/, "");

    const path = imageUrl.startsWith("/")
      ? imageUrl
      : `/${imageUrl}`;

    return `${apiBase}${path}`;
  };

  /* =========================================================
     STOCK STATUS
  ========================================================= */

  const getStockStatus = (quantity) => {
    const stock = Number(quantity) || 0;

    if (stock <= 0) {
      return "OUT_OF_STOCK";
    }

    if (stock <= 5) {
      return "LOW_STOCK";
    }

    return "IN_STOCK";
  };

  const getStockClass = (quantity) => {
    const status = getStockStatus(quantity);

    if (status === "OUT_OF_STOCK") {
      return "stock-out";
    }

    if (status === "LOW_STOCK") {
      return "stock-low";
    }

    return "stock-in";
  };

  const getStockText = (quantity) => {
    const status = getStockStatus(quantity);

    if (status === "OUT_OF_STOCK") {
      return "Out of Stock";
    }

    if (status === "LOW_STOCK") {
      return "Low Stock";
    }

    return "In Stock";
  };

  /* =========================================================
     RESET FORM
  ========================================================= */

  const resetForm = () => {
    setBike({ ...emptyBike });

    setPreview("");

    setEditingId(null);
  };

  /* =========================================================
     HANDLE INPUT
  ========================================================= */

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setBike((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  /* =========================================================
     IMAGE UPLOAD
  ========================================================= */

  const handleImage = async (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.warning("Please select an image file");
      return;
    }

    setPreview(URL.createObjectURL(file));

    try {
      const url = await uploadImage(file);

      setBike((prev) => ({
        ...prev,
        imageUrl: url,
      }));

      toast.success("Image uploaded");
    } catch (error) {
      console.error("Image upload error:", error);

      toast.error("Image upload failed");

      setPreview("");
    }
  };

  /* =========================================================
     VALIDATION
  ========================================================= */

  const validateBike = () => {
    if (!bike.name.trim()) {
      toast.warning("Bike name is required");
      return false;
    }

    if (!bike.brand.trim()) {
      toast.warning("Brand is required");
      return false;
    }

    if (!bike.price || Number(bike.price) < 0) {
      toast.warning("Valid price is required");
      return false;
    }

    if (!bike.category) {
      toast.warning("Category is required");
      return false;
    }

    if (!bike.imageUrl) {
      toast.warning("Bike image is required");
      return false;
    }

    if (
      bike.stockQuantity !== "" &&
      Number(bike.stockQuantity) < 0
    ) {
      toast.warning("Stock cannot be negative");
      return false;
    }

    return true;
  };

  /* =========================================================
     ADD / UPDATE BIKE
  ========================================================= */

  const handleSubmit = async (e) => {
    e?.preventDefault();

    if (!dealer) return;

    if (!validateBike()) return;

    const bikeData = {
      name: bike.name.trim(),
      brand: bike.brand.trim(),
      price: Number(bike.price),
      category: bike.category,
      imageUrl: bike.imageUrl,
      dealerName: dealer.email,

      comingSoon: Boolean(bike.comingSoon),

      description: bike.description?.trim() || "",
      specs: bike.specs?.trim() || "",

      stockQuantity:
        bike.stockQuantity === ""
          ? 0
          : Number(bike.stockQuantity),

      rangeKm:
        bike.rangeKm === ""
          ? null
          : Number(bike.rangeKm),

      batteryCapacity:
        bike.batteryCapacity || null,

      chargingTime:
        bike.chargingTime || null,

      topSpeed:
        bike.topSpeed === ""
          ? null
          : Number(bike.topSpeed),

      groundClearance:
        bike.groundClearance === ""
          ? null
          : Number(bike.groundClearance),

      fuelCapacity:
        bike.fuelCapacity === ""
          ? null
          : Number(bike.fuelCapacity),

      weight:
        bike.weight === ""
          ? null
          : Number(bike.weight),
    };

    try {
      setSaving(true);

      if (editingId) {
        const updated = await updateBike(
          editingId,
          bikeData
        );

        setBikes((prev) =>
          prev.map((item) =>
            item.id === editingId
              ? updated
              : item
          )
        );

        toast.success(
          "Motorcycle updated successfully"
        );
      } else {
        const created = await addBike(bikeData);

        setBikes((prev) => [
          created,
          ...prev,
        ]);

        toast.success(
          "Motorcycle added successfully"
        );
      }

      resetForm();

      setActiveTab("bikes");
    } catch (error) {
      console.error("Save bike error:", error);

      toast.error(
        error.response?.data?.message ||
          "Failed to save motorcycle"
      );
    } finally {
      setSaving(false);
    }
  };

  /* =========================================================
     EDIT BIKE
  ========================================================= */

  const handleEdit = (selectedBike) => {
    setEditingId(selectedBike.id);

    setBike({
      name: selectedBike.name || "",
      brand: selectedBike.brand || "",
      price: selectedBike.price ?? "",
      category: selectedBike.category || "",
      imageUrl: selectedBike.imageUrl || "",
      dealerName:
        selectedBike.dealerName || "",
      comingSoon:
        Boolean(selectedBike.comingSoon),

      description:
        selectedBike.description || "",

      specs:
        selectedBike.specs || "",

      stockQuantity:
        selectedBike.stockQuantity ?? "",

      rangeKm:
        selectedBike.rangeKm ?? "",

      batteryCapacity:
        selectedBike.batteryCapacity || "",

      chargingTime:
        selectedBike.chargingTime || "",

      topSpeed:
        selectedBike.topSpeed ?? "",

      groundClearance:
        selectedBike.groundClearance ?? "",

      fuelCapacity:
        selectedBike.fuelCapacity ?? "",

      weight:
        selectedBike.weight ?? "",
    });

    setPreview(
      resolveImageUrl(selectedBike.imageUrl)
    );

    setActiveTab("bikes");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  /* =========================================================
     DELETE BIKE
  ========================================================= */

  const handleDelete = (id) => {
    setConfirmState({
      open: true,

      title: "Delete Motorcycle",

      message:
        "Are you sure you want to delete this motorcycle? This action cannot be undone.",

      onConfirm: async () => {
        try {
          await deleteBike(id);

          setBikes((prev) =>
            prev.filter(
              (item) => item.id !== id
            )
          );

          toast.success(
            "Motorcycle deleted successfully"
          );
        } catch (error) {
          console.error(
            "Delete bike error:",
            error
          );

          toast.error(
            error.response?.data?.message ||
              "Failed to delete motorcycle"
          );
        } finally {
          setConfirmState({
            open: false,
            title: "",
            message: "",
            onConfirm: null,
          });
        }
      },
    });
  };

  /* =========================================================
     LOGOUT
  ========================================================= */

  const handleLogout = () => {
    localStorage.removeItem("dealer");

    navigate("/login/dealer");
  };

  /* =========================================================
     STATISTICS
  ========================================================= */

  const totalModels = bikes.length;

  const totalStock = bikes.reduce(
    (sum, item) =>
      sum + (Number(item.stockQuantity) || 0),
    0
  );

  const inStockCount = bikes.filter(
    (item) =>
      Number(item.stockQuantity) > 0
  ).length;

  const lowStockCount = bikes.filter(
    (item) => {
      const stock =
        Number(item.stockQuantity) || 0;

      return stock > 0 && stock <= 5;
    }
  ).length;

  const outOfStockCount = bikes.filter(
    (item) =>
      (Number(item.stockQuantity) || 0) <= 0
  ).length;

  /* =========================================================
     LOADING
  ========================================================= */

  if (!dealer) {
    return null;
  }

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="dashboard-spinner"></div>

        <p>
          Loading dealer dashboard...
        </p>
      </div>
    );
  }

  /* =========================================================
     JSX
  ========================================================= */

  return (
    <div className="dashboard">

      {/* =====================================================
          SIDEBAR
      ===================================================== */}

      <aside className="sidebar">

        <div className="sidebar-brand">
          <span>BIKE</span>
          <strong>VERSE</strong>
        </div>

        <div className="dealer-sidebar-label">
          DEALER PANEL
        </div>

        <nav className="sidebar-nav">

          <button
            className={
              activeTab === "dashboard"
                ? "sidebar-link active"
                : "sidebar-link"
            }
            onClick={() => {
              setActiveTab("dashboard");
              resetForm();
            }}
          >
            <span>⌂</span>
            Dashboard
          </button>

          <button
            className={
              activeTab === "bikes"
                ? "sidebar-link active"
                : "sidebar-link"
            }
            onClick={() =>
              setActiveTab("bikes")
            }
          >
            <span>🏍</span>
            My Bikes
          </button>

          <button
            className={
              activeTab === "orders"
                ? "sidebar-link active"
                : "sidebar-link"
            }
            onClick={() =>
              setActiveTab("orders")
            }
          >
            <span>▣</span>
            Orders
          </button>

        </nav>

        <div className="sidebar-bottom">

          <div className="dealer-user">

            <div className="dealer-avatar">
              {(
                dealer.name ||
                dealer.email ||
                "D"
              )
                .charAt(0)
                .toUpperCase()}
            </div>

            <div>
              <strong>
                {dealer.name || "Dealer"}
              </strong>

              <small>
                {dealer.email}
              </small>
            </div>

          </div>

          <button
            className="logout-btn"
            onClick={handleLogout}
          >
            Logout
          </button>

        </div>

      </aside>


      {/* =====================================================
          MAIN
      ===================================================== */}

      <main className="main">

        {/* ===================================================
            HEADER
        =================================================== */}

        <header className="dashboard-header">

          <div>

            <span className="dashboard-eyebrow">
              DEALER DASHBOARD
            </span>

            <h1>
              {activeTab === "dashboard" &&
                "Dashboard"}

              {activeTab === "bikes" &&
                "My Motorcycles"}

              {activeTab === "orders" &&
                "Orders"}
            </h1>

            <p className="dashboard-subtitle">

              {activeTab === "dashboard" &&
                "Manage your motorcycle inventory and dealer activity."}

              {activeTab === "bikes" &&
                "Add, edit and manage your motorcycle inventory."}

              {activeTab === "orders" &&
                "Track and manage customer orders."}

            </p>

          </div>


          {activeTab === "bikes" && (

            <button
              className="primary-action"
              onClick={resetForm}
            >
              + Add New Bike
            </button>

          )}

        </header>


        {/* ===================================================
            DASHBOARD
        =================================================== */}

        {activeTab === "dashboard" && (
          <>

            {/* Welcome */}

            <section className="welcome-banner">

              <div className="welcome-content">

                <span className="welcome-pill">
                  DEALER OVERVIEW
                </span>

                <h2>
                  Welcome back,
                  <span> Dealer.</span>
                </h2>

                <p>
                  Keep your motorcycle inventory
                  updated and stay on top of your
                  dealership activity.
                </p>

              </div>

              <div className="welcome-decoration">
                <span>BIKE</span>
                <strong>VERSE</strong>
              </div>

            </section>

            <DealerAnalytics dealerName={dealer?.email || "dealer"} />

            {/* Statistics */}

            <section className="stats">

              <div className="card stat-card-modern">

                <div className="stat-top">

                  <span className="stat-icon">
                    ◈
                  </span>

                  <span className="stat-label">
                    MODELS
                  </span>

                </div>

                <h3>
                  {totalModels}
                </h3>

                <p>
                  Total Bikes
                </p>

                <div className="stat-line" />

                <small>
                  Bikes currently listed
                </small>

              </div>


              <div className="card stat-card-modern">

                <div className="stat-top">

                  <span className="stat-icon">
                    #
                  </span>

                  <span className="stat-label">
                    STOCK
                  </span>

                </div>

                <h3>
                  {totalStock}
                </h3>

                <p>
                  Total Stock
                </p>

                <div className="stat-line" />

                <small>
                  Physical units available
                </small>

              </div>


              <div className="card stat-card-modern">

                <div className="stat-top">

                  <span className="stat-icon">
                    ✓
                  </span>

                  <span className="stat-label">
                    AVAILABLE
                  </span>

                </div>

                <h3>
                  {inStockCount}
                </h3>

                <p>
                  In Stock Models
                </p>

                <div className="stat-line" />

                <small>
                  Currently available
                </small>

              </div>


              <div className="card stat-card-modern">

                <div className="stat-top">

                  <span className="stat-icon">
                    !
                  </span>

                  <span className="stat-label">
                    ALERTS
                  </span>

                </div>

                <h3>
                  {lowStockCount +
                    outOfStockCount}
                </h3>

                <p>
                  Stock Alerts
                </p>

                <div className="stat-line" />

                <small>
                  Low / out of stock
                </small>

              </div>

            </section>


            {/* Inventory */}

            <section className="card inventory-panel">

              <div className="inventory-heading">

                <div>

                  <span className="panel-eyebrow">
                    INVENTORY STATUS
                  </span>

                  <h2>
                    Stock Overview
                  </h2>

                  <p>
                    Current stock status of
                    your motorcycles.
                  </p>

                </div>

                <button
                  className="primary-action"
                  onClick={() =>
                    setActiveTab("bikes")
                  }
                >
                  Manage Inventory
                </button>

              </div>


              <div className="bike-grid">

                {bikes.length === 0 ? (

                  <div className="empty-inventory">

                    <div className="empty-inventory-icon">
                      🏍
                    </div>

                    <h3>
                      No motorcycles yet
                    </h3>

                    <p>
                      Add your first motorcycle
                      to start managing inventory.
                    </p>

                  </div>

                ) : (

                  bikes.slice(0, 6).map((b) => {

                    const stock =
                      Number(
                        b.stockQuantity
                      ) || 0;

                    return (
                      <article
                        key={b.id}
                        className="bike-card"
                      >

                        <div className="bike-image-wrapper">

                          <img
                            src={resolveImageUrl(
                              b.imageUrl
                            )}
                            alt={b.name}
                            onError={(e) => {
                              e.currentTarget.style.display =
                                "none";
                            }}
                          />

                          <span className="bike-category">
                            {b.category}
                          </span>

                        </div>


                        <div className="bike-card-content">

                          <span className="bike-brand">
                            {b.brand}
                          </span>

                          <h3>
                            {b.name}
                          </h3>

                          <div className="bike-price">
                            ₹{" "}
                            {Number(
                              b.price
                            ).toLocaleString(
                              "en-IN"
                            )}
                          </div>

                          <div className="bike-card-divider" />

                          <div className="bike-stock-row">

                            <div>
                              <span>
                                STOCK
                              </span>

                              <strong>
                                {stock}
                              </strong>
                            </div>

                            <span
                              className={`stock-status ${getStockClass(
                                stock
                              )}`}
                            >
                              {getStockText(
                                stock
                              )}
                            </span>

                          </div>

                        </div>

                      </article>
                    );
                  })

                )}

              </div>

            </section>

          </>
        )}


        {/* ===================================================
            BIKES
        =================================================== */}

        {activeTab === "bikes" && (

          <>

            {/* FORM */}

            <section className="card bike-form-card">

              <div className="panel-header">

                <div>

                  <span className="panel-eyebrow">
                    {editingId
                      ? "EDIT MOTORCYCLE"
                      : "NEW MOTORCYCLE"}
                  </span>

                  <h2>
                    {editingId
                      ? "Update Bike"
                      : "Add New Bike"}
                  </h2>

                  <p>
                    Enter complete motorcycle
                    information and inventory.
                  </p>

                </div>

              </div>


              <form
                onSubmit={handleSubmit}
                className="bike-form"
              >

                <div className="form-grid">

                  <div className="form-group">

                    <label>
                      Bike Name *
                    </label>

                    <input
                      name="name"
                      value={bike.name}
                      onChange={handleChange}
                      placeholder="e.g. KTM RC 390"
                    />

                  </div>


                  <div className="form-group">

                    <label>
                      Brand *
                    </label>

                    <input
                      name="brand"
                      value={bike.brand}
                      onChange={handleChange}
                      placeholder="e.g. KTM"
                    />

                  </div>


                  <div className="form-group">

                    <label>
                      Price *
                    </label>

                    <input
                      type="number"
                      min="0"
                      name="price"
                      value={bike.price}
                      onChange={handleChange}
                      placeholder="Enter price"
                    />

                  </div>


                  <div className="form-group">

                    <label>
                      Category *
                    </label>

                    <select
                      name="category"
                      value={bike.category}
                      onChange={handleChange}
                    >
                      <option value="">
                        Select Category
                      </option>

                      <option value="sports">
                        Sports
                      </option>

                      <option value="cruiser">
                        Cruiser
                      </option>

                      <option value="electric">
                        Electric
                      </option>

                      <option value="adventure">
                        Adventure
                      </option>
                    </select>

                  </div>


                  <div className="form-group">

                    <label>
                      Stock Quantity
                    </label>

                    <input
                      type="number"
                      min="0"
                      name="stockQuantity"
                      value={
                        bike.stockQuantity
                      }
                      onChange={handleChange}
                      placeholder="0"
                    />

                  </div>


                  <div className="form-group">

                    <label>
                      Image
                    </label>

                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImage}
                    />

                  </div>


                  <div className="form-group full-width">

                    <label>
                      Description
                    </label>

                    <textarea
                      name="description"
                      value={
                        bike.description
                      }
                      onChange={handleChange}
                      rows="4"
                      placeholder="Describe the motorcycle..."
                    />

                  </div>


                  <div className="form-group full-width">

                    <label>
                      Specifications
                    </label>

                    <textarea
                      name="specs"
                      value={bike.specs}
                      onChange={handleChange}
                      rows="4"
                      placeholder="Engine, mileage, brakes, suspension..."
                    />

                  </div>

                </div>


                {/* Preview */}

                {(preview || bike.imageUrl) && (

                  <div className="image-preview-box">

                    <span>
                      IMAGE PREVIEW
                    </span>

                    <img
                      src={
                        preview ||
                        resolveImageUrl(
                          bike.imageUrl
                        )
                      }
                      alt="Preview"
                    />

                  </div>

                )}


                {/* Electric */}

                {bike.category === "electric" && (

                  <div className="optional-fields">

                    <h3>
                      Electric Bike Details
                    </h3>

                    <div className="form-grid">

                      <div className="form-group">

                        <label>
                          Range (KM)
                        </label>

                        <input
                          type="number"
                          name="rangeKm"
                          value={bike.rangeKm}
                          onChange={handleChange}
                        />

                      </div>

                      <div className="form-group">

                        <label>
                          Battery Capacity
                        </label>

                        <input
                          name="batteryCapacity"
                          value={
                            bike.batteryCapacity
                          }
                          onChange={handleChange}
                          placeholder="e.g. 5.2 kWh"
                        />

                      </div>

                      <div className="form-group">

                        <label>
                          Charging Time
                        </label>

                        <input
                          name="chargingTime"
                          value={
                            bike.chargingTime
                          }
                          onChange={handleChange}
                          placeholder="e.g. 4 Hours"
                        />

                      </div>

                      <div className="form-group">

                        <label>
                          Top Speed
                        </label>

                        <input
                          type="number"
                          name="topSpeed"
                          value={bike.topSpeed}
                          onChange={handleChange}
                        />

                      </div>

                    </div>

                  </div>

                )}


                {/* Adventure */}

                {bike.category === "adventure" && (

                  <div className="optional-fields">

                    <h3>
                      Adventure Bike Details
                    </h3>

                    <div className="form-grid">

                      <div className="form-group">

                        <label>
                          Ground Clearance
                        </label>

                        <input
                          type="number"
                          name="groundClearance"
                          value={
                            bike.groundClearance
                          }
                          onChange={handleChange}
                        />

                      </div>

                      <div className="form-group">

                        <label>
                          Fuel Capacity
                        </label>

                        <input
                          type="number"
                          step="0.1"
                          name="fuelCapacity"
                          value={
                            bike.fuelCapacity
                          }
                          onChange={handleChange}
                        />

                      </div>

                      <div className="form-group">

                        <label>
                          Weight
                        </label>

                        <input
                          type="number"
                          name="weight"
                          value={bike.weight}
                          onChange={handleChange}
                        />

                      </div>

                    </div>

                  </div>

                )}


                {/* Buttons */}

                <div className="form-actions">

                  <button
                    type="button"
                    className="secondary-action"
                    onClick={resetForm}
                  >
                    Clear
                  </button>

                  <button
                    type="submit"
                    className="primary-action"
                    disabled={saving}
                  >
                    {saving
                      ? "Saving..."
                      : editingId
                      ? "Update Bike"
                      : "Add Bike"}
                  </button>

                </div>

              </form>

            </section>


            {/* INVENTORY */}

            <section className="card">

              <div className="inventory-heading">

                <div>

                  <span className="panel-eyebrow">
                    MY INVENTORY
                  </span>

                  <h2>
                    My Motorcycles
                  </h2>

                  <p>
                    All motorcycles added by
                    your dealership.
                  </p>

                </div>

                <div className="inventory-count">

                  <strong>
                    {bikes.length}
                  </strong>

                  <span>
                    {bikes.length === 1
                      ? "Bike"
                      : "Bikes"}
                  </span>

                </div>

              </div>


              <div className="bike-grid">

                {bikes.length === 0 ? (

                  <div className="empty-inventory">

                    <div className="empty-inventory-icon">
                      🏍
                    </div>

                    <h3>
                      No motorcycles yet
                    </h3>

                    <p>
                      Your motorcycles will
                      appear here after you
                      add them.
                    </p>

                  </div>

                ) : (

                  bikes.map((b) => {

                    const stock =
                      Number(
                        b.stockQuantity
                      ) || 0;

                    return (

                      <article
                        key={b.id}
                        className="bike-card"
                      >

                        <div className="bike-image-wrapper">

                          <img
                            src={resolveImageUrl(
                              b.imageUrl
                            )}
                            alt={b.name}
                            onError={(e) => {
                              e.currentTarget.style.display =
                                "none";
                            }}
                          />

                          <span className="bike-category">
                            {b.category}
                          </span>

                        </div>


                        <div className="bike-card-content">

                          <span className="bike-brand">
                            {b.brand}
                          </span>

                          <h3>
                            {b.name}
                          </h3>

                          <div className="bike-price">
                            ₹{" "}
                            {Number(
                              b.price
                            ).toLocaleString(
                              "en-IN"
                            )}
                          </div>


                          <div className="bike-card-divider" />


                          <div className="bike-stock-row">

                            <div>
                              <span>
                                STOCK
                              </span>

                              <strong>
                                {stock}
                              </strong>
                            </div>

                            <span
                              className={`stock-status ${getStockClass(
                                stock
                              )}`}
                            >
                              {getStockText(
                                stock
                              )}
                            </span>

                          </div>


                          <div className="bike-actions">

                            <button
                              type="button"
                              className="edit-bike-btn"
                              onClick={() =>
                                handleEdit(b)
                              }
                            >
                              <span>
                                ✎
                              </span>

                              Edit
                            </button>


                            <button
                              type="button"
                              className="delete-bike-btn"
                              onClick={() =>
                                handleDelete(
                                  b.id
                                )
                              }
                            >
                              <span>
                                ×
                              </span>

                              Delete
                            </button>

                          </div>

                        </div>

                      </article>

                    );
                  })

                )}

              </div>

            </section>

          </>
        )}


        {/* ===================================================
            ORDERS
        =================================================== */}

        {activeTab === "orders" && (

          <div className="card orders-empty">

            <div className="orders-icon">
              ▣
            </div>

            <span className="panel-eyebrow">
              ORDER MANAGEMENT
            </span>

            <h2>
              No Orders Yet
            </h2>

            <p>
              Customer orders will appear
              here once they place an order.
            </p>

            <button
              className="primary-action"
              onClick={() =>
                setActiveTab("dashboard")
              }
            >
              ← Back to Dashboard
            </button>

          </div>

        )}

      </main>


      {/* =====================================================
          CONFIRM DIALOG
      ===================================================== */}

      <ConfirmDialog
        open={confirmState.open}
        title={confirmState.title}
        message={confirmState.message}
        onConfirm={confirmState.onConfirm}
        onCancel={() =>
          setConfirmState({
            open: false,
            title: "",
            message: "",
            onConfirm: null,
          })
        }
      />

    </div>
  );
};

export default DealerDashboard;