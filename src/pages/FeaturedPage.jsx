import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/FeaturedPage.css";

const FeaturedPage = () => {
    const [bikes, setBikes] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        fetch("http://localhost:8080/api/bikes")
            .then(res => res.json())
            .then(data => {
                console.log("API DATA:", data);

                if (Array.isArray(data)) {
                    setBikes(data);
                } else if (data.content) {
                    setBikes(data.content);
                } else {
                    setBikes([]);
                }
            })
            .catch(err => {
                console.error("API ERROR:", err);
                setBikes([]);
            })
            .finally(() => setLoading(false));
    }, []);

    return (
        <div style={{ padding: "40px" }}>
            <h1 style={{ textAlign: "center", marginBottom: "30px" }}>
                Featured Bikes
            </h1>

            {/*  Loading State */}
            {loading && (
                <p style={{ textAlign: "center" }}>Loading bikes...</p>
            )}

            {/*  Empty State */}
            {!loading && bikes.length === 0 && (
                <p style={{ textAlign: "center" }}>No bikes available</p>
            )}

            {/* Bike Grid */}
            <div className="bike-grid">
                {Array.isArray(bikes) && bikes.map((bike) => (
                    <div
                        key={bike.id}
                        className="bike-card"
                    >
                        <img
                            src={
                                bike.imageUrl?.startsWith("http")
                                    ? bike.imageUrl
                                    : `http://localhost:8080/uploads/${bike.imageUrl}`
                            }
                            alt={bike.name}
                        />

                        <h3>{bike.name}</h3>

                        <p style={{ color: "#777" }}>
                            {bike.brand}
                        </p>

                        <p style={{
                            color: "#fb641b",
                            fontWeight: "bold",
                            fontSize: "18px"
                        }}>
                            ₹ {bike.price}
                        </p>

                        {/*  Button instead of full card click */}
                        <button
                            onClick={() => navigate(`/bike/${bike.id}`)}
                            style={{
                                marginTop: "10px",
                                background: "#fb641b",
                                color: "white",
                                border: "none",
                                padding: "8px 12px",
                                borderRadius: "6px",
                                cursor: "pointer",
                                width: "100%"
                            }}
                        >
                            View Details
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default FeaturedPage;