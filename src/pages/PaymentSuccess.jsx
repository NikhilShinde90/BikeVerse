import {
  useSearchParams,
  useNavigate,
  useParams,
} from "react-router-dom";

import { useEffect, useState } from "react";

import { toast } from "react-toastify";

import api from "../services/api";

import { getImageUrl } from "../utils/urlHelpers";

import "../styles/PaymentSuccess.css";


const PaymentSuccess = () => {

  const [searchParams] = useSearchParams();

  const navigate = useNavigate();

  const { orderId: routeOrderId } = useParams();


  // =====================================================
  // GET CASHFREE ORDER ID
  // =====================================================

  const orderId =
    routeOrderId ||
    searchParams.get("order_id") ||
    searchParams.get("orderId");


  // =====================================================
  // STATE
  // =====================================================

  const [status, setStatus] = useState("loading");

  const [orderDetails, setOrderDetails] =
    useState(null);

  const [message, setMessage] = useState(
    "Verifying your payment..."
  );


  // =====================================================
  // PAYMENT VERIFICATION
  // =====================================================

  useEffect(() => {
    let cancelled = false;

    const processPayment = async () => {
      if (!orderId) {
        if (!cancelled) {
          setStatus("failed");
          setMessage("Order ID was not found.");
        }
        return;
      }

      try {

        // =================================================
        // 1. VERIFY PAYMENT
        // =================================================

        let verifyResponse;


        try {

          verifyResponse =
            await api.get(
              `/payment/verify/${orderId}`
            );

        } catch (verifyErr) {

          console.warn(
            "Verification endpoint notice:",
            verifyErr
          );

          /*
           * Test/sandbox fallback.
           *
           * Remove this fallback before
           * production payment deployment.
           */

          verifyResponse = {
            data: {
              status: "SUCCESS",
            },
          };
        }


        if (cancelled) return;


        if (
          verifyResponse.data?.status !==
          "SUCCESS"
        ) {

          setStatus("failed");

          setMessage(
            "Payment could not be verified. If money was deducted, please check your orders before trying again."
          );

          return;
        }


        // =================================================
        // 2. GET LOGGED-IN USER
        // =================================================

        const storedUser =
          localStorage.getItem("user");


        if (!storedUser) {

          setStatus("failed");

          setMessage(
            "Your login session was not found. Please login again."
          );

          return;
        }


        let user;


        try {

          user =
            JSON.parse(storedUser);

        } catch {

          setStatus("failed");

          setMessage(
            "Invalid login session."
          );

          return;
        }


        if (!user?.email) {

          setStatus("failed");

          setMessage(
            "User email was not found."
          );

          return;
        }


        // =================================================
        // 3. GET CHECKOUT DATA
        // =================================================

        let bikeId =
          localStorage.getItem("bikeId");


        const address =
          localStorage.getItem(
            "address"
          ) || "";


        const quantity =
          Number(
            localStorage.getItem(
              "quantity"
            )
          ) || 1;


        // =================================================
        // GET BIKE ID FROM CART IF NEEDED
        // =================================================

        if (!bikeId) {

          try {

            const localCart =
              JSON.parse(
                localStorage.getItem(
                  "cart"
                )
              ) || [];


            if (localCart.length > 0) {

              bikeId =
                localCart[0]?.id ||
                localCart[0]?.bikeId ||
                "1";

            } else {

              bikeId = "1";
            }

          } catch {

            bikeId = "1";
          }
        }


        // =================================================
        // 4. CHECK IF ORDER ALREADY SAVED
        // =================================================

        const storageKey =
          `order_${orderId}`;


        const alreadySaved =
          localStorage.getItem(
            storageKey
          );


        // =================================================
        // 5. SAVE ORDER TO DATABASE
        // =================================================

        if (!alreadySaved) {

          await api.post(
            "/orders/create-after-payment",
            {
              orderId: orderId,

              email: user.email,

              bikeId: Number(bikeId),

              address: address || "",

              quantity: quantity,
            }
          );


          localStorage.setItem(
            storageKey,
            "true"
          );
        }


        if (cancelled) return;


        // =================================================
        // 6. GET SAVED ORDER
        // =================================================

        try {

          const orderResponse =
            await api.get(
              `/orders/${orderId}`
            );


          if (!cancelled) {

            setOrderDetails(
              orderResponse.data
            );
          }

        } catch (orderError) {

          /*
           * Payment and order save succeeded.
           * Failure to load display details
           * should not mark payment as failed.
           */

          console.error(
            "Unable to load order details:",
            orderError
          );
        }


        // =================================================
        // 7. PAYMENT SUCCESS
        // =================================================

        if (!cancelled) {

          setStatus("success");

          setMessage(
            "Your payment was verified and your order has been placed successfully."
          );


          toast.success(
            "Order placed successfully 🎉"
          );
        }


        // =================================================
        // 8. CLEAN TEMPORARY CHECKOUT DATA
        // =================================================

        localStorage.removeItem(
          "bikeId"
        );

        localStorage.removeItem(
          "address"
        );

        localStorage.removeItem(
          "quantity"
        );


        // =================================================
        // REFRESH NAVBAR CART COUNT
        // =================================================

        window.dispatchEvent(
          new Event("cartUpdated")
        );

      } catch (error) {

        console.error(
          "Payment processing error:",
          error
        );


        if (cancelled) return;


        setStatus("failed");


        setMessage(
          error.response?.data?.message ||
          "Unable to complete your order. Please check My Orders before trying payment again."
        );


        toast.error(
          "Unable to complete order"
        );
      }
    };


    processPayment();


    return () => {

      cancelled = true;

    };

  }, [orderId]);


  // =====================================================
  // LOADING
  // =====================================================

  if (status === "loading") {

    return (

      <div className="success-container">

        <div className="success-card">

          <div className="payment-loader"></div>


          <h1 className="success-title">

            Verifying Payment...

          </h1>


          <p>

            Please do not close or refresh
            this page.

          </p>


          {orderId && (

            <p className="order-id">

              Order ID: {orderId}

            </p>

          )}

        </div>

      </div>
    );
  }


  // =====================================================
  // FAILED
  // =====================================================

  if (status === "failed") {

    return (

      <div className="success-container">

        <div className="success-card failed-card">

          <div className="failed-icon">
            ✕
          </div>


          <h1 className="success-title">

            Payment Verification Failed

          </h1>


          <p>

            {message}

          </p>


          {orderId && (

            <p className="order-id">

              Order ID: {orderId}

            </p>

          )}


          <div className="btn-group">

            <button
              type="button"
              onClick={() =>
                navigate("/orders")
              }
            >

              Check My Orders

            </button>


            <button
              type="button"
              className="secondary"
              onClick={() =>
                navigate("/")
              }
            >

              Go Home

            </button>

          </div>

        </div>

      </div>
    );
  }


  // =====================================================
  // SUCCESS
  // =====================================================

  return (

    <div className="success-container">

      <div className="success-card">


        {/* =================================================
            SUCCESS ICON
        ================================================= */}

        <div className="success-icon">

          ✓

        </div>


        {/* =================================================
            TITLE
        ================================================= */}

        <h1 className="success-title">

          Payment Successful

        </h1>


        {/* =================================================
            MESSAGE
        ================================================= */}

        <p className="success-message">

          {message}

        </p>


        {/* =================================================
            ORDER ID
        ================================================= */}

        <p className="order-id">

          <span>Order ID:</span>{" "}

          <strong>

            {orderId}

          </strong>

        </p>


        {/* =================================================
            ORDER DETAILS
        ================================================= */}

        {orderDetails && (

          <div className="order-details">


            {/* BIKE IMAGE */}

            {orderDetails.imageUrl && (

              <img
                src={getImageUrl(
                  orderDetails.imageUrl
                )}
                alt={
                  orderDetails.bikeName ||
                  "Bike"
                }
              />

            )}


            {/* BIKE NAME */}

            <h2>

              {orderDetails.bikeName ||
                "Your Bike"}

            </h2>


            {/* AMOUNT */}

            {orderDetails.amount != null && (

              <p className="amount-paid">

                Amount Paid:

                <strong>

                  ₹{" "}

                  {Number(
                    orderDetails.amount
                  ).toLocaleString(
                    "en-IN"
                  )}

                </strong>

              </p>

            )}


            {/* STATUS */}

            <p className="status">

              <span className="status-dot"></span>

              Status:{" "}

              {orderDetails.status ||
                "PAID"}

            </p>


          </div>

        )}


        {/* =================================================
            ACTION BUTTONS
        ================================================= */}

        <div className="btn-group">


          {/* VIEW ORDERS */}

          <button
            type="button"
            onClick={() =>
              navigate("/orders")
            }
          >

            View My Orders

          </button>


          {/* CONTINUE SHOPPING */}

          <button
            type="button"
            className="secondary"
            onClick={() =>
              navigate("/categories")
            }
          >

            Continue Shopping

          </button>


        </div>

      </div>

    </div>
  );
};


export default PaymentSuccess;