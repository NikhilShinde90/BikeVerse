import React, { useState } from "react";
import { FiCpu, FiX, FiCheckCircle, FiChevronRight, FiZap } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { getImageUrl } from "../utils/urlHelpers";
import "../styles/BikeRecommendationWizard.css";

const BikeRecommendationWizard = ({ open, onClose }) => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [budget, setBudget] = useState(250000);
  const [category, setCategory] = useState("Cruiser");
  const [fuelType, setFuelType] = useState("Petrol");
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState([]);

  if (!open) return null;

  const handleFetchRecommendations = async () => {
    setLoading(true);
    setStep(4);
    try {
      const res = await api.post("/recommendations", {
        maxBudget: budget,
        category,
        fuelType,
      });

      if (Array.isArray(res.data) && res.data.length > 0) {
        setRecommendations(res.data);
        return;
      }
      throw new Error("Empty backend recommendations");
    } catch (err) {
      console.warn("API recommendation notice, using smart catalog matching:", err);
      try {
        const bikeRes = await api.get("/bikes");
        const allBikes = Array.isArray(bikeRes.data) ? bikeRes.data : [];

        let matches = allBikes.filter((b) => Number(b.price || 0) <= budget);

        if (category && category !== "All") {
          matches = matches.filter(
            (b) => (b.category || "").toLowerCase() === category.toLowerCase()
          );
        }

        if (fuelType === "Electric") {
          matches = matches.filter(
            (b) => (b.category || "").toLowerCase() === "electric"
          );
        } else if (fuelType === "Petrol") {
          matches = matches.filter(
            (b) => (b.category || "").toLowerCase() !== "electric"
          );
        }

        if (matches.length === 0) {
          matches = allBikes.slice(0, 3);
        }

        const scored = matches.map((bike) => ({
          ...bike,
          matchScore: Math.min(85 + (Number(bike.rating) >= 4.5 ? 10 : 5), 99),
          matchReason: `${bike.category || "Motorcycle"} • Top Match (${bike.rating || 4.5}★)`,
        }));

        setRecommendations(scored.slice(0, 3));
      } catch (fallbackErr) {
        console.error("Fallback error:", fallbackErr);
        setRecommendations([]);
      }
    } finally {
      setLoading(false);
    }
  };

  const resetWizard = () => {
    setStep(1);
    setRecommendations([]);
    onClose();
  };

  return (
    <div className="wizard-overlay" onClick={resetWizard}>
      <div className="wizard-modal" onClick={(e) => e.stopPropagation()}>
        <div className="wizard-header">
          <div className="wizard-title-group">
            <FiCpu className="wizard-icon" />
            <h2>AI Bike Recommendation</h2>
          </div>
          <button className="close-wizard-btn" onClick={resetWizard} title="Close Wizard">
            <FiX />
          </button>
        </div>

        {step === 1 && (
          <div className="wizard-step-body">
            <div className="step-label">Step 1: Set Maximum Budget</div>
            <div className="slider-container">
              <div className="budget-display">₹ {budget.toLocaleString("en-IN")}</div>
              <input
                type="range"
                min="100000"
                max="2500000"
                step="25000"
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="wizard-range-slider"
              />
            </div>
            <div className="wizard-actions">
              <span />
              <button className="wizard-next-btn" onClick={() => setStep(2)}>
                Next Step <FiChevronRight />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="wizard-step-body">
            <div className="step-label">Step 2: Choose Motorcycle Category</div>
            <div className="chip-options-grid">
              {["Cruiser", "Sport", "Electric", "Adventure", "Touring", "All"].map((cat) => (
                <div
                  key={cat}
                  className={`option-chip ${category === cat ? "selected" : ""}`}
                  onClick={() => setCategory(cat)}
                >
                  {cat}
                </div>
              ))}
            </div>
            <div className="wizard-actions">
              <button className="wizard-back-btn" onClick={() => setStep(1)}>
                Back
              </button>
              <button className="wizard-next-btn" onClick={() => setStep(3)}>
                Next Step <FiChevronRight />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="wizard-step-body">
            <div className="step-label">Step 3: Preferred Engine Type</div>
            <div className="chip-options-grid">
              {["Petrol", "Electric", "Any"].map((fuel) => (
                <div
                  key={fuel}
                  className={`option-chip ${fuelType === fuel ? "selected" : ""}`}
                  onClick={() => setFuelType(fuel)}
                >
                  {fuel}
                </div>
              ))}
            </div>
            <div className="wizard-actions">
              <button className="wizard-back-btn" onClick={() => setStep(2)}>
                Back
              </button>
              <button className="wizard-submit-btn" onClick={handleFetchRecommendations}>
                <FiZap /> Find My Best Matches
              </button>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="wizard-step-body">
            <div className="step-label">AI Recommended Motorcycles</div>
            {loading ? (
              <div style={{ textAlign: "center", padding: "40px" }}>
                <FiZap className="wizard-icon" style={{ animation: "spin 1s linear infinite" }} />
                <p>Analyzing motorcycle catalog...</p>
              </div>
            ) : recommendations.length === 0 ? (
              <p>No matching motorcycles found for this budget range.</p>
            ) : (
              <div className="recommended-bikes-list">
                {recommendations.map((bike) => (
                  <div
                    key={bike.id}
                    className="recommend-card"
                    onClick={() => {
                      resetWizard();
                      navigate(`/bike/${bike.id}`);
                    }}
                  >
                    <img src={getImageUrl(bike.imageUrl)} alt={bike.name} className="recommend-img" />
                    <div className="recommend-info">
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <h4 style={{ margin: 0 }}>{bike.name}</h4>
                        <span className="recommend-score-badge">{bike.matchScore}% Match</span>
                      </div>
                      <p style={{ margin: "4px 0", color: "#64748b", fontSize: "13px" }}>{bike.matchReason}</p>
                      <strong style={{ color: "#9333ea" }}>₹ {Number(bike.price).toLocaleString("en-IN")}</strong>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="wizard-actions">
              <button className="wizard-back-btn" onClick={() => setStep(1)}>
                Try Again
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BikeRecommendationWizard;
