import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../services/api";
import { getImageUrl } from "../utils/urlHelpers";
import ConfirmDialog from "../components/ConfirmDialog";
import {
  FiZap,
  FiShoppingCart,
  FiStar,
  FiArrowRight,
  FiChevronRight,
  FiInfo,
  FiEdit,
  FiTrash2,
} from "react-icons/fi";

import "../styles/BikeList.css";

// RICH DEFAULT BACKUP DATA FOR EACH CATEGORY
const CATEGORY_DEFAULT_BIKES = {
  sport: [
    {
      id: 1,
      name: "Kawasaki Ninja H2",
      brand: "Kawasaki",
      price: 3500000,
      imageUrl: "/Images/Ninja H2.png",
      category: "sport",
      description: "998cc supercharged in-line four hypersport weapon with aerodynamic wings.",
      specs: "Engine: 998cc Supercharged, Power: 228 HP, Top Speed: 299 km/h",
      rating: 4.9,
    },
    {
      id: 2,
      name: "BMW S1000RR",
      brand: "BMW",
      price: 2200000,
      imageUrl: "/Images/bmw.jpg",
      category: "sport",
      description: "German-engineered superbike with ShiftCam technology and DDC electronic suspension.",
      specs: "Engine: 999cc, Power: 207 HP, Weight: 197 kg",
      rating: 4.9,
    },
    {
      id: 5,
      name: "Yamaha R15 V4",
      brand: "Yamaha",
      price: 170000,
      imageUrl: "/Images/rs.jpg",
      category: "sport",
      description: "Class-leading entry supersport featuring Variable Valve Actuation (VVA).",
      specs: "Engine: 155cc VVA, Power: 18.4 HP, Transmission: 6 Speed",
      rating: 4.8,
    },
  ],
  cruiser: [
    {
      id: 14,
      name: "Meteor 350",
      brand: "Royal Enfield",
      price: 205000,
      imageUrl: "/Images/meteor350.jpg",
      category: "cruiser",
      description: "Modern highway cruiser with ultra-smooth J-series engine and Tripper navigation.",
      specs: "Engine: 349cc Air-Oil Cooled, Power: 20.2 HP, Mileage: 35 kmpl",
      rating: 4.8,
    },
    {
      id: 15,
      name: "Jawa 42",
      brand: "Jawa",
      price: 172000,
      imageUrl: "/Images/rs.jpg",
      category: "cruiser",
      description: "Retro-styled roadster with punchy liquid-cooled DOHC single cylinder performance.",
      specs: "Engine: 293cc DOHC, Power: 27.3 HP, Fuel Tank: 14 Litres",
      rating: 4.7,
    },
  ],
  electric: [
    {
      id: 4,
      name: "Tork Kratos R",
      brand: "Tork",
      price: 1870000,
      imageUrl: "/Images/EE.jpg",
      category: "electric",
      description: "High-performance axial flux motor electric motorcycle built for urban acceleration.",
      specs: "Motor: 9 kW Peak, Top Speed: 105 km/h, Battery: 4 kWh, Range: 180 km",
      rating: 4.6,
    },
    {
      id: 16,
      name: "Revolt RV400",
      brand: "Revolt",
      price: 135000,
      imageUrl: "/Images/RV400.jpg",
      category: "electric",
      description: "AI-enabled electric bike with swappable battery ecosystem and custom exhaust sounds.",
      specs: "Motor: 3 kW, Top Speed: 85 km/h, Range: 150 km",
      rating: 4.5,
    },
  ],
  adventure: [
    {
      id: 17,
      name: "Himalayan 450",
      brand: "Royal Enfield",
      price: 285000,
      imageUrl: "/Images/bmw.jpg",
      category: "adventure",
      description: "All-terrain adventure tourer powered by liquid-cooled Sherpa 450 engine.",
      specs: "Engine: 452cc DOHC, Power: 40 HP, Ground Clearance: 230 mm",
      rating: 4.8,
    },
    {
      id: 3,
      name: "KTM Duke 200",
      brand: "KTM",
      price: 320000,
      imageUrl: "/Images/ktm.jpg",
      category: "adventure",
      description: "Agile streetfighter with trellis chassis and race-tuned suspension.",
      specs: "Engine: 199.5cc, Power: 25 HP, Weight: 159 kg",
      rating: 4.7,
    },
  ],
};

const ALL_CATEGORY_CHIPS = [
  { slug: "", label: "All Bikes" },
  { slug: "sport", label: "Sport" },
  { slug: "cruiser", label: "Cruiser" },
  { slug: "electric", label: "Electric" },
  { slug: "adventure", label: "Adventure" },
];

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

  useEffect(() => {
    const fetchBikes = async () => {
      setLoading(true);

      try {
        const url = activeCategoryKey
          ? `/bikes/category/${activeCategoryKey}`
          : `/bikes`;

        const res = await api.get(url);
        let fetchedData = res.data;
        let list = [];

        if (Array.isArray(fetchedData) && fetchedData.length > 0) {
          list = fetchedData;
        } else if (fetchedData && fetchedData.content && fetchedData.content.length > 0) {
          list = fetchedData.content;
        }

        if (list.length > 0) {
          setBikes(list);
        } else {
          // Fallback to local category data if backend returned empty array
          const fallbackList = CATEGORY_DEFAULT_BIKES[activeCategoryKey] ||
            Object.values(CATEGORY_DEFAULT_BIKES).flat();
          setBikes(fallbackList);
        }
      } catch (err) {
        console.warn("Backend bikes fetch notice (using backup data):", err);
        const fallbackList = CATEGORY_DEFAULT_BIKES[activeCategoryKey] ||
          Object.values(CATEGORY_DEFAULT_BIKES).flat();
        setBikes(fallbackList);
      } finally {
        setLoading(false);
      }
    };

    fetchBikes();
  }, [activeCategoryKey]);

  const handleAddToCart = async (e, bike) => {
    e.stopPropagation();
    if (!bike) return;

    // 1. Update localStorage
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    const index = cart.findIndex(
      (item) => String(item.id || item.bikeId) === String(bike.id)
    );

    if (index !== -1) {
      cart[index].quantity = (Number(cart[index].quantity) || 1) + 1;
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

    // 2. Sync backend if user logged in
    const currentUser = JSON.parse(localStorage.getItem("user"));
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

  const handleDelete = (id) => {
    setConfirmState({
      open: true,
      title: "Delete Bike",
      message: "Are you sure you want to delete this bike? This action cannot be undone.",
      onConfirm: async () => {
        try {
          await api.delete(`/bikes/${id}`);
          setBikes((prev) => prev.filter((b) => b.id !== id));
          toast.success("Bike deleted successfully");
        } catch (err) {
          console.error(err);
          toast.error("Delete failed");
        }
      },
    });
  };

  const parseSpecsList = (specsString) => {
    if (!specsString) return [];
    if (specsString.includes(":")) {
      return specsString.split(",").map((s) => s.trim());
    }
    return specsString.split("•").map((s) => s.trim());
  };

  return (
    <div className="bikelist-page-wrapper">
      {/* HEADER SECTION */}
      <section className="bikelist-hero">
        <div className="bikelist-hero-content">
          <div className="bikelist-breadcrumbs">
            <Link to="/">Home</Link>
            <FiChevronRight />
            <Link to="/categories">Categories</Link>
            <FiChevronRight />
            <span>{category ? category.toUpperCase() : "ALL BIKES"}</span>
          </div>

          <h1>
            EXPLORE{" "}
            <span>
              {category ? `${category.toUpperCase()} MOTORCYCLES` : "ALL BIKES"}
            </span>
          </h1>

          <p>
            Browse high-performance bikes engineered for explosive torque, precision handling, and highway comfort.
          </p>
        </div>
      </section>

      {/* CATEGORY FILTER CHIPS BAR */}
      <div className="category-chips-nav">
        <div className="chips-scroll-container">
          {ALL_CATEGORY_CHIPS.map((chip) => {
            const isActive = activeCategoryKey === chip.slug;
            return (
              <button
                key={chip.slug}
                className={`filter-chip-btn ${isActive ? "active" : ""}`}
                onClick={() =>
                  navigate(
                    chip.slug
                      ? `/bikes/${encodeURIComponent(chip.slug)}`
                      : `/bikes`
                  )
                }
              >
                {chip.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* MAIN CONTAINER */}
      <main className="bikelist-main-container">
        <div className="bikelist-status-bar">
          <h3>
            {category ? `${category.toUpperCase()} CATALOG` : "FULL MOTORCYCLE CATALOG"}
            <span className="results-count-badge">{bikes.length} Models Found</span>
          </h3>
        </div>

        {loading ? (
          <div className="bikelist-loading-box">
            <div className="bikelist-spinner"></div>
            <p>Loading motorcycles...</p>
          </div>
        ) : bikes.length === 0 ? (
          <div className="bikelist-empty-box">
            <FiInfo className="info-icon" />
            <h4>No bikes available in this category</h4>
            <p>Try switching to another category tab above.</p>
            <button
              className="bikelist-reset-btn"
              onClick={() => navigate("/bikes")}
            >
              Browse All Bikes
            </button>
          </div>
        ) : (
          <div className="bikelist-cards-grid">
            {bikes.map((bike) => (
              <div
                key={bike.id}
                className="bikelist-card"
                onClick={() => navigate(`/bike/${bike.id}`)}
              >
                <div className="bikelist-image-box">
                  <img
                    src={getImageUrl(bike.imageUrl)}
                    alt={bike.name}
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src =
                        "https://images.pexels.com/photos/6332594/pexels-photo-6332594.jpeg";
                    }}
                  />
                  <span className="bikelist-price-tag">
                    ₹ {Number(bike.price).toLocaleString("en-IN")}
                  </span>
                  <span className="bikelist-rating-tag">
                    <FiStar /> {bike.rating || 4.8}
                  </span>
                </div>

                <div className="bikelist-card-body">
                  <span className="bikelist-brand">{bike.brand || "AUTOVERSE"}</span>
                  <h3 className="bikelist-title">{bike.name}</h3>

                  <p className="bikelist-desc">
                    {bike.description ||
                      "High performance motorcycle engineered for ultimate speed and stability."}
                  </p>

                  {bike.specs && (
                    <div className="bikelist-specs-container">
                      {parseSpecsList(bike.specs).slice(0, 3).map((spec, i) => (
                        <span key={i} className="bikelist-spec-badge">
                          {spec}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="bikelist-card-actions">
                    <button
                      className="bikelist-btn-details"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/bike/${bike.id}`);
                      }}
                    >
                      View Details
                    </button>

                    <button
                      className="bikelist-btn-cart"
                      title="Add to Cart"
                      onClick={(e) => handleAddToCart(e, bike)}
                    >
                      <FiShoppingCart /> Add
                    </button>

                    <button
                      className="bikelist-btn-buy"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/bike/${bike.id}`);
                      }}
                    >
                      Buy <FiZap />
                    </button>
                  </div>

                  {user?.role === "ADMIN" && (
                    <div className="bikelist-admin-controls">
                      <button
                        className="admin-edit-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          const newName = prompt("New Bike Name", bike.name);
                          const newPrice = prompt("New Price", bike.price);
                          if (newName && newPrice) {
                            setBikes((prev) =>
                              prev.map((item) =>
                                item.id === bike.id
                                  ? { ...item, name: newName, price: newPrice }
                                  : item
                              )
                            );
                            toast.success("Bike updated");
                          }
                        }}
                      >
                        <FiEdit /> Edit
                      </button>

                      <button
                        className="admin-delete-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(bike.id);
                        }}
                      >
                        <FiTrash2 /> Delete
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <ConfirmDialog
        open={confirmState.open}
        title={confirmState.title}
        message={confirmState.message}
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={confirmState.onConfirm}
        onCancel={() => setConfirmState((prev) => ({ ...prev, open: false }))}
      />
    </div>
  );
};

export default BikeList;
