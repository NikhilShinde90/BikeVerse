import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../services/api";
import { getImageUrl } from "../utils/urlHelpers";
import {
  FiStar,
  FiZap,
  FiShoppingCart,
  FiArrowRight,
  FiFilter,
  FiInfo,
  FiShield,
  FiTruck,
  FiCheckCircle,
} from "react-icons/fi";
import "../styles/FeaturedPage.css";

const DEFAULT_FEATURED = [
  {
    id: 14,
    name: "Meteor 350",
    brand: "Royal Enfield",
    price: 205000,
    imageUrl: "/Images/meteor350.jpg",
    category: "Cruiser",
    specs: "349cc • 20.2 HP • Petrol",
    rating: 4.8,
  },
  {
    id: 1,
    name: "Kawasaki Ninja H2",
    brand: "Kawasaki",
    price: 3500000,
    imageUrl: "/Images/Ninja H2.png",
    category: "Hypersport",
    specs: "998cc Supercharged • 228 HP",
    rating: 4.9,
  },
  {
    id: 2,
    name: "BMW S1000RR",
    brand: "BMW",
    price: 2200000,
    imageUrl: "/Images/bmw.jpg",
    category: "Superbike",
    specs: "999cc • 207 HP • ShiftCam",
    rating: 4.9,
  },
  {
    id: 3,
    name: "KTM Duke 200",
    brand: "KTM",
    price: 320000,
    imageUrl: "/Images/ktm.jpg",
    category: "Naked Sport",
    specs: "199.5cc • 25 HP • Liquid Cooled",
    rating: 4.7,
  },
  {
    id: 4,
    name: "Tork Kratos R",
    brand: "Tork",
    price: 1870000,
    imageUrl: "/Images/EE.jpg",
    category: "Electric",
    specs: "9 kW Motor • 120 km/h • 180 km Range",
    rating: 4.6,
  },
  {
    id: 5,
    name: "Yamaha R15 V4",
    brand: "Yamaha",
    price: 170000,
    imageUrl: "/Images/rs.jpg",
    category: "Sports",
    specs: "155cc VVA • 18.4 HP • Assist Clutch",
    rating: 4.8,
  },
];

const FeaturedPage = () => {
  const [bikes, setBikes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBrand, setSelectedBrand] = useState("All");
  const [sortBy, setSortBy] = useState("default");
  const navigate = useNavigate();

  useEffect(() => {
    api
      .get("/bikes")
      .then((res) => {
        const data = res.data;
        let fetchedList = [];
        if (Array.isArray(data) && data.length > 0) {
          fetchedList = data;
        } else if (data && data.content && data.content.length > 0) {
          fetchedList = data.content;
        }

        if (fetchedList.length > 0) {
          setBikes(fetchedList);
        } else {
          setBikes(DEFAULT_FEATURED);
        }
      })
      .catch((err) => {
        console.warn("API notice (using default featured bikes):", err);
        setBikes(DEFAULT_FEATURED);
      })
      .finally(() => setLoading(false));
  }, []);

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

    // 2. Sync backend if logged in
    const user = JSON.parse(localStorage.getItem("user"));
    if (user && user.id) {
      try {
        await api.post("/cart", {
          userId: user.id,
          bikeId: bike.id,
          quantity: 1,
        });
      } catch (err) {
        console.warn("Backend cart sync notice:", err);
      }
    }

    // 3. Dispatch Navbar badge event
    window.dispatchEvent(new Event("cartUpdated"));
    toast.success(`${bike.name} added to cart 🛒`);
  };

  // Filter bikes by brand
  const brands = [
    "All",
    ...new Set(bikes.map((b) => b.brand).filter(Boolean)),
  ];

  let displayBikes = bikes.filter((bike) => {
    if (selectedBrand === "All") return true;
    return (bike.brand || "").toLowerCase() === selectedBrand.toLowerCase();
  });

  if (sortBy === "lowToHigh") {
    displayBikes.sort((a, b) => Number(a.price) - Number(b.price));
  } else if (sortBy === "highToLow") {
    displayBikes.sort((a, b) => Number(b.price) - Number(a.price));
  }

  return (
    <div className="featured-page-wrapper">
      {/* HERO BANNER */}
      <section className="featured-hero">
        <div className="featured-hero-badge">
          <FiStar className="star-icon" /> FEATURED SUPERBIKES 2026
        </div>
        <h1>Flagship Performance Machines</h1>
        <p>
          Handpicked high-performance bikes engineered for explosive acceleration, high-speed stability, and premium highway cruising.
        </p>

        {/* STATS BAR */}
        <div className="featured-stats-bar">
          <div className="stat-item">
            <FiShield /> <span>Cashfree Verified Orders</span>
          </div>
          <div className="stat-item">
            <FiTruck /> <span>Doorstep Delivery</span>
          </div>
          <div className="stat-item">
            <FiCheckCircle /> <span>Official Dealer Warranty</span>
          </div>
        </div>
      </section>

      {/* FILTER & SORT CONTROLS */}
      <div className="featured-controls-bar">
        <div className="brand-filters">
          <span className="filter-label">
            <FiFilter /> Brand:
          </span>
          {brands.map((brand) => (
            <button
              key={brand}
              className={`brand-chip ${selectedBrand === brand ? "active" : ""}`}
              onClick={() => setSelectedBrand(brand)}
            >
              {brand}
            </button>
          ))}
        </div>

        <div className="sort-box">
          <label>Sort By:</label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="sort-select"
          >
            <option value="default">Featured Rating</option>
            <option value="lowToHigh">Price: Low to High</option>
            <option value="highToLow">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* MAIN CONTAINER */}
      <main className="featured-container">
        {loading ? (
          <div className="featured-loading">
            <div className="spinner"></div>
            <p>Loading featured motorcycles...</p>
          </div>
        ) : displayBikes.length === 0 ? (
          <div className="featured-empty">
            <FiInfo className="empty-icon" />
            <h3>No bikes match the selected brand filter</h3>
            <button
              className="reset-btn"
              onClick={() => setSelectedBrand("All")}
            >
              Show All Featured Bikes
            </button>
          </div>
        ) : (
          <div className="featured-grid">
            {displayBikes.map((bike) => (
              <div
                key={bike.id}
                className="featured-card"
                onClick={() => navigate(`/bike/${bike.id}`)}
              >
                <div className="card-image-box">
                  <img
                    src={getImageUrl(bike.imageUrl)}
                    alt={bike.name}
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src =
                        "https://images.pexels.com/photos/6332594/pexels-photo-6332594.jpeg";
                    }}
                  />
                  <span className="badge-featured">FEATURED</span>
                  <span className="rating-badge">
                    <FiStar /> {bike.rating || 4.8}
                  </span>
                </div>

                <div className="card-body">
                  <span className="card-brand">{bike.brand}</span>
                  <h3 className="card-title">{bike.name}</h3>

                  <p className="card-specs">
                    {bike.specs || `${bike.engine || "350cc"} • ${bike.category || "Sports"}`}
                  </p>

                  <div className="card-price-row">
                    <div>
                      <span className="price-label">Starting at</span>
                      <h4 className="card-price">
                        ₹ {Number(bike.price).toLocaleString("en-IN")}
                      </h4>
                    </div>

                    <button
                      className="add-cart-icon-btn"
                      title="Add to Cart"
                      onClick={(e) => handleAddToCart(e, bike)}
                    >
                      <FiShoppingCart />
                    </button>
                  </div>

                  <div className="card-actions">
                    <button
                      className="btn-details"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/bike/${bike.id}`);
                      }}
                    >
                      View Details
                    </button>
                    <button
                      className="btn-buy"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/bike/${bike.id}`);
                      }}
                    >
                      Buy Now <FiZap />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default FeaturedPage;
