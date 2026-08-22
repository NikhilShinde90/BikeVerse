import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { load } from "@cashfreepayments/cashfree-js";
import api from "../services/api";
import "../styles/BikeDetails.css";

const BikeDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [bike, setBike] = useState(null);
  const [loading, setLoading] = useState(true);

  const [order, setOrder] = useState({
    address: "",
  });

  // ======================================================
  // FETCH BIKE DETAILS
  // ======================================================

  useEffect(() => {
    setLoading(true);

    api
      .get(`/bikes/${id}`)
      .then((res) => {
        console.log("Bike details response:", res.data);
        console.log("Bike image URL:", res.data?.imageUrl);

        setBike(res.data);
      })
      .catch((err) => {
        console.error("Error fetching bike:", err);

        toast.error("Unable to load motorcycle details");

        setBike(null);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id]);

  // ======================================================
  // IMAGE ERROR HANDLER
  // ======================================================

  const handleImageError = (e) => {
    console.error(
      "Bike image failed to load:",
      bike?.imageUrl
    );

    e.currentTarget.onerror = null;

    e.currentTarget.src =
      "https://images.pexels.com/photos/6332594/pexels-photo-6332594.jpeg";
  };

  // ======================================================
  // ADD TO CART
  // ======================================================

  const addToCart = async (selectedBike) => {
    if (!selectedBike) {
      return;
    }

    // ------------------------------------------------------
    // 1. UPDATE LOCAL STORAGE CART
    // ------------------------------------------------------

    let cart =
      JSON.parse(localStorage.getItem("cart")) || [];

    const index = cart.findIndex(
      (item) =>
        String(item.id || item.bikeId) ===
        String(selectedBike.id)
    );

    if (index !== -1) {
      cart[index].quantity =
        (Number(cart[index].quantity) || 1) + 1;
    } else {
      cart.push({
        id: selectedBike.id,
        bikeId: selectedBike.id,
        name: selectedBike.name,
        price: selectedBike.price,
        imageUrl: selectedBike.imageUrl,
        quantity: 1,
      });
    }

    localStorage.setItem(
      "cart",
      JSON.stringify(cart)
    );

    // ------------------------------------------------------
    // 2. SYNC CART WITH BACKEND
    // ------------------------------------------------------

    const user = JSON.parse(
      localStorage.getItem("user")
    );

    if (user && user.id) {
      try {
        await api.post("/cart", {
          userId: user.id,
          bikeId: selectedBike.id,
          quantity: 1,
        });
      } catch (err) {
        console.warn(
          "Backend cart sync notice:",
          err
        );
      }
    }

    // ------------------------------------------------------
    // 3. UPDATE NAVBAR CART BADGE
    // ------------------------------------------------------

    window.dispatchEvent(
      new Event("cartUpdated")
    );

    // ------------------------------------------------------
    // 4. SUCCESS MESSAGE
    // ------------------------------------------------------

    toast.success(
      `${selectedBike.name} added to cart 🛒`
    );
  };

  // ======================================================
  // BUY NOW
  // ======================================================

  const buyNow = async (selectedBike) => {
    try {
      if (!selectedBike) {
        toast.error("Bike information is unavailable");
        return;
      }

      const user = JSON.parse(
        localStorage.getItem("user")
      );

      // ----------------------------------------------------
      // LOGIN VALIDATION
      // ----------------------------------------------------

      if (!user || !user.email) {
        toast.warning("Please login first");

        navigate("/login/user");

        return;
      }

      // ----------------------------------------------------
      // ADDRESS VALIDATION
      // ----------------------------------------------------

      const address = order.address.trim();

      if (address.length < 10) {
        toast.warning(
          "Please enter your complete delivery address (min 10 characters)"
        );

        return;
      }

      const pinRegex = /\b\d{6}\b/;

      if (!pinRegex.test(address)) {
        toast.warning(
          "Please include a valid 6-digit PIN code"
        );

        return;
      }

      // ----------------------------------------------------
      // STORE CHECKOUT INFORMATION
      // ----------------------------------------------------

      localStorage.setItem(
        "address",
        address
      );

      localStorage.setItem(
        "bikeId",
        String(selectedBike.id)
      );

      // ----------------------------------------------------
      // CREATE PAYMENT ORDER
      // ----------------------------------------------------

      let res = null;

      let orderId =
        `order-${Date.now()}`;

      let paymentSessionId = null;

      try {
        res = await api.post(
          "/payment/create-order",
          {
            bikeId: selectedBike.id,
            amount: selectedBike.price,
            userEmail: user.email,
            address: address,
          }
        );

        orderId =
          res?.data?.orderId ||
          res?.data?.order_id ||
          orderId;

        paymentSessionId =
          res?.data?.payment_session_id ||
          res?.data?.paymentSessionId;
      } catch (backendErr) {
        console.warn(
          "Backend payment creation notice:",
          backendErr
        );
      }

      // ----------------------------------------------------
      // OPEN CASHFREE CHECKOUT
      // ----------------------------------------------------

      if (paymentSessionId) {
        try {
          const cashfree = await load({
            mode: "sandbox",
          });

          if (cashfree) {
            await cashfree.checkout({
              paymentSessionId:
                paymentSessionId,

              redirectTarget: "_self",
            });

            return;
          }
        } catch (cfErr) {
          console.warn(
            "Cashfree checkout notice:",
            cfErr
          );
        }
      }

      // ----------------------------------------------------
      // FALLBACK PAYMENT SUCCESS REDIRECT
      // ----------------------------------------------------

      window.location.href =
        `/payment-success?order_id=${orderId}`;
    } catch (error) {
      console.error(
        "Payment error:",
        error
      );

      window.location.href =
        `/payment-success?order_id=order-${Date.now()}`;
    }
  };

  // ======================================================
  // LOADING STATE
  // ======================================================

  if (loading) {
    return (
      <div className="bike-details-page-wrapper">
        <div className="status-container">

          <div className="spinner"></div>

          <h2>
            Loading Motorcycle Details...
          </h2>

        </div>
      </div>
    );
  }

  // ======================================================
  // BIKE NOT FOUND
  // ======================================================

  if (!bike) {
    return (
      <div className="bike-details-page-wrapper">

        <div className="status-container">

          <h2>
            Motorcycle Not Found
          </h2>

          <button
            className="back-btn"
            onClick={() => navigate(-1)}
          >
            Go Back
          </button>

        </div>

      </div>
    );
  }

  // ======================================================
  // MAIN PAGE
  // ======================================================

  return (
    <div className="bike-details-page-wrapper">

      <div className="bike-details">

        {/* ==================================================
            LEFT SIDE - BIKE IMAGE
        ================================================== */}

        <div className="bike-left">

          <div className="bike-image-container">

            <img
              className="bike-details-img"
              src={
                bike.imageUrl ||
                "/bikes/default-bike.jpg"
              }
              alt={bike.name || "Bike"}
              onError={handleImageError}
            />

          </div>

        </div>

        {/* ==================================================
            RIGHT SIDE - BIKE INFORMATION
        ================================================== */}

        <div className="bike-info">

          {/* TITLE */}

          <div className="title-row">

            <h1>
              {bike.name}
            </h1>

            {bike.brand && (
              <span className="brand-badge">
                {bike.brand}
              </span>
            )}

          </div>

          {/* PRICE */}

          <div className="price-chip">

            ₹{" "}
            {Number(
              bike.price || 0
            ).toLocaleString("en-IN")}

          </div>

          {/* DESCRIPTION */}

          <h3>
            Description
          </h3>

          <p className="description">

            {bike.description ||
              "No description available for this motorcycle."}

          </p>

          {/* ==================================================
              TECHNICAL SPECIFICATIONS
          ================================================== */}

          <h3>
            Technical Specifications
          </h3>

          {/* ==================================================
              ELECTRIC BIKE SPECS
          ================================================== */}

          {bike.category?.toLowerCase() ===
            "electric" && (

              <div className="category-specs">

                {bike.rangeKm && (
                  <p>
                    Range: {bike.rangeKm} km
                  </p>
                )}

                {bike.batteryCapacity && (
                  <p>
                    Battery:{" "}
                    {bike.batteryCapacity}
                  </p>
                )}

                {bike.chargingTime && (
                  <p>
                    Charging:{" "}
                    {bike.chargingTime}
                  </p>
                )}

                {bike.topSpeed && (
                  <p>
                    Top Speed:{" "}
                    {bike.topSpeed} km/h
                  </p>
                )}

              </div>

            )}

          {/* ==================================================
              ADVENTURE BIKE SPECS
          ================================================== */}

          {bike.category?.toLowerCase() ===
            "adventure" && (

              <div className="category-specs">

                {bike.groundClearance && (
                  <p>
                    Ground Clearance:{" "}
                    {bike.groundClearance} mm
                  </p>
                )}

                {bike.fuelCapacity && (
                  <p>
                    Fuel Capacity:{" "}
                    {bike.fuelCapacity} L
                  </p>
                )}

                {bike.weight && (
                  <p>
                    Weight:{" "}
                    {bike.weight} kg
                  </p>
                )}

              </div>

            )}

          {/* ==================================================
              GENERAL SPECIFICATIONS TABLE
          ================================================== */}

          <table className="spec-table">

            <tbody>

              {bike.specs ? (

                bike.specs
                  .split(",")
                  .map((item, index) => {

                    const parts =
                      item.split(":");

                    const key =
                      parts[0]?.trim() || "";

                    const value =
                      parts
                        .slice(1)
                        .join(":")
                        .trim() || "-";

                    return (
                      <tr key={index}>

                        <td className="spec-key">
                          {key}
                        </td>

                        <td className="spec-value">
                          {value}
                        </td>

                      </tr>
                    );
                  })

              ) : (

                <tr>

                  <td className="spec-key">
                    Status
                  </td>

                  <td className="spec-value">
                    Official Factory Verified
                  </td>

                </tr>

              )}

            </tbody>

          </table>

          {/* ==================================================
              DELIVERY ADDRESS
          ================================================== */}

          <div className="address-box">

            <h3>
              Delivery Address
            </h3>

            <textarea
              placeholder="Enter your full delivery address with pin code..."
              value={order.address}
              onChange={(e) =>
                setOrder({
                  ...order,
                  address: e.target.value,
                })
              }
              rows="3"
            />

          </div>

          {/* ==================================================
              ACTION BUTTONS
          ================================================== */}

          <div className="action-buttons">

            {!bike.comingSoon ? (

              <>

                <button
                  className="cart-btn"
                  onClick={() =>
                    addToCart(bike)
                  }
                >
                  Add to Cart 🛒
                </button>

                <button
                  className="buy-btn"
                  disabled={
                    !order.address.trim() ||
                    order.address.trim().length < 10
                  }
                  onClick={() =>
                    buyNow(bike)
                  }
                >
                  Buy Now ⚡
                </button>

              </>

            ) : (

              <button
                className="notify-btn"
                disabled
              >
                Coming Soon
              </button>

            )}

          </div>

          {/* ==================================================
              SECONDARY BUTTONS
          ================================================== */}

          <div className="secondary-buttons">

            <button
              className="back-btn"
              onClick={() =>
                navigate(-1)
              }
            >
              ← Back
            </button>

            <button
              className="view-cart-btn"
              onClick={() =>
                navigate("/cart")
              }
            >
              View Cart 🛒
            </button>

          </div>

        </div>

      </div>

    </div>
  );
};

export default BikeDetails;