import "../styles/Bikes.css";
import "../styles/BikeList.css";

import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../services/api";
import { load } from "@cashfreepayments/cashfree-js";

const BikeList = () => {
  const { category } = useParams();
  const [bikes, setBikes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const navigate = useNavigate();
  const [cashfree, setCashfree] = useState(null);

  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    load({ mode: "sandbox" })
      .then(setCashfree)
      .catch((err) => console.error("Cashfree load error", err));

    const fetchBikes = async () => {
      setLoading(true);
      setError(false);

      try {
        const url = category ? `/bikes/category/${category}` : `/bikes`;
        const res = await api.get(url);
        setBikes(res.data || []);
      } catch (err) {
        console.error(err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchBikes();
  }, [category]);

  // ✅ PAYMENT
  const buyNow = async (bike) => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));

      if (!user || !user.email) {
        alert("Please login first");
        navigate("/login/user");
        return;
      }

      const res = await api.post("/payment/create-order", {
        amount: bike.price,
        userEmail: user.email,
      });

      const cf = await load({ mode: "sandbox" });

      await cf.checkout({
        paymentSessionId: res.data.payment_session_id,
        redirectTarget: "_self",
      });
    } catch (error) {
      console.error(error);
      alert("Payment failed");
    }
  };

  // ✅ SPECS PARSER
  const parseSpecs = (specs) => {
    if (!specs) return [];

    return specs.split(",").map((item) => {
      const [key, value] = item.split(":");
      return {
        key: key?.trim(),
        value: value?.trim(),
      };
    });
  };

  // ✅ DELETE BIKE (FIXED)
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this bike?")) return;

    try {
      await api.delete(`/bikes/${id}`);

      setBikes((prev) => prev.filter((bike) => bike.id !== id));
      alert("Bike deleted successfully");
    } catch (error) {
      console.error("Delete error:", error.response?.data);
      alert("Delete failed");
    }
  };

  // ✅ EDIT BIKE
  const handleEdit = async (bike) => {
    const newName = prompt("New name", bike.name);
    const newPrice = prompt("New price", bike.price);

    if (!newName || !newPrice) return;

    try {
      await api.put(`/admin/bikes/${bike.id}`, {
        ...bike,
        name: newName,
        price: newPrice,
      });

      alert("Updated");
      window.location.reload();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="bike-list-container">
      <div className="bikes-header">
        <h1>
          EXPLORE <span>{category ? category.toUpperCase() : "ALL BIKES"}</span>
        </h1>
        <p>Discover the best machines in this category</p>
      </div>

      {loading && <p className="msg">Loading bikes...</p>}
      {error && <p className="error">Failed to load bikes</p>}
      {!loading && bikes.length === 0 && (
        <p className="msg">No bikes available</p>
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
                src={
                  bike.imageUrl
                    ? bike.imageUrl.startsWith("http")
                      ? bike.imageUrl
                      : `http://localhost:8080/${bike.imageUrl.replace(/^\/+/, "")}`
                    : "https://via.placeholder.com/300"
                }
                alt={bike.name}
              />
              <span className="price-badge">₹ {bike.price}</span>
            </div>

            <div className="bike-info">
              <h3>{bike.name}</h3>

              <p style={{ fontSize: "13px", color: "#666" }}>
                {bike.description || "No description"}
              </p>

              {bike.specs && (
                <div className="specs-box">
                  {parseSpecs(bike.specs).map((spec, index) => (
                    <div className="spec-row" key={index}>
                      <span>{spec.key}</span>
                      <span>{spec.value}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* VIEW DETAILS */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/bike/${bike.id}`);
                }}
              >
                View Details
              </button>

              {/* ADMIN BUTTONS */}
              {user?.role === "ADMIN" && (
                <div className="bike-actions">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEdit(bike);
                    }}
                  >
                    Edit
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(bike.id);
                    }}
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BikeList;