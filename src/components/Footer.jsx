import { useNavigate, useLocation } from "react-router-dom";
import { FiFacebook, FiTwitter, FiInstagram, FiMail, FiPhone, FiMapPin } from "react-icons/fi";
import { toast } from "react-toastify";
import "../styles/Footer.css";

const Footer = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Hide footer on admin or dealer dashboard layouts
  const isDashboard = location.pathname.startsWith("/admin") || location.pathname.startsWith("/dealer");
  if (isDashboard) return null;

  const handleSubscribe = (e) => {
    e.preventDefault();
    const emailInput = e.target.querySelector('input[type="email"]');
    if (emailInput && emailInput.value) {
      toast.success(`Subscribed successfully with ${emailInput.value}! 🏍️`);
      emailInput.value = "";
    }
  };

  return (
    <footer className="footer">
      <div className="footer-container">
        
        {/* Brand Section */}
        <div className="footer-brand">
          <h2 className="footer-logo" onClick={() => navigate("/")}>BikeVerse</h2>
          <p className="footer-desc">
            Your premium platform to discover, compare, and order state-of-the-art bikes from verified dealers worldwide.
          </p>
          <div className="social-icons">
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="social-icon">
              <FiFacebook />
            </a>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="social-icon">
              <FiTwitter />
            </a>
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="social-icon">
              <FiInstagram />
            </a>
          </div>
        </div>

        {/* Quick Links & Categories */}
        <div className="footer-links-group">
          <div className="footer-section">
            <h4>Explore</h4>
            <ul>
              <li onClick={() => navigate("/")}>Home</li>
              <li onClick={() => navigate("/categories")}>Categories</li>
              <li onClick={() => navigate("/featured")}>Featured Bikes</li>
              <li onClick={() => navigate("/about")}>About Us</li>
            </ul>
          </div>

          <div className="footer-section">
            <h4>Bikes</h4>
            <ul>
              <li onClick={() => navigate("/bikes/sports")}>Sports Bikes</li>
              <li onClick={() => navigate("/bikes/cruiser")}>Cruiser Bikes</li>
              <li onClick={() => navigate("/bikes/electric")}>Electric Bikes</li>
              <li onClick={() => navigate("/bikes/adventure")}>Adventure Bikes</li>
            </ul>
          </div>

          <div className="footer-section">
            <h4>Support & Contact</h4>
            <ul>
              <li onClick={() => navigate("/contact")}>Contact Us</li>
              <li><FiPhone className="inline-icon" /> +1 (800) 555-BIKE</li>
              <li><FiMapPin className="inline-icon" /> 100 Moto Blvd, CA</li>
            </ul>
          </div>
        </div>

        {/* Newsletter Section */}
        <div className="footer-newsletter">
          <h4>Stay in the Loop</h4>
          <p>Get notified about new stock, special offers, and dealer community news.</p>
          <form className="newsletter-form" onSubmit={handleSubscribe}>
            <div className="newsletter-input-wrapper">
              <FiMail className="mail-icon" />
              <input type="email" placeholder="Enter your email" required />
            </div>
            <button type="submit" className="subscribe-btn">Subscribe</button>
          </form>
        </div>

      </div>

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} BikeVerse. All Rights Reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;
