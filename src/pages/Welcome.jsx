import { useState } from "react";
import { useNavigate } from "react-router-dom";
import FeaturedCarousel from "../components/FeaturedCarousel";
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
    <>
      {/* HERO */}
      <section className="hero">
        <video
          autoPlay
          muted
          loop
          playsInline
          className="hero-video"
        >
          <source src="/videos/hero.mp4" type="video/mp4" />
        </video>

        <div className="hero-overlay"></div>

        <div className="hero-content">
          <h1>Ride Beyond Limits</h1>

          <p>
            Explore Premium Sports, Adventure, Cruiser and Electric Bikes
            from trusted dealers across India.
          </p>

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

      {/* FEATURED */}
      <FeaturedCarousel bikes={bikes} />

      {/* STATS */}
      <section className="stats">
        <div className="stat-card">
          <h2>{bikes.length}+</h2>
          <p>Premium Bikes</p>
        </div>

        <div className="stat-card">
          <h2>50+</h2>
          <p>Verified Dealers</p>
        </div>

        <div className="stat-card">
          <h2>10K+</h2>
          <p>Happy Customers</p>
        </div>

        <div className="stat-card">
          <h2>100%</h2>
          <p>Trusted Platform</p>
        </div>
      </section>
    </>
  );
};

export default Welcome;