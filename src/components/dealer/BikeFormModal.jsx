import React from "react";
import { FiX, FiUploadCloud } from "react-icons/fi";

const BikeFormModal = ({
  open,
  onClose,
  onSubmit,
  bike,
  setBike,
  editingId,
  preview,
  handleFileSelect,
  uploading,
  saving,
}) => {
  if (!open) return null;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setBike((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content bike-form-modal">
        <div className="modal-header">
          <h2>{editingId ? "Edit Motorcycle" : "Add New Motorcycle"}</h2>
          <button className="close-modal-btn" onClick={onClose}>
            <FiX />
          </button>
        </div>

        <form onSubmit={onSubmit} className="bike-form">
          <div className="form-grid">
            <div className="form-group">
              <label>Motorcycle Name *</label>
              <input
                type="text"
                name="name"
                value={bike.name}
                onChange={handleChange}
                placeholder="e.g. Royal Enfield Classic 350"
                required
              />
            </div>

            <div className="form-group">
              <label>Brand / Manufacturer</label>
              <input
                type="text"
                name="brand"
                value={bike.brand}
                onChange={handleChange}
                placeholder="e.g. Royal Enfield"
              />
            </div>

            <div className="form-group">
              <label>Price (₹) *</label>
              <input
                type="number"
                name="price"
                value={bike.price}
                onChange={handleChange}
                placeholder="e.g. 195000"
                required
              />
            </div>

            <div className="form-group">
              <label>Category *</label>
              <select
                name="category"
                value={bike.category}
                onChange={handleChange}
                required
              >
                <option value="">Select Category</option>
                <option value="Cruiser">Cruiser</option>
                <option value="Sport">Sport</option>
                <option value="Electric">Electric</option>
                <option value="Adventure">Adventure</option>
                <option value="Touring">Touring</option>
                <option value="Naked">Naked</option>
              </select>
            </div>

            <div className="form-group full-width">
              <label>Image Upload / URL</label>
              <div className="image-upload-wrapper">
                <input
                  type="text"
                  name="imageUrl"
                  value={bike.imageUrl}
                  onChange={handleChange}
                  placeholder="Paste Image URL or choose file below..."
                />
                <label className="file-upload-btn">
                  <FiUploadCloud /> {uploading ? "Uploading..." : "Upload File"}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileSelect}
                    disabled={uploading}
                    hidden
                  />
                </label>
              </div>
              {preview && (
                <div className="image-preview">
                  <img src={preview} alt="Preview" />
                </div>
              )}
            </div>

            <div className="form-group">
              <label>Stock Quantity</label>
              <input
                type="number"
                name="stockQuantity"
                value={bike.stockQuantity}
                onChange={handleChange}
                placeholder="e.g. 10"
              />
            </div>

            <div className="form-group checkbox-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="comingSoon"
                  checked={bike.comingSoon}
                  onChange={handleChange}
                />
                Mark as Coming Soon
              </label>
            </div>

            <div className="form-group full-width">
              <label>Specifications</label>
              <input
                type="text"
                name="specs"
                value={bike.specs}
                onChange={handleChange}
                placeholder="e.g. Engine: 349cc, Power: 20.2 bhp, Mileage: 35 kmpl"
              />
            </div>

            <div className="form-group full-width">
              <label>Description</label>
              <textarea
                name="description"
                rows="3"
                value={bike.description}
                onChange={handleChange}
                placeholder="Detailed description of the motorcycle..."
              />
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="cancel-btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="submit-btn" disabled={saving}>
              {saving
                ? "Saving..."
                : editingId
                ? "Update Motorcycle"
                : "Add Motorcycle"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BikeFormModal;
