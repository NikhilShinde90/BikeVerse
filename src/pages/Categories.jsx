import "../styles/Categories.css";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../services/api";

// IMAGES
import sportImg from "../assets/categories/sport.jpg";
import cruiserImg from "../assets/categories/cruiser.jpg";
import electricImg from "../assets/categories/electric.jpg";
import adventureImg from "../assets/categories/adventure.jpg";

const Categories = () => {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const categoryImages = {
    sport: sportImg,
    cruiser: cruiserImg,
    electric: electricImg,
    adventure: adventureImg,
  };

  useEffect(() => {
    api.get("/categories")
      .then((res) => {
        console.log("API DATA:", res.data);
        setCategories(res.data || []);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="categories-container">
        <h2 className="section-title">Bike Categories</h2>
        <p className="loading">Loading categories...</p>
      </div>
    );
  }

  if (categories.length === 0) {
    return (
      <div className="categories-container">
        <h2 className="section-title">Bike Categories</h2>
        <p>No categories found</p>
      </div>
    );
  }

  return (
    <div className="categories-container">
      <h2 className="section-title">Bike Categories</h2>

      <div className="category-grid">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="category-card"
            onClick={() =>
              navigate(`/bikes/${encodeURIComponent(cat.name.toLowerCase())}`)
            }
          >
            {/*  IMAGE WITH OVERLAY */}
            <div className="image-container">
              <img
                src={
                  categoryImages[cat.name.toLowerCase()] || sportImg
                }
                alt={cat.name}
                className="category-img"
              />

              {/*  TEXT ON IMAGE */}
              <div className="image-overlay">
                <h3>{cat.name.toUpperCase()} BIKES</h3>
              </div>
            </div>

            {/* CONTENT (unchanged) */}
            <div className="category-content">
              <p>{cat.description}</p>

              <button
                className="view-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/bikes/${encodeURIComponent(cat.name.toLowerCase())}`);
                }}
              >
                View {cat.name}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Categories;