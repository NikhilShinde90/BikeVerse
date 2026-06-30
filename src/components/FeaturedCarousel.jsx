import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import { useNavigate } from "react-router-dom";
import "swiper/css";
import "swiper/css/navigation";
import "../styles/FeaturedCarousel.css";

const FeaturedCarousel = ({ bikes = [] }) => {
  const navigate = useNavigate();

  return (
    <div className="carousel-section">
      <h2 className="carousel-title">
        Featured <span>Bikes</span>
      </h2>

      {/* EMPTY STATE */}
      {bikes.length === 0 && (
        <div className="carousel-empty">
          <p>No bikes available</p>
        </div>
      )}

      {/* SHOW SWIPER ONLY IF DATA */}
      {bikes.length > 0 && (
        <Swiper
          modules={[Navigation]}
          navigation
          spaceBetween={30}
          breakpoints={{
            320: { slidesPerView: 1 },
            768: { slidesPerView: 2 },
            1024: { slidesPerView: 3 },
          }}
          className="featured-swiper"
        >
          {bikes.map((bike) => (
            <SwiperSlide key={bike.id} className="swiper-slide-custom">
              <div
                className={`carousel-glass-card ${bike.isComingSoon ? "coming-soon-card" : ""}`}
                onClick={() => {
                  if (!bike.isComingSoon) {
                    navigate(`/bike/${bike.id}`);
                  }
                }}
              >
                {bike.isComingSoon && (
                  <span className="badge-coming-soon">Coming Soon</span>
                )}

                <div className="image-wrapper">
                  <img
                    src={bike.imageUrl}
                    alt={bike.name}
                    className="bike-image"
                  />
                  <div className="image-overlay"></div>
                </div>

                <div className="card-info">
                  <h3>{bike.name}</h3>
                  <p className="price">₹ {bike.price.toLocaleString("en-IN")}</p>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      )}

      {/* ALWAYS SHOW BUTTON */}
      <div className="carousel-footer">
        <button
          className="btn-view-all"
          onClick={() => navigate("/featured")}
        >
          View All Bikes
        </button>
      </div>
    </div>
  );
};

export default FeaturedCarousel;