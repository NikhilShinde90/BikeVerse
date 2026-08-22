import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import FeaturedCarousel from "../components/FeaturedCarousel";
import { getAllBikes } from "../services/bikeService";

import {
  FiArrowRight,
  FiCheckCircle,
  FiShield,
  FiZap,
  FiTruck,
} from "react-icons/fi";

import "./Home.css";

const Home = () => {
  const navigate = useNavigate();

  const [bikes, setBikes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBikes = async () => {
      try {
        const data = await getAllBikes();
        setBikes(data || []);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchBikes();
  }, []);

  if (loading) {
    return (
      <main className="home-loading">
        <div className="home-loader"></div>
        <p>Preparing your riding experience...</p>
      </main>
    );
  }

  return (
    <main className="home-container">

      {/* =====================================================
          HERO
      ===================================================== */}

      <section className="home-hero">

        {/* Background decorations */}

        <div className="hero-glow hero-glow-purple"></div>
        <div className="hero-glow hero-glow-pink"></div>
        <div className="hero-glow hero-glow-blue"></div>

        <div className="hero-grid-pattern"></div>


        {/* =================================================
            HERO CONTENT
        ================================================= */}

        <div className="hero-content">

          <span className="hero-badge">
            <span className="badge-dot"></span>
            NEW SEASON • PREMIUM RIDES
          </span>


          <h1>
            Ride Beyond
            <br />

            <span className="hero-gradient-text">
              Ordinary.
            </span>
          </h1>


          <p className="hero-description">
            Discover premium motorcycles designed for
            performance, comfort and unforgettable journeys.
            Find your perfect ride with BikeVerse.
          </p>


          <div className="hero-actions">

            <button
              className="home-primary-btn"
              onClick={() => navigate("/bikes")}
            >
              Explore Bikes
              <FiArrowRight />
            </button>


            <button
              className="home-secondary-btn"
              onClick={() => navigate("/categories")}
            >
              Browse Categories
            </button>

          </div>


          {/* =================================================
              TRUST ITEMS
          ================================================= */}

          <div className="hero-trust">

            <div className="hero-trust-item">

              <div className="trust-icon">
                <FiShield />
              </div>

              <div>
                <strong>Verified</strong>
                <span>Dealers</span>
              </div>

            </div>


            <div className="trust-divider"></div>


            <div className="hero-trust-item">

              <div className="trust-icon">
                <FiCheckCircle />
              </div>

              <div>
                <strong>Secure</strong>
                <span>Payments</span>
              </div>

            </div>


            <div className="trust-divider"></div>


            <div className="hero-trust-item">

              <div className="trust-icon">
                <FiTruck />
              </div>

              <div>
                <strong>Doorstep</strong>
                <span>Delivery</span>
              </div>

            </div>

          </div>

        </div>


        {/* =================================================
            HERO VISUAL
        ================================================= */}

        <div className="hero-visual">

          <div className="hero-ring hero-ring-one"></div>
          <div className="hero-ring hero-ring-two"></div>


          <div className="hero-bike-placeholder">

            <div className="hero-bike-glow"></div>

            <div className="hero-bike-icon">
              🏍️
            </div>

            <span className="hero-floating-label">
              PREMIUM
            </span>

          </div>


          {/* Floating specification card */}

          <div className="floating-card floating-card-top">

            <div className="floating-card-icon">
              <FiZap />
            </div>

            <div>
              <strong>High Performance</strong>
              <span>Engineered to thrill</span>
            </div>

          </div>


          <div className="floating-card floating-card-bottom">

            <div className="mini-stat">
              <strong>120+</strong>
              <span>Bikes</span>
            </div>

            <div className="mini-stat">
              <strong>50+</strong>
              <span>Dealers</span>
            </div>

            <div className="mini-stat">
              <strong>4.9</strong>
              <span>Rating</span>
            </div>

          </div>

        </div>

      </section>


      {/* =====================================================
          HIGHLIGHTS
      ===================================================== */}

      <section className="home-highlights">

        <div className="highlight-heading">

          <span>
            WHY BIKEVERSE
          </span>

          <h2>
            Everything you need
            <br />
            <span>before your next ride.</span>
          </h2>

        </div>


        <div className="highlights-grid">

          <article className="highlight-card">

            <div className="highlight-icon purple">
              <FiZap />
            </div>

            <h3>
              Fast Discovery
            </h3>

            <p>
              Find motorcycles by category,
              budget, brand and performance
              without the hassle.
            </p>

            <button
              onClick={() => navigate("/categories")}
            >
              Explore
              <FiArrowRight />
            </button>

          </article>


          <article className="highlight-card">

            <div className="highlight-icon pink">
              <FiShield />
            </div>

            <h3>
              Trusted Experience
            </h3>

            <p>
              Shop confidently with verified
              dealers, secure checkout and
              transparent orders.
            </p>

            <button
              onClick={() => navigate("/about")}
            >
              Learn More
              <FiArrowRight />
            </button>

          </article>


          <article className="highlight-card">

            <div className="highlight-icon blue">
              <FiTruck />
            </div>

            <h3>
              Smooth Ownership
            </h3>

            <p>
              From purchase to delivery,
              BikeVerse keeps your motorcycle
              journey simple.
            </p>

            <button
              onClick={() => navigate("/contact")}
            >
              Contact Us
              <FiArrowRight />
            </button>

          </article>

        </div>

      </section>


      {/* =====================================================
          FEATURED BIKES
      ===================================================== */}

      <section className="featured-section">

        <div className="featured-heading">

          <div>

            <span className="section-eyebrow">
              CURATED FOR YOU
            </span>

            <h2>
              Featured Bikes
            </h2>

            <p>
              Explore some of the most exciting
              motorcycles available on BikeVerse.
            </p>

          </div>


          <button
            className="view-all-btn"
            onClick={() => navigate("/featured")}
          >
            View All
            <FiArrowRight />
          </button>

        </div>


        <FeaturedCarousel bikes={bikes} />

      </section>

    </main>
  );
};

export default Home;