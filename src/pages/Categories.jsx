import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import {
  FiZap,
  FiCompass,
  FiArrowRight,
  FiCheckCircle,
  FiGrid,
  FiLayers,
} from "react-icons/fi";
import "../styles/Categories.css";

// IMAGES
import sportImg from "../assets/categories/sport.jpg";
import cruiserImg from "../assets/categories/cruiser.jpg";
import electricImg from "../assets/categories/electric.jpg";
import adventureImg from "../assets/categories/adventure.jpg";

const DEFAULT_CATEGORIES = [
  {
    id: 1,
    name: "Sport",
    title: "SPORTS & HYPERSPORT BIKES",
    description:
      "Aerodynamic, high-revving track machines built for maximum speed, razor-sharp cornering, and explosive acceleration.",
    imageUrl: sportImg,
    badge: "Track Ready",
    count: "12+ Models",
    highlights: ["Supercharged Power", "Lean ABS", "Aerodynamic Wings"],
  },
  {
    id: 2,
    name: "Cruiser",
    title: "HIGHWAY CRUISERS & TOURING",
    description:
      "Relaxed ergonomics, low seat heights, and deep exhaust rumbles designed for endless open-highway road trips.",
    imageUrl: cruiserImg,
    badge: "Long Distance",
    count: "8+ Models",
    highlights: ["Low Seat Height", "High Low-End Torque", "Touring Comfort"],
  },
  {
    id: 3,
    name: "Electric",
    title: "NEXT-GEN ELECTRIC MOTORCYCLES",
    description:
      "Instant 100% torque from 0 RPM, zero tailpipe emissions, fast charging, and futuristic smart digital dashboards.",
    imageUrl: electricImg,
    badge: "Zero Emissions",
    count: "6+ Models",
    highlights: ["Instant Torque", "800V Rapid Charge", "Smart Connectivity"],
  },
  {
    id: 4,
    name: "Adventure",
    title: "DUAL-SPORT & OFF-ROAD ADVENTURE",
    description:
      "Long-travel suspension, spoked wheels, and high ground clearance to conquer mountain passes and gravel trails.",
    imageUrl: adventureImg,
    badge: "All Terrain",
    count: "5+ Models",
    highlights: ["Long-Travel Damping", "Switchable ABS", "Rugged Crash Guards"],
  },
];

const Categories = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const categoryImages = {
    sport: sportImg,
    sports: sportImg,
    cruiser: cruiserImg,
    electric: electricImg,
    adventure: adventureImg,
  };

  useEffect(() => {
    api
      .get("/categories")
      .then((res) => {
        const data = res.data;
        let fetched = [];
        if (Array.isArray(data) && data.length > 0) {
          fetched = data;
        }

        if (fetched.length > 0) {
          setCategories(fetched);
        } else {
          setCategories(DEFAULT_CATEGORIES);
        }
      })
      .catch((err) => {
        console.warn("API notice (using default categories):", err);
        setCategories(DEFAULT_CATEGORIES);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="categories-page-wrapper">
      {/* HERO BANNER */}
      <section className="categories-hero">
        <div className="hero-overlay-glow"></div>
        <div className="hero-content">
          <span className="hero-badge">
            <FiLayers /> BikeVerse Classifications
          </span>
          <h1>Explore Motorcycle Categories</h1>
          <p>
            Find the perfect riding machine matched to your performance demands, riding posture, and terrain preference.
          </p>
        </div>
      </section>

      {/* MAIN CONTENT */}
      <main className="categories-main-container">
        <div className="categories-header-row">
          <h3>
            <FiGrid /> Available Bike Categories
          </h3>
          <span className="cat-count-pill">{categories.length} Categories</span>
        </div>

        {loading ? (
          <div className="categories-loading">
            <div className="cat-spinner"></div>
            <p>Loading categories...</p>
          </div>
        ) : (
          <div className="categories-card-grid">
            {categories.map((cat) => {
              const catKey = (cat.name || "").toLowerCase();
              const catImg =
                cat.imageUrl || categoryImages[catKey] || sportImg;
              const catTitle =
                cat.title || `${(cat.name || "").toUpperCase()} BIKES`;
              const catBadge = cat.badge || "Featured Class";
              const catCount = cat.count || "Available Models";
              const highlights = cat.highlights || [
                "Tested Performance",
                "Official Warranty",
                "Doorstep Delivery",
              ];

              return (
                <div
                  key={cat.id || cat.name}
                  className="cat-card-item"
                  onClick={() =>
                    navigate(
                      `/bikes/${encodeURIComponent((cat.name || "").toLowerCase())}`
                    )
                  }
                >
                  <div className="cat-image-box">
                    <img
                      src={catImg}
                      alt={cat.name}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = sportImg;
                      }}
                    />
                    <div className="cat-image-overlay"></div>

                    <span className="cat-badge-top">{catBadge}</span>
                    <span className="cat-count-badge">{catCount}</span>
                  </div>

                  <div className="cat-card-body">
                    <h4>{catTitle}</h4>
                    <p className="cat-desc">{cat.description}</p>

                    <div className="cat-highlights-list">
                      {highlights.map((item, idx) => (
                        <span key={idx} className="highlight-pill">
                          <FiCheckCircle /> {item}
                        </span>
                      ))}
                    </div>

                    <button
                      className="cat-explore-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(
                          `/bikes/${encodeURIComponent(
                            (cat.name || "").toLowerCase()
                          )}`
                        );
                      }}
                    >
                      Explore {cat.name} Bikes <FiArrowRight />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default Categories;