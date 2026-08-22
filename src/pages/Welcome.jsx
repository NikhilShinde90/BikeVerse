import { useState } from "react";
import { useNavigate } from "react-router-dom";

import FeaturedCarousel from "../components/FeaturedCarousel";

import {
  FiArrowRight,
  FiCheck,
  FiShield,
  FiTruck,
  FiZap,
  FiStar,
} from "react-icons/fi";

import "../styles/Welcome.css";

const Welcome = () => {
  const navigate = useNavigate();

  const [bikes] = useState([
    {
      id: 1,
      name: "BMW S1000RR",
      price: 2200000,
      imageUrl: "/Images/bmw.jpg",
      isComingSoon: false,
    },
    {
      id: 2,
      name: "KTM Duke 200",
      price: 320000,
      imageUrl: "/Images/KTM Duke 200.jpg",
      isComingSoon: false,
    },
    {
      id: 3,
      name: "Yamaha R15",
      price: 170000,
      imageUrl: "/Images/R15.jpg",
      isComingSoon: true,
    },
    {
      id: 4,
      name: "Kawasaki Ninja H2",
      price: 3500000,
      imageUrl: "/Images/Ninja H2.png",
      isComingSoon: false,
    },
  ]);

  return (
    <main className="welcome-page">

      {/* =====================================================
          HERO
      ===================================================== */}

      <section className="welcome-hero">

        {/* Background effects */}

        <div className="welcome-glow welcome-glow-purple"></div>
        <div className="welcome-glow welcome-glow-pink"></div>
        <div className="welcome-glow welcome-glow-blue"></div>

        <div className="welcome-grid"></div>


        {/* =================================================
            LEFT CONTENT
        ================================================= */}

        <div className="welcome-content">

          <div className="welcome-brand">

            <span className="welcome-brand-mark">
              B
            </span>

            <span>
              Bike<span>Verse</span>
            </span>

          </div>


          <div className="welcome-eyebrow">

            <span></span>

            PREMIUM MOTORCYCLE PLATFORM

          </div>


          <h1>

            Your next
            <br />

            <span className="welcome-gradient">
              ride starts
            </span>

            <br />

            here.

          </h1>


          <p className="welcome-description">

            Discover premium motorcycles, compare
            specifications, connect with trusted dealers,
            and find the perfect bike for your next journey.

          </p>


          {/* BUTTONS */}

          <div className="welcome-actions">

            <button
              className="welcome-primary-btn"
              onClick={() => navigate("/bikes")}
            >

              Explore Bikes

              <FiArrowRight />

            </button>


            <button
              className="welcome-secondary-btn"
              onClick={() => navigate("/categories")}
            >

              Browse Categories

            </button>

          </div>


          {/* =================================================
              BENEFITS
          ================================================= */}

          <div className="welcome-benefits">

            <div className="welcome-benefit">

              <span>
                <FiCheck />
              </span>

              <p>
                Explore premium motorcycles
              </p>

            </div>


            <div className="welcome-benefit">

              <span>
                <FiCheck />
              </span>

              <p>
                Compare bikes and specifications
              </p>

            </div>


            <div className="welcome-benefit">

              <span>
                <FiCheck />
              </span>

              <p>
                Buy from verified dealers
              </p>

            </div>

          </div>

        </div>


        {/* =================================================
            RIGHT VISUAL
        ================================================= */}

        <div className="welcome-visual">

          <div className="visual-orbit orbit-one"></div>

          <div className="visual-orbit orbit-two"></div>


          <div className="bike-glass">

            <div className="bike-glow"></div>

            <img
              src="/Images/bmw.jpg"
              alt="Premium motorcycle"
            />

          </div>


          {/* PERFORMANCE CARD */}

          <div className="floating-performance">

            <div className="performance-icon">
              <FiZap />
            </div>

            <div>

              <span>
                PERFORMANCE
              </span>

              <strong>
                207 HP
              </strong>

            </div>

          </div>


          {/* RATING CARD */}

          <div className="floating-rating">

            <div className="rating-star">
              <FiStar />
            </div>

            <div>

              <strong>
                4.9
              </strong>

              <span>
                Rider Rating
              </span>

            </div>

          </div>


          {/* MINI STATS */}

          <div className="floating-stats">

            <div>
              <strong>120+</strong>
              <span>Bikes</span>
            </div>

            <div>
              <strong>50+</strong>
              <span>Dealers</span>
            </div>

            <div>
              <strong>10K+</strong>
              <span>Riders</span>
            </div>

          </div>

        </div>

      </section>


      {/* =====================================================
          TRUST BAR
      ===================================================== */}

      <section className="welcome-trust">

        <div className="trust-item">

          <div className="trust-icon">
            <FiShield />
          </div>

          <div>
            <strong>Verified Dealers</strong>
            <span>Trusted motorcycle sellers</span>
          </div>

        </div>


        <div className="trust-item">

          <div className="trust-icon">
            <FiTruck />
          </div>

          <div>
            <strong>Doorstep Delivery</strong>
            <span>Simple & reliable delivery</span>
          </div>

        </div>


        <div className="trust-item">

          <div className="trust-icon">
            <FiZap />
          </div>

          <div>
            <strong>Premium Selection</strong>
            <span>Curated motorcycles</span>
          </div>

        </div>

      </section>


      {/* =====================================================
          FEATURED
      ===================================================== */}

      <section className="welcome-featured">

        <div className="welcome-section-heading">

          <div>

            <span>
              CURATED FOR RIDERS
            </span>

            <h2>
              Featured Bikes
            </h2>

            <p>
              Discover some of the most exciting
              motorcycles available on BikeVerse.
            </p>

          </div>


          <button
            onClick={() => navigate("/featured")}
          >

            View All

            <FiArrowRight />

          </button>

        </div>


        <FeaturedCarousel bikes={bikes} />

      </section>


      {/* =====================================================
          DEALER CTA
      ===================================================== */}

      <section className="welcome-dealer">

        <div className="dealer-glow"></div>

        <div className="dealer-content">

          <span>
            FOR DEALERS
          </span>

          <h2>
            Grow your motorcycle
            <br />
            business with BikeVerse.
          </h2>

          <p>
            Reach thousands of riders, manage your
            inventory and grow your dealership.
          </p>

          <button
            onClick={() => navigate("/login/dealer")}
          >

            Dealer Portal

            <FiArrowRight />

          </button>

        </div>


        <div className="dealer-stat-card">

          <strong>
            50+
          </strong>

          <span>
            Verified Dealers
          </span>

          <div className="dealer-line"></div>

          <strong>
            10K+
          </strong>

          <span>
            Active Riders
          </span>

        </div>

      </section>

    </main>
  );
};

export default Welcome;