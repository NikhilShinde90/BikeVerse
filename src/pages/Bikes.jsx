import "../styles/Bikes.css";
import "../styles/theme.css";

import { Link } from "react-router-dom";

const categories = [
  {
    id: 1,
    name: "Sports Bikes",
    shortName: "SPORT",
    description:
      "High-performance machines built for speed, precision handling, and thrilling acceleration.",
    routeParam: "sports",
    image:
      "https://images.unsplash.com/photo-1605559424843-9e4c228bf1c8",
    badge: "Performance",
  },
  {
    id: 2,
    name: "Cruiser Bikes",
    shortName: "CRUISER",
    description:
      "Relaxed riding, premium comfort, and powerful torque for effortless highway journeys.",
    routeParam: "cruiser",
    image:
      "https://images.unsplash.com/photo-1558981403-c5f9891b6b4d",
    badge: "Long Distance",
  },
  {
    id: 3,
    name: "Electric Bikes",
    shortName: "ELECTRIC",
    description:
      "Experience instant torque, smart technology, quiet performance, and next-generation mobility.",
    routeParam: "electric",
    image:
      "https://images.unsplash.com/photo-1619767886558-efdc259cde1a",
    badge: "Next Generation",
  },
  {
    id: 4,
    name: "Adventure Bikes",
    shortName: "ADVENTURE",
    description:
      "Built for exploration with rugged performance, long-travel suspension, and all-terrain capability.",
    routeParam: "adventure",
    image:
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70",
    badge: "All Terrain",
  },
];

const Bikes = () => {
  return (
    <div className="bikes-page">

      {/* =====================================================
          HERO
      ===================================================== */}

      <section className="bikes-hero">

        <div className="bikes-hero-glow"></div>

        <div className="bikes-hero-content">

          <span className="bikes-hero-badge">
            BikeVerse Collection
          </span>

          <h1>
            Find Your Perfect
            <span> Motorcycle</span>
          </h1>

          <p>
            Explore our curated collection of motorcycles.
            Choose a category and discover the machine built
            for your riding style.
          </p>

        </div>

      </section>


      {/* =====================================================
          CATEGORY SECTION
      ===================================================== */}

      <main className="bikes-main">

        <div className="bikes-section-header">

          <div>
            <span className="section-eyebrow">
              Explore Collection
            </span>

            <h2>
              Choose Bike Category
            </h2>

            <p>
              From track-ready sports bikes to capable
              adventure machines, find your perfect ride.
            </p>
          </div>

          <span className="category-count">
            {categories.length} Categories
          </span>

        </div>


        {/* ===================================================
            CATEGORY GRID
        =================================================== */}

        <div className="category-grid">

          {categories.map((cat) => (

            <Link
              to={`/bikes/${cat.routeParam}`}
              className="category-card"
              key={cat.id}
            >

              {/* IMAGE */}

              <div className="category-image">

                <img
                  src={cat.image}
                  alt={cat.name}
                  loading="lazy"
                />

                <div className="category-image-overlay"></div>

                <span className="category-badge">
                  {cat.badge}
                </span>

              </div>


              {/* CONTENT */}

              <div className="category-content">

                <span className="category-number">
                  0{cat.id}
                </span>

                <div className="category-title-row">

                  <div>

                    <span className="category-short-name">
                      {cat.shortName}
                    </span>

                    <h3>
                      {cat.name}
                    </h3>

                  </div>

                  <span className="category-arrow">
                    →
                  </span>

                </div>

                <p>
                  {cat.description}
                </p>

                <span className="category-link">
                  Explore {cat.name}
                  <span>↗</span>
                </span>

              </div>

            </Link>

          ))}

        </div>

      </main>

    </div>
  );
};

export default Bikes;