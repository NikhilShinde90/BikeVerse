import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";

import api from "../services/api";
import ConfirmDialog from "../components/ConfirmDialog";
import { SkeletonGrid } from "../components/SkeletonCard";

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

// ======================================================
// BACKEND URL
// ======================================================

const getBackendUrl = () => {
  const apiUrl =
    api.defaults.baseURL || "http://localhost:8081/api";

  return apiUrl.replace(/\/api\/?$/, "");
};

// ======================================================
// IMAGE URL
// ======================================================

const getBikeImageUrl = (imageUrl) => {
  if (!imageUrl) {
    return "";
  }

  // Already complete URL
  if (
    imageUrl.startsWith("http://") ||
    imageUrl.startsWith("https://")
  ) {
    return imageUrl;
  }

  const backendUrl = getBackendUrl();

  const cleanPath = imageUrl.startsWith("/")
    ? imageUrl
    : `/${imageUrl}`;

  return `${backendUrl}${cleanPath}`;
};

// ======================================================
// CATEGORY FILTERS
// ======================================================

const ALL_CATEGORY_CHIPS = [
  {
    slug: "",
    label: "All Bikes",
  },
  {
    slug: "sport",
    label: "Sport",
  },
  {
    slug: "cruiser",
    label: "Cruiser",
  },
  {
    slug: "electric",
    label: "Electric",
  },
  {
    slug: "adventure",
    label: "Adventure",
  },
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

  // ======================================================
  // USER
  // ======================================================

  const user = JSON.parse(
    localStorage.getItem("user") || "null"
  );

  const activeCategoryKey =
    (category || "").toLowerCase();

  // ======================================================
  // FETCH BIKES
  // ======================================================

  useEffect(() => {
    const fetchBikes = async () => {
      setLoading(true);

      try {
        let url = "/bikes";

        if (activeCategoryKey) {
          url =
            `/bikes/category/${encodeURIComponent(
              activeCategoryKey
            )}`;
        }

        console.log("Fetching bikes:", url);

        const res = await api.get(url);

        console.log(
          "Bike API response:",
          res.data
        );

        const fetchedData = res.data;

        let list = [];

        if (Array.isArray(fetchedData)) {
          list = fetchedData;
        } else if (
          fetchedData &&
          Array.isArray(fetchedData.content)
        ) {
          list = fetchedData.content;
        }

        // ==================================================
        // DEBUG
        // ==================================================

        list.forEach((bike) => {
          console.log(
            "--------------------------------"
          );

          console.log(
            "Bike:",
            bike.name
          );

          console.log(
            "Stock Quantity:",
            bike.stockQuantity
          );

          console.log(
            "Stock Status:",
            bike.stockStatus
          );

          console.log(
            "In Stock:",
            bike.inStock
          );

          console.log(
            "Low Stock:",
            bike.lowStock
          );

          console.log(
            "Image:",
            bike.imageUrl
          );
        });

        setBikes(list);

      } catch (error) {
        console.error(
          "Error fetching bikes:",
          error
        );

        toast.error(
          "Unable to load motorcycles"
        );

        setBikes([]);

      } finally {
        setLoading(false);
      }
    };

    fetchBikes();

  }, [activeCategoryKey]);

  // ======================================================
  // STOCK HELPER
  // ======================================================

  const getBikeStock = (bike) => {
    if (!bike) {
      return 0;
    }

    const quantity =
      Number(bike.stockQuantity);

    if (Number.isFinite(quantity)) {
      return Math.max(quantity, 0);
    }

    return 0;
  };

  // ======================================================
  // STOCK STATUS
  // ======================================================

  const isBikeInStock = (bike) => {
    if (!bike) {
      return false;
    }

    // Backend boolean
    if (
      typeof bike.inStock === "boolean"
    ) {
      return bike.inStock;
    }

    // Fallback
    return getBikeStock(bike) > 0;
  };

  // ======================================================
  // STOCK LABEL
  // ======================================================

  const getStockStatus = (bike) => {
    const stock = getBikeStock(bike);

    if (stock <= 0) {
      return "OUT_OF_STOCK";
    }

    if (stock <= 5) {
      return "LOW_STOCK";
    }

    return "IN_STOCK";
  };

  // ======================================================
  // ADD TO CART
  // ======================================================

  const handleAddToCart = async (e, bike) => {
    e.stopPropagation();

    if (!bike) {
      return;
    }

    const stock = getBikeStock(bike);

    if (stock <= 0) {
      toast.warning(
        "This motorcycle is currently out of stock."
      );

      return;
    }

    let cart =
      JSON.parse(
        localStorage.getItem("cart") || "[]"
      );

    const index = cart.findIndex(
      (item) =>
        String(
          item.id || item.bikeId
        ) === String(bike.id)
    );

    // ==================================================
    // EXISTING CART ITEM
    // ==================================================

    if (index !== -1) {
      const currentQuantity =
        Number(
          cart[index].quantity
        ) || 1;

      if (currentQuantity >= stock) {
        toast.warning(
          `Only ${stock} unit${
            stock > 1 ? "s" : ""
          } available in stock.`
        );

        return;
      }

      cart[index].quantity =
        currentQuantity + 1;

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

    localStorage.setItem(
      "cart",
      JSON.stringify(cart)
    );

    // ==================================================
    // BACKEND CART SYNC
    // ==================================================

    const currentUser =
      JSON.parse(
        localStorage.getItem("user") || "null"
      );

    if (
      currentUser &&
      currentUser.id
    ) {
      try {

        await api.post("/cart", {
          userId: currentUser.id,
          bikeId: bike.id,
          quantity: 1,
        });

      } catch (error) {

        console.warn(
          "Backend cart sync failed:",
          error
        );

      }
    }

    window.dispatchEvent(
      new Event("cartUpdated")
    );

    toast.success(
      `${bike.name} added to cart 🛒`
    );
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

          await api.delete(
            `/bikes/${id}`
          );

          setBikes((prev) =>
            prev.filter(
              (bike) =>
                bike.id !== id
            )
          );

          toast.success(
            "Bike deleted successfully"
          );

          setConfirmState((prev) => ({
            ...prev,
            open: false,
          }));

        } catch (error) {

          console.error(
            "Bike delete error:",
            error
          );

          toast.error(
            "Delete failed"
          );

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

    return specsString
      .split(",")
      .map(
        (spec) =>
          spec.trim()
      )
      .filter(Boolean);
  };

  // ======================================================
  // IMAGE ERROR
  // ======================================================

  const handleImageError = (
    e,
    bike
  ) => {

    const imageUrl =
      getBikeImageUrl(
        bike.imageUrl
      );

    console.error(
      "Bike image failed:",
      imageUrl
    );

    e.currentTarget.onerror = null;

    e.currentTarget.src =
      "data:image/svg+xml;charset=UTF-8," +
      encodeURIComponent(`
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="800"
          height="500"
          viewBox="0 0 800 500"
        >

          <rect
            width="800"
            height="500"
            fill="#f5f3fa"
          />

          <text
            x="400"
            y="235"
            text-anchor="middle"
            font-family="Arial"
            font-size="28"
            fill="#777"
          >
            Image unavailable
          </text>

          <text
            x="400"
            y="275"
            text-anchor="middle"
            font-family="Arial"
            font-size="18"
            fill="#aaa"
          >
            ${bike.name || "Motorcycle"}
          </text>

        </svg>
      `);
  };

  // ======================================================
  // LOADING
  // ======================================================

  if (loading) {

    return (
      <div className="bikelist-page-wrapper">

        <div className="bikelist-loading-box">

          <div className="bikelist-spinner"></div>

          <p>
            Loading motorcycles...
          </p>

        </div>

      </div>
    );
  }

  // ======================================================
  // MAIN JSX
  // ======================================================

  return (

    <div className="bikelist-page-wrapper">

      {/* ==================================================
          HERO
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

            Browse high-performance bikes engineered
            for explosive torque, precision handling,
            and highway comfort.

          </p>

        </div>

      </section>

      {/* ==================================================
          CATEGORY FILTER
      ================================================== */}

      <div className="category-chips-nav">

        <div className="chips-scroll-container">

          {ALL_CATEGORY_CHIPS.map(
            (chip) => {

              const isActive =
                activeCategoryKey ===
                chip.slug;

              return (

                <button
                  key={chip.slug}
                  className={
                    `filter-chip-btn ${
                      isActive
                        ? "active"
                        : ""
                    }`
                  }

                  onClick={() => {

                    navigate(
                      chip.slug
                        ? `/bikes/${encodeURIComponent(
                            chip.slug
                          )}`
                        : "/bikes"
                    );

                  }}
                >

                  {chip.label}

                </button>

              );

            }
          )}

        </div>

      </div>

      {/* ==================================================
          MAIN
      ================================================== */}

      <main className="bikelist-main-container">

        {/* ==================================================
            STATUS
        ================================================== */}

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

        {/* ==================================================
            EMPTY
        ================================================== */}

        {loading ? (
          <SkeletonGrid count={6} />
        ) : bikes.length === 0 ? (

          <div className="bikelist-empty-box">

            <FiInfo className="info-icon" />

            <h4>
              No bikes available
            </h4>

            <p>
              There are currently no motorcycles
              in this category.
            </p>

            <button
              className="bikelist-reset-btn"
              onClick={() =>
                navigate("/bikes")
              }
            >
              Browse All Bikes
            </button>

          </div>

        ) : (

          /* ==================================================
             BIKE GRID
          ================================================== */

          <div className="bikelist-cards-grid">

            {bikes.map(
              (bike) => {

                // ==================================================
                // IMAGE
                // ==================================================

                const imageUrl =
                  getBikeImageUrl(
                    bike.imageUrl
                  );

                // ==================================================
                // STOCK
                // ==================================================

                const stock =
                  getBikeStock(bike);

                const isInStock =
                  isBikeInStock(bike);

                const stockStatus =
                  getStockStatus(bike);

                return (

                  <div
                    key={bike.id}
                    className="bikelist-card"

                    onClick={() =>
                      navigate(
                        `/bike/${bike.id}`
                      )
                    }
                  >

                    {/* ==========================================
                        IMAGE
                    ========================================== */}

                    <div className="bikelist-image-box">

                      <img
                        src={imageUrl}
                        alt={
                          bike.name ||
                          "Motorcycle"
                        }

                        onLoad={() =>
                          console.log(
                            "Image loaded:",
                            imageUrl
                          )
                        }

                        onError={(e) =>
                          handleImageError(
                            e,
                            bike
                          )
                        }
                      />

                      {/* PRICE */}

                      <span className="bikelist-price-tag">

                        ₹{" "}

                        {Number(
                          bike.price || 0
                        ).toLocaleString(
                          "en-IN"
                        )}

                      </span>

                      {/* RATING */}

                      <span className="bikelist-rating-tag">

                        <FiStar />

                        {bike.rating ||
                          4.8}

                      </span>

                    </div>

                    {/* ==========================================
                        BODY
                    ========================================== */}

                    <div className="bikelist-card-body">

                      {/* BRAND */}

                      <span className="bikelist-brand">

                        {bike.brand ||
                          "AUTOVERSE"}

                      </span>

                      {/* NAME */}

                      <h3 className="bikelist-title">

                        {bike.name}

                      </h3>

                      {/* DESCRIPTION */}

                      <p className="bikelist-desc">

                        {bike.description ||
                          "High performance motorcycle engineered for ultimate speed and stability."}

                      </p>

                      {/* ==========================================
                          SPECS
                      ========================================== */}

                      {bike.specs && (

                        <div className="bikelist-specs-container">

                          {parseSpecsList(
                            bike.specs
                          )
                            .slice(0, 3)
                            .map(
                              (
                                spec,
                                index
                              ) => (

                                <span
                                  key={
                                    index
                                  }

                                  className="bikelist-spec-badge"
                                >
                                  {spec}
                                </span>

                              )
                            )}

                        </div>

                      )}

                      {/* ==========================================
                          STOCK STATUS
                      ========================================== */}

                      <div
                        className={
                          `bikelist-stock-status ${
                            stockStatus ===
                            "IN_STOCK"
                              ? "stock-status-in"
                              : stockStatus ===
                                "LOW_STOCK"
                              ? "stock-status-low"
                              : "stock-status-out"
                          }`
                        }
                      >

                        {stockStatus ===
                        "IN_STOCK" && (

                          <>
                            <span className="stock-status-dot"></span>

                            <span className="stock-status-label">
                              In Stock
                            </span>

                            <span className="stock-status-quantity">
                              {stock}
                            </span>
                          </>

                        )}

                        {stockStatus ===
                        "LOW_STOCK" && (

                          <>
                            <span className="stock-status-dot"></span>

                            <span className="stock-status-label">
                              Low Stock
                            </span>

                            <span className="stock-status-quantity">
                              {stock} left
                            </span>
                          </>

                        )}

                        {stockStatus ===
                        "OUT_OF_STOCK" && (

                          <>
                            <span className="stock-status-dot"></span>

                            <span className="stock-status-label">
                              Out of Stock
                            </span>
                          </>

                        )}

                      </div>

                      {/* ==========================================
                          ACTIONS
                      ========================================== */}

                      <div className="bikelist-card-actions">

                        {/* VIEW DETAILS */}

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

                        {/* ADD TO CART */}

                        <button
                          className="bikelist-btn-cart"

                          disabled={
                            !isInStock
                          }

                          title={
                            isInStock
                              ? "Add to Cart"
                              : "Out of Stock"
                          }

                          onClick={(e) => {

                            if (
                              !isInStock
                            ) {

                              e.stopPropagation();

                              toast.warning(
                                "This motorcycle is currently out of stock."
                              );

                              return;
                            }

                            handleAddToCart(
                              e,
                              bike
                            );

                          }}
                        >

                          <FiShoppingCart />

                          {isInStock
                            ? "Add"
                            : "Out"}

                        </button>

                        {/* BUY */}

                        <button
                          className="bikelist-btn-buy"

                          disabled={
                            !isInStock
                          }

                          onClick={(e) => {

                            e.stopPropagation();

                            if (
                              !isInStock
                            ) {

                              toast.warning(
                                "This motorcycle is currently out of stock."
                              );

                              return;
                            }

                            navigate(
                              `/bike/${bike.id}`
                            );

                          }}
                        >

                          {isInStock
                            ? "Buy"
                            : "Out of Stock"}

                          {isInStock && (
                            <FiZap />
                          )}

                        </button>

                      </div>

                      {/* ==========================================
                          ADMIN CONTROLS
                      ========================================== */}

                      {user?.role ===
                        "ADMIN" && (

                        <div className="bikelist-admin-controls">

                          {/* EDIT */}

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

                                setBikes(
                                  (prev) =>
                                    prev.map(
                                      (item) =>
                                        item.id ===
                                        bike.id
                                          ? {
                                              ...item,
                                              name:
                                                newName,
                                              price:
                                                Number(
                                                  newPrice
                                                ),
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

                          {/* DELETE */}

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

                );

              }
            )}

          </div>

        )}

      </main>

      {/* ==================================================
          CONFIRM DELETE
      ================================================== */}

      <ConfirmDialog

        open={
          confirmState.open
        }

        title={
          confirmState.title
        }

        message={
          confirmState.message
        }

        confirmText="Delete"

        cancelText="Cancel"

        onConfirm={
          confirmState.onConfirm
        }

        onCancel={() =>
          setConfirmState(
            (prev) => ({
              ...prev,
              open: false,
            })
          )
        }

      />

    </div>
  );
};

export default BikeList;