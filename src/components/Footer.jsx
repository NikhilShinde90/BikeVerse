import { useNavigate, useLocation } from "react-router-dom";

import {
  FiFacebook,
  FiTwitter,
  FiInstagram,
  FiMail,
  FiPhone,
  FiMapPin,
  FiArrowUpRight,
} from "react-icons/fi";

import { toast } from "react-toastify";

import "../styles/Footer.css";

const Footer = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Hide footer on admin/dealer dashboard
  const isDashboard =
    location.pathname.startsWith("/admin") ||
    location.pathname.startsWith("/dealer");

  if (isDashboard) {
    return null;
  }

  const handleSubscribe = (e) => {
    e.preventDefault();

    const form = e.currentTarget;
    const emailInput = form.querySelector('input[type="email"]');

    if (!emailInput?.value) {
      return;
    }

    toast.success(
      `Subscribed successfully with ${emailInput.value}! 🏍️`
    );

    form.reset();
  };

  return (
    <footer className="bv-footer">

      {/* =====================================================
          FOOTER MAIN
      ===================================================== */}

      <div className="bv-footer-container">

        {/* ===================================================
            BRAND
        =================================================== */}

        <div className="bv-footer-brand">

          <h2
            className="bv-footer-logo"
            onClick={() => navigate("/")}
          >
            Bike<span>Verse</span>
          </h2>

          <p className="bv-footer-description">
            Your premium platform to discover, compare, and
            order state-of-the-art bikes from verified dealers
            worldwide.
          </p>

          <div className="bv-footer-social">

            <a
              href="https://facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              className="bv-social-btn"
              aria-label="Facebook"
            >
              <FiFacebook />
            </a>

            <a
              href="https://twitter.com"
              target="_blank"
              rel="noopener noreferrer"
              className="bv-social-btn"
              aria-label="Twitter"
            >
              <FiTwitter />
            </a>

            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              className="bv-social-btn"
              aria-label="Instagram"
            >
              <FiInstagram />
            </a>

          </div>

        </div>


        {/* ===================================================
            EXPLORE
        =================================================== */}

        <div className="bv-footer-column">

          <h3 className="bv-footer-heading">
            Explore
          </h3>

          <ul className="bv-footer-list">

            <li onClick={() => navigate("/")}>
              Home
              <FiArrowUpRight />
            </li>

            <li onClick={() => navigate("/categories")}>
              Categories
              <FiArrowUpRight />
            </li>

            <li onClick={() => navigate("/featured")}>
              Featured Bikes
              <FiArrowUpRight />
            </li>

            <li onClick={() => navigate("/about")}>
              About Us
              <FiArrowUpRight />
            </li>

          </ul>

        </div>


        {/* ===================================================
            BIKES
        =================================================== */}

        <div className="bv-footer-column">

          <h3 className="bv-footer-heading">
            Bikes
          </h3>

          <ul className="bv-footer-list">

            <li onClick={() => navigate("/bikes/sports")}>
              Sports Bikes
              <FiArrowUpRight />
            </li>

            <li onClick={() => navigate("/bikes/cruiser")}>
              Cruiser Bikes
              <FiArrowUpRight />
            </li>

            <li onClick={() => navigate("/bikes/electric")}>
              Electric Bikes
              <FiArrowUpRight />
            </li>

            <li onClick={() => navigate("/bikes/adventure")}>
              Adventure Bikes
              <FiArrowUpRight />
            </li>

          </ul>

        </div>


        {/* ===================================================
            SUPPORT
        =================================================== */}

        <div className="bv-footer-column">

          <h3 className="bv-footer-heading">
            Support & Contact
          </h3>

          <ul className="bv-footer-list bv-contact-list">

            <li onClick={() => navigate("/contact")}>
              Contact Us
              <FiArrowUpRight />
            </li>

            <li className="bv-contact-item">
              <FiPhone />
              <span>+1 (800) 555-BIKE</span>
            </li>

            <li className="bv-contact-item">
              <FiMapPin />
              <span>100 Moto Blvd, CA</span>
            </li>

          </ul>

        </div>


        {/* ===================================================
            NEWSLETTER
        =================================================== */}

        <div className="bv-newsletter">

          <div className="bv-newsletter-content">

            <h3 className="bv-newsletter-title">
              Stay in the Loop
            </h3>

            <p className="bv-newsletter-description">
              Get notified about new stock, special offers,
              and dealer community news.
            </p>

          </div>


          <form
            className="bv-newsletter-form"
            onSubmit={handleSubscribe}
          >

            <div className="bv-newsletter-input">

              <FiMail />

              <input
                type="email"
                placeholder="Enter your email"
                aria-label="Email address"
                required
              />

            </div>


            <button
              type="submit"
              className="bv-subscribe-button"
            >
              Subscribe
              <FiArrowUpRight />
            </button>

          </form>

        </div>

      </div>


      {/* =====================================================
          BOTTOM
      ===================================================== */}

      <div className="bv-footer-bottom">

        <p>
          © {new Date().getFullYear()} BikeVerse.
          All Rights Reserved.
        </p>

        <div className="bv-footer-bottom-links">

          <span>
            Privacy
          </span>

          <span>
            Terms
          </span>

        </div>

      </div>

    </footer>
  );
};

export default Footer;