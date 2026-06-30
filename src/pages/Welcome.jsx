import { useState } from "react";
import { useNavigate } from "react-router-dom";
import FeaturedCarousel from "../components/FeaturedCarousel";
import "../styles/Welcome.css";

const Welcome = () => {
  const navigate = useNavigate();

  // ✅ Dummy bike data (IMPORTANT)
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
      name: "Ninja 300",
      price: 350000,
      imageUrl: "/Images/Ninja H2.png",
       isComingSoon: false,
    },
  ]);

  return (
    <div>

      {/* HERO */}
      <section className="hero">
        <div className="hero-content">
          <h1>Find Your Perfect Bike</h1>
          <p>Explore top bikes from trusted dealers</p>

          <div className="hero-buttons">
            <button
              className="button"
              onClick={() => navigate("/bikes")}
            >
              Explore Bikes
            </button>

            <button
              className="secondary-btn"
              onClick={() => navigate("/signup")}
            >
              Become Dealer
            </button>
          </div>
        </div>
      </section>

      {/* ✅ FEATURED CAROUSEL (FIXED) */}
      <FeaturedCarousel bikes={bikes} />

      {/* STATS */}
      <section className="stats">
        <div>
          <h2>{bikes.length}+</h2>
          <p>Bikes Listed</p>
        </div>

        <div>
          <h2>50+</h2>
          <p>Dealers</p>
        </div>

        <div>
          <h2>10K+</h2>
          <p>Users</p>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
  <div className="footer-container">

    <div className="footer-section">
      <h3>BikeVerse</h3>
      <p>Your one-stop platform to explore and buy amazing bikes.</p>
    </div>

    <div className="footer-section">
      <h4>Quick Links</h4>
      <ul>
        <li>Home</li>
        <li>Categories</li>
        <li>Featured</li>
        <li>Contact</li>
      </ul>
    </div>

    <div className="footer-section">
      <h4>Contact</h4>
      <p>Email: support@bikeverse.com</p>
      <p>Phone: +91 9876543210</p>
    </div>

  </div>

  <div className="footer-bottom">
    <p>© 2026 BikeVerse. All Rights Reserved.</p>
  </div>
</footer>   

 </div>
  );
};

export default Welcome;