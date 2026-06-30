import "../styles/Blog.css";
import { useNavigate } from "react-router-dom";

function Blog() {
  const navigate = useNavigate();

  return (
    <div className="blog-wrapper">

      {/* HERO */}
      <div className="blog-hero">
        <h1>BikeVerse</h1>
        <p>Your Ultimate Bike Marketplace</p>
      </div>

      {/*  ABOUT SECTION */}
      <div className="about-section">
        <h2>About BikeVerse</h2>
        <p>
          BikeVerse is a modern platform where users can explore, compare,
          and purchase bikes easily. It connects users, dealers, and admins
          into one seamless ecosystem.
        </p>
      </div>

      {/* FEATURES */}
      <div className="features">
        <h2>What We Offer</h2>
        <div className="features-grid">
          <div>🚀 Browse bikes by category</div>
          <div>📊 Detailed specs & pricing</div>
          <div>🛒 Easy ordering system</div>
          <div>🏬 Dealer dashboard</div>
          <div>🛠 Admin panel</div>
          <div>🔥 Featured bikes</div>
        </div>
      </div>

      {/* 📰 BLOG SECTION (KEEP YOUR EXISTING) */}
      <h2 style={{ textAlign: "center", marginTop: "40px" }}>
        Bike Stories & Updates
      </h2>

      <div className="blog-grid">

        <div className="blog-card">
          <img src="/Images/Ninja H2.png" alt="blog" />
          <h3>Kawasaki Ninja H2 Review</h3>
          <p>Experience the power of supercharged engineering...</p>
          <button>Read More</button>
        </div>

        <div className="blog-card">
          <img src="/Images/Ninja H2.png" alt="blog" />
          <h3>Top 5 Sports Bikes in 2026</h3>
          <p>Here are the most powerful and stylish bikes this year...</p>
          <button>Read More</button>
        </div>

      </div>

      {/*  CTA */}
      <div className="cta">
        <h2>Start Exploring Bikes</h2>
        <button onClick={() => navigate("/categories")}>
          Browse Categories
        </button>
      </div>

    </div>
  );
}

export default Blog;