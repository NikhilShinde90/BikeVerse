import { Swiper, SwiperSlide } from "swiper/react";
import {
  Navigation,
  Pagination,
  Autoplay,
  A11y,
} from "swiper/modules";

import { useNavigate } from "react-router-dom";
import { getImageUrl } from "../utils/urlHelpers";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

import "../styles/FeaturedCarousel.css";
import { motion } from "framer-motion";

const FeaturedCarousel = ({ bikes = [] }) => {
  const navigate = useNavigate();

  const resolveImage = (url) => {
    if (!url) {
      return "https://via.placeholder.com/500x350?text=No+Image";
    }

    return getImageUrl(url);
  };

  const handleViewDetails = (bike) => {
    if (!bike.isComingSoon) {
      navigate(`/bike/${bike.id}`);
    }
  };

  const handleBuyNow = (bike) => {
    if (!bike.isComingSoon) {
      navigate(`/bike/${bike.id}`);
    }
  };

  return (
    <section className="carousel-section">
      <div className="carousel-header">
        <h2 className="carousel-title">
           <span>All Bikes</span>
        </h2>

        <p className="carousel-subtitle">
          Explore premium motorcycles from India's leading brands.
        </p>
      </div>

      {bikes.length === 0 ? (
        <div className="carousel-empty">
          <h3>No Featured Bikes Available</h3>
          <p>Please check back later.</p>
        </div>
      ) : (
        <Swiper
          modules={[Navigation, Pagination, Autoplay, A11y]}
          navigation
          pagination={{
            clickable: true,
            dynamicBullets: true,
          }}
          autoplay={{
            delay: 3500,
            disableOnInteraction: false,
          }}
          loop={bikes.length > 4}
          speed={700}
          spaceBetween={25}
          breakpoints={{
            320: {
              slidesPerView: 1,
            },
            576: {
              slidesPerView: 1,
            },
            768: {
              slidesPerView: 2,
            },
            992: {
              slidesPerView: 3,
            },
            1400: {
              slidesPerView: 4,
            },
          }}
          className="featured-swiper"
        >
          {bikes.map((bike) => (
            <SwiperSlide key={bike.id}>
              <motion.div whileHover={{ y: -6 }} transition={{ duration: 0.2 }}>
              <div
                className={`carousel-glass-card ${
                  bike.isComingSoon ? "coming-soon-card" : ""
                }`}
              >
                {bike.isComingSoon && (
                  <span className="badge-coming-soon">
                    Coming Soon
                  </span>
                )}

                <div className="image-wrapper">
                  <img
                    src={resolveImage(bike.imageUrl)}
                    alt={bike.name}
                    className="bike-image"
                    loading="lazy"
                  />
                </div>

                <div className="card-info">
                  <span className="brand-name">
                    {bike.brand}
                  </span>

                  <h3>{bike.name}</h3>

                  <p className="price">
                    ₹ {bike.price?.toLocaleString("en-IN")}
                  </p>

                  <div className="card-buttons">
                    <button
                      className="btn-details"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleViewDetails(bike);
                      }}
                    >
                      View Details
                    </button>

                    {!bike.isComingSoon ? (
                      <button
                        className="btn-buy"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleBuyNow(bike);
                        }}
                      >
                        Buy Now
                      </button>
                    ) : (
                      <button
                        className="btn-buy disabled-btn"
                        disabled
                      >
                        Coming Soon
                      </button>
                    )}
                  </div>
                </div>
              </div>
              </motion.div>
            </SwiperSlide>
          ))}
        </Swiper>
      )}

      <div className="carousel-footer">
        <button
          className="btn-view-all"
          onClick={() => navigate("/bikes")}
        >
          View All Bikes
        </button>
      </div>
    </section>
  );
};

export default FeaturedCarousel;