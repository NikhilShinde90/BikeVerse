import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import ConfirmDialog from "../components/ConfirmDialog";
import {
  getDealerBikes,
  addBike,
  deleteBike,
  uploadImage,
  updateBike,
} from "../services/bikeService";

import "../styles/DealerDashboard.css";

const DealerDashboard = () => {
  const navigate = useNavigate();
  const dealer = JSON.parse(localStorage.getItem("dealer"));

  const [bikes, setBikes] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [activeTab, setActiveTab] = useState("dashboard");

  const [bike, setBike] = useState({
    name: "",
    brand: "",
    price: "",
    category: "",
    imageUrl: "",
    description: "",
    specs: "",

    // ⚡ electric
    rangeKm: "",
    batteryCapacity: "",
    chargingTime: "",
    topSpeed: "",

    // 🏔 adventure
    groundClearance: "",
    fuelCapacity: "",
    weight: "",
  });

  const [preview, setPreview] = useState("");
  const [confirmState, setConfirmState] = useState({
    open: false,
    title: "",
    message: "",
    onConfirm: null,
  });

  useEffect(() => {
    if (!dealer) {
      navigate("/login/dealer");
      return;
    }
    fetchBikes();
  }, []);

  const fetchBikes = async () => {
    try {
      const data = await getDealerBikes(dealer.email);
      setBikes(data || []);
    } catch (error) {
      console.error(error);
    }
  };

  const handleImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setPreview(URL.createObjectURL(file));

    try {
      const url = await uploadImage(file);
      setBike((prev) => ({ ...prev, imageUrl: url }));
    } catch (error) {
      console.error(error);
    }
  };

  //  FIXED FUNCTION
  const handleSubmit = async () => {
    if (!bike.name || !bike.brand || !bike.price || !bike.category || !bike.imageUrl) {
      toast.warning("All fields are required");
      return;
    }

    const bikeData = {
      ...bike,
      price: Number(bike.price),
      dealerName: dealer.email,

      // ⚡ electric
      rangeKm: bike.rangeKm ? Number(bike.rangeKm) : null,
      batteryCapacity: bike.batteryCapacity || null,
      chargingTime: bike.chargingTime || null,
      topSpeed: bike.topSpeed ? Number(bike.topSpeed) : null,

      // 🏔 adventure
      groundClearance: bike.groundClearance ? Number(bike.groundClearance) : null,
      fuelCapacity: bike.fuelCapacity ? Number(bike.fuelCapacity) : null,
      weight: bike.weight ? Number(bike.weight) : null,
    };

    try {
      if (editingId) {
        await updateBike(editingId, bikeData);
        setEditingId(null);
      } else {
        await addBike(bikeData);
      }

      // reset form
      setBike({
        name: "",
        brand: "",
        price: "",
        category: "",
        imageUrl: "",
        description: "",
        specs: "",
        rangeKm: "",
        batteryCapacity: "",
        chargingTime: "",
        topSpeed: "",
        groundClearance: "",
        fuelCapacity: "",
        weight: "",
      });

      setPreview("");
      fetchBikes();
    } catch (err) {
      console.error(err);
    }
  };

  const handleEdit = (b) => {
    setBike({
      name: b.name,
      brand: b.brand,
      price: b.price,
      category: b.category,
      imageUrl: b.imageUrl,
      description: b.description || "",
      specs: b.specs || "",

      // electric
      rangeKm: b.rangeKm || "",
      batteryCapacity: b.batteryCapacity || "",
      chargingTime: b.chargingTime || "",
      topSpeed: b.topSpeed || "",

      // adventure
      groundClearance: b.groundClearance || "",
      fuelCapacity: b.fuelCapacity || "",
      weight: b.weight || "",
    });

    setPreview(b.imageUrl);
    setEditingId(b.id);
    setActiveTab("bikes");
  };

  const handleDelete = (id) => {
    setConfirmState({
      open: true,
      title: "Delete Bike",
      message: "Are you sure you want to delete this bike? This action cannot be undone.",
      onConfirm: async () => {
        try {
          await deleteBike(id);
          toast.success("Bike deleted successfully");
          fetchBikes();
        } catch (error) {
          console.error(error);
          toast.error("Failed to delete bike");
        }
      },
    });
  };

  const handleLogout = () => {
    setConfirmState({
      open: true,
      title: "Logout",
      message: "Are you sure you want to logout?",
      onConfirm: () => {
        localStorage.removeItem("dealer");
        navigate("/login/dealer");
      },
    });
  };

  const resolveImageUrl = (imageUrl) => {
    if (!imageUrl) {
      return "https://via.placeholder.com/300";
    }

    if (imageUrl.startsWith("http")) {
      return imageUrl;
    }

    const serverBase = (import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api").replace(/\/api\/?$/, "");
    const normalizedPath = imageUrl.startsWith("/") ? imageUrl : `/${imageUrl}`;
    return `${serverBase}${normalizedPath}`;
  };

  return (
    <div className="dashboard">
      {/* SIDEBAR */}
      <div className="sidebar">
        <div>
          <h2>BikeVerse Dealer</h2>

          <ul className="sidebar-nav">
            <li onClick={() => setActiveTab("dashboard")} className={activeTab === "dashboard" ? "active" : ""}>
              Dashboard
            </li>
            <li onClick={() => setActiveTab("bikes")} className={activeTab === "bikes" ? "active" : ""}>
              My Bikes
            </li>
            <li onClick={() => setActiveTab("orders")} className={activeTab === "orders" ? "active" : ""}>
              Orders
            </li>
          </ul>
        </div>

        <button className="logout-btn" onClick={handleLogout}>Logout</button>
      </div>
      <ConfirmDialog
        open={confirmState.open}
        title={confirmState.title}
        message={confirmState.message}
        confirmText="Confirm"
        cancelText="Cancel"
        onConfirm={confirmState.onConfirm}
        onCancel={() => setConfirmState((prev) => ({ ...prev, open: false }))}
      />

      {/* MAIN */}
      <div className="main">
        <h1>Dealer Dashboard</h1>

        {/* DASHBOARD */}
        {activeTab === "dashboard" && (
          <div className="stats">
            <div className="card">
              <h3>{bikes.length}</h3>
              <p>Total Bikes</p>
            </div>

            <div className="card">
              <h3>0</h3>
              <p>Orders</p>
            </div>

            <div className="card">
              <h3>₹0</h3>
              <p>Revenue</p>
            </div>
          </div>
        )}

        {/* BIKES */}
        {activeTab === "bikes" && (
          <>
            <div className="card">
              <h3>{editingId ? "Edit Bike" : "Add Bike"}</h3>

              <input placeholder="Name" value={bike.name} onChange={(e) => setBike({ ...bike, name: e.target.value })} />
              <input placeholder="Brand" value={bike.brand} onChange={(e) => setBike({ ...bike, brand: e.target.value })} />
              <input placeholder="Price" value={bike.price} onChange={(e) => setBike({ ...bike, price: e.target.value })} />

              <select value={bike.category} onChange={(e) => setBike({ ...bike, category: e.target.value })}>
                <option value="">Select Category</option>
                <option value="sports">Sports</option>
                <option value="cruiser">Cruiser</option>
                <option value="electric">Electric</option>
                <option value="adventure">Adventure</option>
              </select>

              <textarea placeholder="Description" value={bike.description} onChange={(e) => setBike({ ...bike, description: e.target.value })} />
              <textarea placeholder="Specs" value={bike.specs} onChange={(e) => setBike({ ...bike, specs: e.target.value })} />

              {/* ELECTRIC */}
              {bike.category === "electric" && (
                <>
                  <h4>⚡ Electric Details</h4>
                  <input placeholder="Range (km)" value={bike.rangeKm} onChange={(e) => setBike({ ...bike, rangeKm: e.target.value })} />
                  <input placeholder="Battery Capacity" value={bike.batteryCapacity} onChange={(e) => setBike({ ...bike, batteryCapacity: e.target.value })} />
                  <input placeholder="Charging Time" value={bike.chargingTime} onChange={(e) => setBike({ ...bike, chargingTime: e.target.value })} />
                  <input placeholder="Top Speed" value={bike.topSpeed} onChange={(e) => setBike({ ...bike, topSpeed: e.target.value })} />
                </>
              )}

              {/* ADVENTURE */}
              {bike.category === "adventure" && (
                <>
                  <h4>🏔 Adventure Details</h4>
                  <input placeholder="Ground Clearance" value={bike.groundClearance} onChange={(e) => setBike({ ...bike, groundClearance: e.target.value })} />
                  <input placeholder="Fuel Capacity" value={bike.fuelCapacity} onChange={(e) => setBike({ ...bike, fuelCapacity: e.target.value })} />
                  <input placeholder="Weight" value={bike.weight} onChange={(e) => setBike({ ...bike, weight: e.target.value })} />
                </>
              )}

              <input type="file" onChange={handleImage} />
              {preview && <img src={preview} className="preview-img" alt="preview" />}

              <button onClick={handleSubmit}>
                {editingId ? "Update Bike" : "Add Bike"}
              </button>
            </div>

            <div className="bike-grid">
              {bikes.map((b) => (
                <div key={b.id} className="bike-card">
                  <img
                    src={resolveImageUrl(b.imageUrl)}
                    alt={b.name}
                  />
                  <h3>{b.name}</h3>
                  <p>₹ {b.price}</p>

                  <div className="btn-group">
                    <button onClick={() => handleEdit(b)}>Edit</button>
                    <button onClick={() => handleDelete(b.id)}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* ORDERS */}
        {activeTab === "orders" && (
          <div className="card">
            <h3>No Orders Yet 🚧</h3>
          </div>
        )}
      </div>
    </div>
  );
};

export default DealerDashboard;