import { useEffect, useMemo, useState } from "react";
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
  FiShield,
  FiTruck,
  FiCheckCircle,
  FiGrid,
} from "react-icons/fi";

import "../styles/FeaturedPage.css";

/* =========================================================
   DEFAULT FEATURED BIKES
========================================================= */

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

/* =========================================================
   BIKE-SPECIFIC FALLBACK IMAGES
========================================================= */

const FEATURED_FALLBACK_IMAGES = {
  "Meteor 350": "/Images/meteor350.jpg",
  "Kawasaki Ninja H2": "/Images/Ninja H2.png",
  "BMW S1000RR": "/Images/bmw.jpg",
  "KTM Duke 200": "/Images/ktm.jpg",
  "Tork Kratos R": "/Images/EE.jpg",
  "Yamaha R15 V4": "/Images/rs.jpg",
};

/* =========================================================
   COMPONENT
========================================================= */

const FeaturedPage = () => {
  const navigate = useNavigate();

  const [bikes, setBikes] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedBrand, setSelectedBrand] = useState("All");
  const [sortBy, setSortBy] = useState("default");

  /* =======================================================
     GET FALLBACK IMAGE
  ======================================================= */

  const getFallbackImage = (bike) => {
    if (!bike) {
      return "/Images/meteor350.jpg";
    }

    const bikeName = (bike.name || "").trim();

    return (
      FEATURED_FALLBACK_IMAGES[bikeName] ||
      "/Images/meteor350.jpg"
    );
  };

  /* =======================================================
     IMAGE ERROR HANDLER
  ======================================================= */

  const handleImageError = (event, bike) => {
    event.currentTarget.onerror = null;

    event.currentTarget.src = getFallbackImage(bike);
  };

  /* =======================================================
     FETCH BIKES
  ======================================================= */

  useEffect(() => {
    const fetchBikes = async () => {
      try {
        const res = await api.get("/bikes");

        const data = res.data;

        let fetchedList = [];

        if (Array.isArray(data)) {
          fetchedList = data;
        } else if (
          data &&
          Array.isArray(data.content)
        ) {
          fetchedList = data.content;
        }

        if (fetchedList.length > 0) {
          setBikes(fetchedList);
        } else {
          setBikes(DEFAULT_FEATURED);
        }
      } catch (error) {
        console.warn(
          "API notice - using default featured bikes:",
          error
        );

        setBikes(DEFAULT_FEATURED);
      } finally {
        setLoading(false);
      }
    };

    fetchBikes();
  }, []);

  /* =======================================================
     HERO BIKE
  ======================================================= */

  const heroBike = useMemo(() => {
    return (
      bikes.find(
        (bike) =>
          (bike.brand || "").toLowerCase() === "bmw"
      ) ||
      bikes[0] ||
      DEFAULT_FEATURED[2]
    );
  }, [bikes]);

  /* =======================================================
     ADD TO CART
  ======================================================= */

  const handleAddToCart = async (event, bike) => {
    event.stopPropagation();

    if (!bike) return;

    try {
      let cart =
        JSON.parse(
          localStorage.getItem("cart")
        ) || [];

      const existingIndex = cart.findIndex(
        (item) =>
          String(
            item.id || item.bikeId
          ) === String(bike.id)
      );

      if (existingIndex !== -1) {
        cart[existingIndex].quantity =
          (Number(
            cart[existingIndex].quantity
          ) || 1) + 1;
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

      /* Backend sync */

      const user = JSON.parse(
        localStorage.getItem("user")
      );

      if (user?.id) {
        try {
          await api.post("/cart", {
            userId: user.id,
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
    } catch (error) {
      console.error(error);

      toast.error(
        "Unable to add bike to cart"
      );
    }
  };

  /* =======================================================
     BRANDS
  ======================================================= */

  const brands = useMemo(() => {
    const uniqueBrands = [
      ...new Set(
        bikes
          .map((bike) => bike.brand)
          .filter(Boolean)
      ),
    ];

    return ["All", ...uniqueBrands];
  }, [bikes]);

  /* =======================================================
     FILTER + SORT
  ======================================================= */

  const displayBikes = useMemo(() => {
    let result = [...bikes];

    if (selectedBrand !== "All") {
      result = result.filter(
        (bike) =>
          (bike.brand || "").toLowerCase() ===
          selectedBrand.toLowerCase()
      );
    }

    if (sortBy === "lowToHigh") {
      result.sort(
        (a, b) =>
          Number(a.price || 0) -
          Number(b.price || 0)
      );
    }

    if (sortBy === "highToLow") {
      result.sort(
        (a, b) =>
          Number(b.price || 0) -
          Number(a.price || 0)
      );
    }

    if (sortBy === "rating") {
      result.sort(
        (a, b) =>
          Number(b.rating || 0) -
          Number(a.rating || 0)
      );
    }

    return result;
  }, [
    bikes,
    selectedBrand,
    sortBy,
  ]);

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className="featured-page-wrapper">

      {/* ===================================================
          HERO
      =================================================== */}

      <section className="featured-hero">

        {/* GLOWS */}

        <div
          className="
            featured-glow
            featured-glow-purple
          "
        />

        <div
          className="
            featured-glow
            featured-glow-pink
          "
        />

        <div
          className="
            featured-glow
            featured-glow-blue
          "
        />

        {/* GRID BACKGROUND */}

        <div className="featured-grid-bg" />

        {/* =================================================
            HERO CONTENT
        ================================================= */}

        <div className="featured-hero-content">

          <span className="featured-hero-badge">
            <FiStar />
            FEATURED COLLECTION 2026
          </span>

          <h1>
            Flagship
            <br />
            <span>
              Performance Machines
            </span>
          </h1>

          <p>
            Handpicked motorcycles for riders
            who expect more. Discover premium
            machines engineered for explosive
            performance, refined comfort and
            unforgettable rides.
          </p>

          {/* BUTTONS */}

          <div className="featured-hero-actions">

            <button
              className="featured-primary-btn"
              onClick={() =>
                navigate("/bikes")
              }
            >
              Explore All Bikes
              <FiArrowRight />
            </button>

            <button
              className="featured-secondary-btn"
              onClick={() =>
                navigate("/categories")
              }
            >
              Browse Categories
            </button>

          </div>

          {/* STATS */}

          <div className="featured-stats-bar">

            <div className="stat-item">

              <FiShield />

              <div>
                <strong>
                  Verified
                </strong>

                <span>
                  Dealer Partners
                </span>
              </div>

            </div>

            <div className="stat-item">

              <FiTruck />

              <div>
                <strong>
                  Doorstep
                </strong>

                <span>
                  Delivery
                </span>
              </div>

            </div>

            <div className="stat-item">

              <FiCheckCircle />

              <div>
                <strong>
                  Official
                </strong>

                <span>
                  Warranty
                </span>
              </div>

            </div>

          </div>

        </div>

        {/* =================================================
            HERO BIKE VISUAL
        ================================================= */}

        <div className="featured-hero-visual">

          <div
            className="
              featured-orbit
              orbit-large
            "
          />

          <div
            className="
              featured-orbit
              orbit-small
            "
          />

          <div className="featured-bike-glass">

            <div className="featured-bike-glow" />

            <img
              src={
                heroBike?.imageUrl
                  ? getImageUrl(
                      heroBike.imageUrl
                    )
                  : getFallbackImage(
                      heroBike
                    )
              }
              alt={
                heroBike?.name ||
                "Featured motorcycle"
              }
              onError={(event) =>
                handleImageError(
                  event,
                  heroBike
                )
              }
            />

          </div>

          {/* RATING */}

          <div className="featured-floating-rating">

            <div className="floating-star">
              <FiStar />
            </div>

            <div>

              <strong>
                {heroBike?.rating || 4.9}
              </strong>

              <span>
                Rider Rating
              </span>

            </div>

          </div>

          {/* PERFORMANCE */}

          <div className="featured-floating-performance">

            <FiZap />

            <div>

              <span>
                PERFORMANCE
              </span>

              <strong>
                {heroBike?.specs
                  ? heroBike.specs.split("•")[0]
                  : "999 CC"}
              </strong>

            </div>

          </div>

        </div>

      </section>

      {/* ===================================================
          FILTER SECTION
      =================================================== */}

      <section className="featured-filter-section">

        <div className="featured-filter-container">

          {/* BRAND FILTER */}

          <div className="brand-filters">

            <span className="filter-label">

              <FiFilter />

              Brand

            </span>

            {brands.map((brand) => (

              <button
                key={brand}
                type="button"
                className={`
                  brand-chip
                  ${
                    selectedBrand === brand
                      ? "active"
                      : ""
                  }
                `}
                onClick={() =>
                  setSelectedBrand(brand)
                }
              >
                {brand}
              </button>

            ))}

          </div>

          {/* SORT */}

          <div className="sort-box">

            <label htmlFor="featured-sort">
              Sort By:
            </label>

            <select
              id="featured-sort"
              value={sortBy}
              onChange={(event) =>
                setSortBy(
                  event.target.value
                )
              }
              className="sort-select"
            >

              <option value="default">
                Featured
              </option>

              <option value="rating">
                Rating
              </option>

              <option value="lowToHigh">
                Price: Low to High
              </option>

              <option value="highToLow">
                Price: High to Low
              </option>

            </select>

          </div>

        </div>

      </section>

      {/* ===================================================
          MAIN FEATURED BIKES
      =================================================== */}

      <main className="featured-container">

        {/* SECTION HEADING */}

        <div className="featured-section-heading">

          <div>

            <span>
              CURATED FOR YOU
            </span>

            <h2>
              Featured Bikes
            </h2>

            <p>
              Premium motorcycles selected
              for performance and style.
            </p>

          </div>

          <div className="bike-count">

            {displayBikes.length} Bikes

          </div>

        </div>

        {/* =================================================
            LOADING
        ================================================= */}

        {loading ? (

          <div className="featured-loading">

            <div className="spinner" />

            <h3>
              Loading Featured Bikes
            </h3>

            <p>
              Finding the best motorcycles
              for you...
            </p>

          </div>

        ) : displayBikes.length === 0 ? (

          /* =================================================
              EMPTY
          ================================================= */

          <div className="featured-empty">

            <FiGrid className="empty-icon" />

            <h3>
              No bikes found
            </h3>

            <p>
              No bikes are available for
              the selected brand.
            </p>

            <button
              className="reset-btn"
              onClick={() =>
                setSelectedBrand("All")
              }
            >
              Show All Bikes
            </button>

          </div>

        ) : (

          /* =================================================
              BIKE GRID
          ================================================= */

          <div className="featured-grid">

            {displayBikes.map((bike) => (

              <article
                key={bike.id}
                className="featured-card"
                onClick={() =>
                  navigate(
                    `/bike/${bike.id}`
                  )
                }
              >

                {/* IMAGE */}

                <div className="card-image-box">

                  <img
                    src={
                      bike?.imageUrl
                        ? getImageUrl(
                            bike.imageUrl
                          )
                        : getFallbackImage(
                            bike
                          )
                    }
                    alt={
                      bike.name ||
                      "Featured bike"
                    }
                    onError={(event) =>
                      handleImageError(
                        event,
                        bike
                      )
                    }
                  />

                  <div className="image-gradient" />

                  {/* FEATURED */}

                  <span className="badge-featured">
                    FEATURED
                  </span>

                  {/* RATING */}

                  <span className="rating-badge">

                    <FiStar />

                    {bike.rating || 4.8}

                  </span>

                  {/* CART */}

                  <button
                    type="button"
                    className="image-cart-btn"
                    title="Add to Cart"
                    aria-label={`Add ${bike.name} to cart`}
                    onClick={(event) =>
                      handleAddToCart(
                        event,
                        bike
                      )
                    }
                  >

                    <FiShoppingCart />

                  </button>

                </div>

                {/* =================================================
                    CARD BODY
                ================================================= */}

                <div className="card-body">

                  <span className="card-brand">
                    {bike.brand ||
                      "BikeVerse"}
                  </span>

                  <h3 className="card-title">
                    {bike.name}
                  </h3>

                  <p className="card-specs">

                    {bike.specs ||
                      `${bike.engine || "350cc"} • ${
                        bike.category ||
                        "Sports"
                      }`}

                  </p>

                  {/* PRICE */}

                  <div className="card-price-row">

                    <div>

                      <span className="price-label">
                        Starting From
                      </span>

                      <h4 className="card-price">

                        ₹{" "}
                        {Number(
                          bike.price || 0
                        ).toLocaleString(
                          "en-IN"
                        )}

                      </h4>

                    </div>

                  </div>

                  {/* ACTIONS */}

                  <div className="card-actions">

                    <button
                      type="button"
                      className="btn-details"
                      onClick={(event) => {

                        event.stopPropagation();

                        navigate(
                          `/bike/${bike.id}`
                        );

                      }}
                    >
                      View Details
                    </button>

                    <button
                      type="button"
                      className="btn-buy"
                      onClick={(event) => {

                        event.stopPropagation();

                        navigate(
                          `/bike/${bike.id}`
                        );

                      }}
                    >
                      Buy Now
                      <FiZap />

                    </button>

                  </div>

                </div>

              </article>

            ))}

          </div>

        )}

      </main>

    </div>
  );
};

export default FeaturedPage;