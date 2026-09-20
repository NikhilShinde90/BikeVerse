import React from "react";
import "../styles/SkeletonCard.css";

export const SkeletonCard = () => {
  return (
    <div className="skeleton-card">
      <div className="skeleton-image skeleton-pulse" />
      <div className="skeleton-header-row">
        <div className="skeleton-title skeleton-pulse" />
        <div className="skeleton-badge skeleton-pulse" />
      </div>
      <div className="skeleton-subtitle skeleton-pulse" />
      <div className="skeleton-text skeleton-pulse" />
      <div className="skeleton-price skeleton-pulse" />
      <div className="skeleton-footer">
        <div className="skeleton-btn-full skeleton-pulse" />
        <div className="skeleton-btn-full skeleton-pulse" />
      </div>
    </div>
  );
};

export const SkeletonGrid = ({ count = 6 }) => {
  return (
    <div className="skeleton-grid">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
};

export const BikeDetailsSkeleton = () => {
  return (
    <div className="bike-details-skeleton-container">
      <div className="bike-details-skeleton-grid">
        <div className="skeleton-details-image skeleton-pulse" />
        <div className="skeleton-details-info">
          <div className="skeleton-details-title skeleton-pulse" />
          <div className="skeleton-details-price skeleton-pulse" />
          <div className="skeleton-details-section skeleton-pulse" />
          <div className="skeleton-details-desc skeleton-pulse" />
          <div className="skeleton-details-section skeleton-pulse" />
          <div className="skeleton-details-table">
            <div className="skeleton-table-row skeleton-pulse" />
            <div className="skeleton-table-row skeleton-pulse" />
            <div className="skeleton-table-row skeleton-pulse" />
          </div>
          <div className="skeleton-details-actions">
            <div className="skeleton-action-btn skeleton-pulse" />
            <div className="skeleton-action-btn skeleton-pulse" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default SkeletonCard;
