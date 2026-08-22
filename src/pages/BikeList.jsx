import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../services/api";
import ConfirmDialog from "../components/ConfirmDialog";
import { getImageUrl } from "../utils/urlHelpers";

import {
  FiZap,
  FiShoppingCart,
  FiStar,
  FiChevronRight,
  FiInfo,
  FiEdit,
  FiTrash2,
} from "react-icons/fi";

import "../styles/BikeList.css";
const BACKEND_URL = "https://bikeverse-backend.onrender.com";

// ======================================================
// DEFAULT BACKUP DATA FOR EACH CATEGORY
// ====================================================== 

// ======================================================
// CATEGORY FILTERS
// ======================================================

const ALL_CATEGORY_CHIPS = [
  { slug: "", label: "All Bikes" },
  { slug: "sport", label: "Sport" },
  { slug: "cruiser", label: "Cruiser" },
  { slug: "electric", label: "Electric" },
  { slug: "adventure", label: "Adventure" },
];

// ======================================================
// COMPONENT
// ======================================================

const BikeList = () => {
  const { category } = useParams();
  const navigate = useNavigate();

  const [bikes, setBikes] = useState([]);
  const [loading, setLoading] = useState(true);

  const [confirmState, setConfirmState] = useState({
    open: false,
    title: "",
    message: "",
    onConfirm: null,
  });

  const user = JSON.parse(localStorage.getItem("user"));

  const activeCategoryKey = (category || "").toLowerCase();

  // ======================================================
  // FETCH BIKES
  // ======================================================

  useEffect(() => {
    const fetchBikes = async () => {
      setLoading(true);

      try {
        const url = activeCategoryKey
          ? `/bikes/category/${activeCategoryKey}`
          : `/bikes`;

        const res = await api.get(url);

        const fetchedData = res.data;

        let list = [];

        if (Array.isArray(fetchedData) && fetchedData.length > 0) {
          list = fetchedData;
        } else if (
          fetchedData &&
          fetchedData.content &&
          fetchedData.content.length > 0
        ) {
          list = fetchedData.content;
        }

        if (list.length > 0) {
          setBikes(list);
        } else {
          // Use backup bikes only when backend returns no data

          const fallbackList =
            CATEGORY_DEFAULT_BIKES[activeCategoryKey] ||
            Object.values(CATEGORY_DEFAULT_BIKES).flat();

          setBikes(fallbackList);
        }
      } catch (err) {
        console.warn(
          "Backend bikes fetch notice (using backup data):",
          err
        );

        const fallbackList =
          CATEGORY_DEFAULT_BIKES[activeCategoryKey] ||
          Object.values(CATEGORY_DEFAULT_BIKES).flat();

        setBikes(fallbackList);
      } finally {
        setLoading(false);
      }
    };

    fetchBikes();
  }, [activeCategoryKey]);

  // ======================================================
  // ADD TO CART
  // ======================================================

  const handleAddToCart = async (e, bike) => {
    e.stopPropagation();

    if (!bike) {
      return;
    }

    // Get existing cart

    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    const index = cart.findIndex(
      (item) =>
        String(item.id || item.bikeId) === String(bike.id)
    );

    // Increase quantity if bike already exists

    if (index !== -1) {
      cart[index].quantity =
        (Number(cart[index].quantity) || 1) + 1;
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

    // Sync cart with backend when user is logged in

    const currentUser = JSON.parse(
      localStorage.getItem("user")
    );

    if (currentUser && currentUser.id) {
      try {
        await api.post("/cart", {
          userId: currentUser.id,
          bikeId: bike.id,
          quantity: 1,
        });
      } catch (err) {
        console.warn("Backend cart sync notice:", err);
      }
    }

    window.dispatchEvent(new Event("cartUpdated"));

    toast.success(`${bike.name} added to cart 🛒`);
  };

  // ======================================================
  // DELETE BIKE
  // ======================================================

  const handleDelete = (id) => {
    setConfirmState({
      open: true,

      title: "Delete Bike",

      message:
        "Are you sure you want to delete this bike? This action cannot be undone.",

      onConfirm: async () => {
        try {
          await api.delete(`/bikes/${id}`);

          setBikes((prev) =>
            prev.filter((bike) => bike.id !== id)
          );

          toast.success("Bike deleted successfully");
        } catch (err) {
          console.error("Bike delete error:", err);

          toast.error("Delete failed");
        }
      },
    });
  };

  // ======================================================
  // PARSE SPECS
  // ======================================================

  const parseSpecsList = (specsString) => {
    if (!specsString) {
      return [];
    }

    if (specsString.includes(":")) {
      return specsString
        .split(",")
        .map((spec) => spec.trim());
    }

    return specsString
      .split("•")
      .map((spec) => spec.trim());
  };

  // ======================================================
  // IMAGE ERROR HANDLER
  // ======================================================

  const handleImageError = (e) => {
    e.currentTarget.onerror = null;

    e.currentTarget.src =
      "https://images.pexels.com/photos/6332594/pexels-photo-6332594.jpeg";
  };

  // ======================================================
  // JSX
  // ======================================================

  return (
    <div className="bikelist-page-wrapper">

      {/* ==================================================
          HEADER
      ================================================== */}

      <section className="bikelist-hero">

        <div className="bikelist-hero-content">

          <div className="bikelist-breadcrumbs">

            <Link to="/">
              Home
            </Link>

            <FiChevronRight />

            <Link to="/categories">
              Categories
            </Link>

            <FiChevronRight />

            <span>
              {category
                ? category.toUpperCase()
                : "ALL BIKES"}
            </span>

          </div>

          <h1>
            EXPLORE{" "}
            <span>
              {category
                ? `${category.toUpperCase()} MOTORCYCLES`
                : "ALL BIKES"}
            </span>
          </h1>

          <p>
            Browse high-performance bikes engineered for
            explosive torque, precision handling, and
            highway comfort.
          </p>

        </div>

      </section>

      {/* ==================================================
          CATEGORY FILTER
      ================================================== */}

      <div className="category-chips-nav">

        <div className="chips-scroll-container">

          {ALL_CATEGORY_CHIPS.map((chip) => {

            const isActive =
              activeCategoryKey === chip.slug;

            return (
              <button
                key={chip.slug}
                className={`filter-chip-btn ${isActive ? "active" : ""
                  }`}
                onClick={() =>
                  navigate(
                    chip.slug
                      ? `/bikes/${encodeURIComponent(
                        chip.slug
                      )}`
                      : "/bikes"
                  )
                }
              >
                {chip.label}
              </button>
            );
          })}

        </div>

      </div>

      {/* ==================================================
          MAIN CONTENT
      ================================================== */}

      <main className="bikelist-main-container">

        <div className="bikelist-status-bar">

          <h3>

            {category
              ? `${category.toUpperCase()} CATALOG`
              : "FULL MOTORCYCLE CATALOG"}

            <span className="results-count-badge">
              {bikes.length} Models Found
            </span>

          </h3>

        </div>

        {/* LOADING */}

        {loading ? (

          <div className="bikelist-loading-box">

            <div className="bikelist-spinner"></div>

            <p>
              Loading motorcycles...
            </p>

          </div>

        ) : bikes.length === 0 ? (

          /* EMPTY */

          <div className="bikelist-empty-box">

            <FiInfo className="info-icon" />

            <h4>
              No bikes available in this category
            </h4>

            <p>
              Try switching to another category tab above.
            </p>

            <button
              className="bikelist-reset-btn"
              onClick={() => navigate("/bikes")}
            >
              Browse All Bikes
            </button>

          </div>

        ) : (

          /* BIKE CARDS */

          <div className="bikelist-cards-grid">

            {bikes.map((bike) => (

              <div
                key={bike.id}
                className="bikelist-card"
                onClick={() =>
                  navigate(`/bike/${bike.id}`)
                }
              >

                {/* ==========================================
                    BIKE IMAGE
                ========================================== */}

                <div className="bikelist-image-box">

                  <img
                    src={getImageUrl(bike.imageUrl)}
                    alt={bike.name}
                    style={{
                      width: "100%",
                      height: "220px",
                      objectFit: "cover",
                      display: "block",
                      border: "2px solid red"
                    }}
                    onLoad={() => console.log("Loaded:", getImageUrl(bike.imageUrl))}
                    onError={(e) => {
                      console.log("Failed:", getImageUrl(bike.imageUrl));
                      e.currentTarget.src =
                        "https://bikeverse-backend.onrender.com/bikes/ktm.jpg";
                    }}
                  />

                  <span className="bikelist-price-tag">

                    ₹{" "}
                    {Number(
                      bike.price || 0
                    ).toLocaleString("en-IN")}

                  </span>

                  <span className="bikelist-rating-tag">

                    <FiStar />

                    {bike.rating || 4.8}

                  </span>

                </div>

                {/* ==========================================
                    BIKE INFORMATION
                ========================================== */}

                <div className="bikelist-card-body">

                  <span className="bikelist-brand">

                    {bike.brand || "AUTOVERSE"}

                  </span>

                  <h3 className="bikelist-title">

                    {bike.name}

                  </h3>

                  <p className="bikelist-desc">

                    {bike.description ||
                      "High performance motorcycle engineered for ultimate speed and stability."}

                  </p>

                  {/* SPECS */}

                  {bike.specs && (

                    <div className="bikelist-specs-container">

                      {parseSpecsList(bike.specs)
                        .slice(0, 3)
                        .map((spec, index) => (

                          <span
                            key={index}
                            className="bikelist-spec-badge"
                          >
                            {spec}
                          </span>

                        ))}

                    </div>

                  )}

                  {/* ========================================
                      ACTION BUTTONS
                  ======================================== */}

                  <div className="bikelist-card-actions">

                    <button
                      className="bikelist-btn-details"
                      onClick={(e) => {

                        e.stopPropagation();

                        navigate(
                          `/bike/${bike.id}`
                        );

                      }}
                    >
                      View Details
                    </button>

                    <button
                      className="bikelist-btn-cart"
                      title="Add to Cart"
                      onClick={(e) =>
                        handleAddToCart(e, bike)
                      }
                    >

                      <FiShoppingCart />

                      Add

                    </button>

                    <button
                      className="bikelist-btn-buy"
                      onClick={(e) => {

                        e.stopPropagation();

                        navigate(
                          `/bike/${bike.id}`
                        );

                      }}
                    >

                      Buy

                      <FiZap />

                    </button>

                  </div>

                  {/* ========================================
                      ADMIN CONTROLS
                  ======================================== */}

                  {user?.role === "ADMIN" && (

                    <div className="bikelist-admin-controls">

                      <button
                        className="admin-edit-btn"
                        onClick={(e) => {

                          e.stopPropagation();

                          const newName =
                            prompt(
                              "New Bike Name",
                              bike.name
                            );

                          const newPrice =
                            prompt(
                              "New Price",
                              bike.price
                            );

                          if (
                            newName &&
                            newPrice
                          ) {

                            setBikes((prev) =>
                              prev.map((item) =>
                                item.id === bike.id
                                  ? {
                                    ...item,
                                    name: newName,
                                    price: newPrice,
                                  }
                                  : item
                              )
                            );

                            toast.success(
                              "Bike updated"
                            );
                          }
                        }}
                      >

                        <FiEdit />

                        Edit

                      </button>

                      <button
                        className="admin-delete-btn"
                        onClick={(e) => {

                          e.stopPropagation();

                          handleDelete(
                            bike.id
                          );

                        }}
                      >

                        <FiTrash2 />

                        Delete

                      </button>

                    </div>

                  )}

                </div>

              </div>

            ))}

          </div>

        )}

      </main>

      {/* ==================================================
          CONFIRM DELETE DIALOG
      ================================================== */}

      <ConfirmDialog
        open={confirmState.open}
        title={confirmState.title}
        message={confirmState.message}
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={confirmState.onConfirm}
        onCancel={() =>
          setConfirmState((prev) => ({
            ...prev,
            open: false,
          }))
        }
      />

    </div>
  );
};

export default BikeList;