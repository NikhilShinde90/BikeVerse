import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import FeaturedCarousel from "../components/FeaturedCarousel";
import "./Home.css";
import { getAllBikes } from "../services/bikeService";

const Home = () => {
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
    return <h2 className="loading">Loading bikes...</h2>;
  }

  const navigate = useNavigate();

  return (
    <div className="home-container">
      <section className="hero">
        <div>
          <span className="hero-badge">New Season • Premium Rides</span>
          <h1>Ride Beyond</h1>
          <p>Discover performance, comfort, and style in one seamless bike marketplace.</p>
          <div className="hero-actions">
            <button className="btn-primary" onClick={() => navigate("/bikes")}>
              Explore Bikes
            </button>
            <button className="btn-outline hero-btn-secondary" onClick={() => navigate("/categories")}>
              Browse Categories
            </button>
          </div>
          <div className="stats-grid">
            <div className="stat-card">
              <strong>120+</strong>
              <span>Premium bikes</span>
            </div>
            <div className="stat-card">
              <strong>4.9/5</strong>
              <span>Happy riders</span>
            </div>
            <div className="stat-card">
              <strong>24/7</strong>
              <span>Support</span>
            </div>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-card">
            <h3>Why riders love AutoVerse</h3>
            <p>Curated collections, smooth checkout, and trusted support for every journey.</p>
            <button className="btn-outline" onClick={() => navigate("/contact")}>
              Contact Us
            </button>
          </div>
        </div>
      </section>

      <div className="highlights">
        <div className="highlight-card">
          <h3>Fast discovery</h3>
          <p>Browse bikes by category, budget, and performance in a few clicks.</p>
        </div>
        <div className="highlight-card">
          <h3>Trusted experience</h3>
          <p>Secure checkout and transparent order tracking for a confident purchase.</p>
        </div>
        <div className="highlight-card">
          <h3>Built for comfort</h3>
          <p>Every detail is designed to feel intuitive, modern, and enjoyable.</p>
        </div>
      </div>

      <section className="featured-section">
        <h2>Featured Bikes</h2>
        <FeaturedCarousel bikes={bikes} />
      </section>
    </div>
  );
};

export default Home;