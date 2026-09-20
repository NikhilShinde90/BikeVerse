import React, { useEffect, useState } from "react";
import { FiTrendingUp, FiShoppingBag, FiDollarSign, FiCheckCircle } from "react-icons/fi";
import api from "../../services/api";
import "../../styles/DealerAnalytics.css";

const DealerAnalytics = ({ dealerName = "dealer" }) => {
  const [data, setData] = useState({
    totalListings: 0,
    inStockCount: 0,
    outOfStockCount: 0,
    totalOrders: 0,
    totalRevenue: 0,
    categoryCounts: {},
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await api.get(`/dealer/analytics/${encodeURIComponent(dealerName)}`);
        setData(res.data || {});
      } catch (err) {
        console.error("Dealer analytics error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, [dealerName]);

  if (loading) {
    return <div style={{ padding: 20 }}>Loading Analytics...</div>;
  }

  const categoryEntries = Object.entries(data.categoryCounts || {});
  const maxCategoryCount = Math.max(...categoryEntries.map(([, count]) => count), 1);

  return (
    <div className="analytics-container">
      <div className="analytics-metrics-grid">
        <div className="metric-card">
          <div className="metric-icon-box metric-icon-purple">
            <FiTrendingUp />
          </div>
          <div className="metric-data">
            <h3>{data.totalListings}</h3>
            <p>Total Bike Listings</p>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon-box metric-icon-green">
            <FiCheckCircle />
          </div>
          <div className="metric-data">
            <h3>{data.inStockCount}</h3>
            <p>In-Stock Motorcycles</p>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon-box metric-icon-blue">
            <FiShoppingBag />
          </div>
          <div className="metric-data">
            <h3>{data.totalOrders}</h3>
            <p>Total Completed Orders</p>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon-box metric-icon-orange">
            <FiDollarSign />
          </div>
          <div className="metric-data">
            <h3>₹ {Number(data.totalRevenue || 0).toLocaleString("en-IN")}</h3>
            <p>Total Platform Revenue</p>
          </div>
        </div>
      </div>

      <div className="analytics-charts-grid">
        <div className="chart-card">
          <h4>Category Breakdown</h4>
          <div className="bar-chart-list">
            {categoryEntries.length === 0 ? (
              <p>No inventory categories found.</p>
            ) : (
              categoryEntries.map(([category, count]) => {
                const percentage = Math.round((count / maxCategoryCount) * 100);
                return (
                  <div key={category} className="bar-chart-item">
                    <div className="bar-label-group">
                      <span>{category}</span>
                      <span>{count} Bikes</span>
                    </div>
                    <div className="bar-bg-track">
                      <div className="bar-fill-progress" style={{ width: `${percentage}%` }} />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="chart-card">
          <h4>Inventory Health</h4>
          <div className="bar-chart-list">
            <div className="bar-chart-item">
              <div className="bar-label-group">
                <span>In-Stock Inventory</span>
                <span>{data.inStockCount} Models</span>
              </div>
              <div className="bar-bg-track">
                <div
                  className="bar-fill-progress"
                  style={{
                    width: `${data.totalListings ? (data.inStockCount / data.totalListings) * 100 : 0}%`,
                    background: "#22c55e",
                  }}
                />
              </div>
            </div>

            <div className="bar-chart-item" style={{ marginTop: 12 }}>
              <div className="bar-label-group">
                <span>Out of Stock</span>
                <span>{data.outOfStockCount} Models</span>
              </div>
              <div className="bar-bg-track">
                <div
                  className="bar-fill-progress"
                  style={{
                    width: `${data.totalListings ? (data.outOfStockCount / data.totalListings) * 100 : 0}%`,
                    background: "#ef4444",
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DealerAnalytics;
