import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../services/api";
import { getImageUrl } from "../utils/urlHelpers";
import "../styles/BikeList.css";

const SearchResults = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [query, setQuery] = useState("");
  const [bikes, setBikes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setQuery(params.get("query") || "");
  }, [location.search]);

  useEffect(() => {
    const fetchSearchResults = async () => {
      setLoading(true);
      setError(false);

      if (!query.trim()) {
        setBikes([]);
        setLoading(false);
        return;
      }

      try {
        const response = await api.get(
          `/bikes/search?keyword=${encodeURIComponent(query)}`
        );

        setBikes(response.data || []);
      } catch (err) {
        console.error("Search error:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchSearchResults();
  }, [query]);

  return (
    <div className="bike-list-container">
      <div className="bikes-header">
        <h1>
          Search Results {query && <span>for "{query}"</span>}
        </h1>
        <p>Results matching your search query.</p>
      </div>

      {loading && <p className="msg">Searching...</p>}

      {error && (
        <p className="error">
          Failed to perform search.
        </p>
      )}

      {!loading && !error && bikes.length === 0 && (
        <p className="msg">
          No bikes found.
        </p>
      )}

      <div className="bike-grid">
        {bikes.map((bike) => (
          <div
            key={bike.id}
            className="bike-card"
            onClick={() => navigate(`/bike/${bike.id}`)}
          >
            <div className="image-wrapper">
              <img
                src={getImageUrl(bike.imageUrl)}
                alt={bike.name}
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.src =
                    "https://bikeverse-backend.onrender.com/bikes/ktm.jpg";
                }}
              />

              <span className="price-badge">
                ₹ {Number(bike.price).toLocaleString("en-IN")}
              </span>
            </div>

            <div className="bike-info">
              <h3>{bike.name}</h3>

              <p
                style={{
                  fontSize: "13px",
                  color: "#666",
                }}
              >
                {bike.description || "No description"}
              </p>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/bike/${bike.id}`);
                }}
              >
                View Details
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SearchResults;