import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  FiHeart,
  FiShoppingCart,
  FiZap,
  FiArrowRight,
  FiStar,
  FiCheckCircle,
} from "react-icons/fi";

import { getImageUrl } from "../utils/urlHelpers";
import "../styles/FeaturedCarousel.css";

const FeaturedCarousel = ({ bikes = [] }) => {
  const navigate = useNavigate();

  const handleAddToCart = (e, bike) => {
    e.stopPropagation();

    if (!bike) return;

    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    const existingIndex = cart.findIndex(
      (item) =>
        String(item.id || item.bikeId) === String(bike.id)
    );

    if (existingIndex !== -1) {
      cart[existingIndex].quantity =
        (Number(cart[existingIndex].quantity) || 1) + 1;
    } else {
      cart.push({
        id: bike.id,
        bikeId: bike.id,
        name: bike.name,
        bikeName: bike.name,
        brand: bike.brand,
        price: Number(bike.price) || 0,
        imageUrl: bike.imageUrl || "",
        quantity: 1,
      });
    }

    localStorage.setItem("cart", JSON.stringify(cart));

    window.dispatchEvent(new Event("cartUpdated"));

    toast.success(`${bike.name} added to cart 🛒`);
  };

  const handleBikeClick = (bike) => {
    if (!bike?.id) return;

    navigate(`/bike/${bike.id}`);
  };

  if (!bikes || bikes.length === 0) {
    return (
      <section className="featured-carousel-section">
        <div className="featured-carousel-header">
          <div>
            <span className="featured-eyebrow">
              CURATED FOR YOU
            </span>

            <h2>
              Featured <span>Bikes</span>
            </h2>

            <p>
              Handpicked motorcycles for riders who expect more.
            </p>
          </div>

          <button
            className="featured-view-all-btn"
            onClick={() => navigate("/featured")}
          >
            View All Bikes
            <FiArrowRight />
          </button>
        </div>

        <div className="featured-empty">
          <p>No featured bikes available.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="featured-carousel-section">

      {/* ==============================
          HEADER
      ============================== */}

      <div className="featured-carousel-header">

        <div className="featured-heading">

          <span className="featured-eyebrow">
            CURATED FOR YOU
          </span>

          <h2>
            Featured <span>Bikes</span>
          </h2>

          <p>
            Handpicked motorcycles for riders who expect more.
          </p>

        </div>

        <button
          className="featured-view-all-btn"
          onClick={() => navigate("/featured")}
        >
          View All Bikes
          <FiArrowRight />
        </button>

      </div>

      {/* ==============================
          BIKE CARDS
      ============================== */}

      <div className="featured-carousel">

        {bikes.slice(0, 8).map((bike) => {

          const imageUrl = getImageUrl(bike.imageUrl);

          const price = Number(bike.price) || 0;

          const rating = bike.rating || 4.8;

          const specs =
            bike.specs ||
            `${bike.engine || "350cc"} • ${
              bike.category || "Performance"
            }`;

          return (
            <article
              key={bike.id}
              className="featured-carousel-card"
              onClick={() => handleBikeClick(bike)}
            >

              {/* ==============================
                  IMAGE
              ============================== */}

              <div className="featured-card-image">

                <img
                  src={imageUrl}
                  alt={bike.name || "Bike"}
                  loading="lazy"
                  onError={(e) => {

                    console.warn(
                      "Featured bike image failed:",
                      bike.imageUrl
                    );

                    e.currentTarget.onerror = null;

                    e.currentTarget.src =
                      "https://via.placeholder.com/600x400?text=BikeVerse";
                  }}
                />

                {/* FEATURED BADGE */}

                <span className="featured-card-badge">
                  FEATURED
                </span>

                {/* FAVORITE */}

                <button
                  className="featured-heart-btn"
                  title="Add to wishlist"
                  onClick={(e) => {
                    e.stopPropagation();

                    toast.info(
                      `${bike.name} added to wishlist ❤️`
                    );
                  }}
                >
                  <FiHeart />
                </button>

                {/* RATING */}

                <div className="featured-rating">

                  <FiStar />

                  <span>{rating}</span>

                </div>

                {/* CART */}

                <button
                  className="featured-cart-btn"
                  title="Add to cart"
                  onClick={(e) =>
                    handleAddToCart(e, bike)
                  }
                >
                  <FiShoppingCart />
                </button>

              </div>

              {/* ==============================
                  CARD BODY
              ============================== */}

              <div className="featured-card-body">

                {/* BRAND */}

                <span className="featured-brand">

                  {bike.brand || "BIKEVERSE"}

                </span>

                {/* VERIFIED */}

                <div className="featured-verified">

                  <FiCheckCircle />

                  <span>BikeVerse Verified</span>

                </div>

                {/* NAME */}

                <h3 className="featured-bike-name">

                  {bike.name || "Premium Motorcycle"}

                </h3>

                {/* SPECS */}

                <p className="featured-bike-specs">

                  {specs}

                </p>

                {/* PRICE */}

                <div className="featured-price-section">

                  <div>

                    <span className="featured-price-label">
                      STARTING FROM
                    </span>

                    <strong className="featured-price">

                      ₹ {price.toLocaleString("en-IN")}

                    </strong>

                  </div>

                  <button
                    className="featured-small-cart"
                    title="Add to cart"
                    onClick={(e) =>
                      handleAddToCart(e, bike)
                    }
                  >
                    <FiShoppingCart />
                  </button>

                </div>

                {/* ACTIONS */}

                <div className="featured-card-actions">

                  <button
                    className="featured-details-btn"
                    onClick={(e) => {
                      e.stopPropagation();

                      navigate(`/bike/${bike.id}`);
                    }}
                  >
                    View Details
                  </button>

                  <button
                    className="featured-buy-btn"
                    onClick={(e) => {
                      e.stopPropagation();

                      navigate(`/bike/${bike.id}`);
                    }}
                  >
                    Buy Now
                    <FiZap />
                  </button>

                </div>

              </div>

            </article>
          );
        })}

      </div>

    </section>
  );
};

export default FeaturedCarousel;