import React, { useState } from "react";
import { FiMaximize2, FiX, FiZoomIn, FiZoomOut, FiRotateCcw } from "react-icons/fi";
import { getImageUrl } from "../utils/urlHelpers";
import "../styles/ImageGalleryLightbox.css";

const fallbackImg = "https://images.pexels.com/photos/2116475/pexels-photo-2116475.jpeg";

const ImageGalleryLightbox = ({ mainImage, images = [], bikeName = "Motorcycle" }) => {
  const rawList = Array.isArray(images) && images.length > 0 ? images : [mainImage];
  const imageList = rawList.map((img) => getImageUrl(img || mainImage));

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoomScale, setZoomScale] = useState(1);

  const activeImage = imageList[selectedIndex] || getImageUrl(mainImage) || fallbackImg;

  const handleImgError = (e) => {
    e.currentTarget.onerror = null;
    e.currentTarget.src = fallbackImg;
  };

  const handleOpenLightbox = () => {
    setZoomScale(1);
    setLightboxOpen(true);
  };

  const handleCloseLightbox = () => {
    setZoomScale(1);
    setLightboxOpen(false);
  };

  const zoomIn = (e) => {
    e.stopPropagation();
    setZoomScale((prev) => Math.min(prev + 0.3, 3));
  };

  const zoomOut = (e) => {
    e.stopPropagation();
    setZoomScale((prev) => Math.max(prev - 0.3, 0.8));
  };

  const resetZoom = (e) => {
    e.stopPropagation();
    setZoomScale(1);
  };

  return (
    <div className="gallery-wrapper">
      {/* MAIN GALLERY CONTAINER */}
      <div className="gallery-main-image-container" onClick={handleOpenLightbox} title="Click to view full-screen zoom gallery">
        <img
          src={activeImage}
          alt={bikeName}
          className="gallery-main-img"
          onError={handleImgError}
        />
        <div className="gallery-zoom-badge">
          <FiMaximize2 /> Click to Zoom ({selectedIndex + 1}/{imageList.length})
        </div>
      </div>

      {/* THUMBNAIL STRIP */}
      {imageList.length > 1 && (
        <div className="gallery-thumbnails-strip">
          {imageList.map((imgUrl, idx) => (
            <div
              key={idx}
              className={`gallery-thumb-item ${selectedIndex === idx ? "active" : ""}`}
              onClick={() => setSelectedIndex(idx)}
            >
              <img
                src={imgUrl}
                alt={`${bikeName} view ${idx + 1}`}
                className="gallery-thumb-img"
                onError={handleImgError}
              />
            </div>
          ))}
        </div>
      )}

      {/* LIGHTBOX MODAL */}
      {lightboxOpen && (
        <div className="lightbox-modal-overlay" onClick={handleCloseLightbox}>
          <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
            <div className="lightbox-toolbar">
              <button className="lightbox-tool-btn" onClick={zoomIn} title="Zoom In">
                <FiZoomIn />
              </button>
              <button className="lightbox-tool-btn" onClick={zoomOut} title="Zoom Out">
                <FiZoomOut />
              </button>
              <button className="lightbox-tool-btn" onClick={resetZoom} title="Reset Zoom">
                <FiRotateCcw />
              </button>
              <button className="lightbox-tool-btn close-btn" onClick={handleCloseLightbox} title="Close Lightbox">
                <FiX />
              </button>
            </div>

            <div className="lightbox-image-viewport">
              <img
                src={activeImage}
                alt={bikeName}
                className="lightbox-expanded-img"
                style={{ transform: `scale(${zoomScale})` }}
                onError={handleImgError}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageGalleryLightbox;
