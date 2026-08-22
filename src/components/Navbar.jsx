import { Link, useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import { toast } from "react-toastify";
import { FiSearch, FiShoppingCart, FiUser, FiMenu, FiX } from "react-icons/fi";
import api from "../services/api";
import "../styles/Navbar.css";

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dropdownRef = useRef();

  const getUser = () => {
    const data = localStorage.getItem("user");
    if (!data) return null;

    try {
      return JSON.parse(data);
    } catch {
      // A stale value must not prevent the application from rendering.
      localStorage.removeItem("user");
      return null;
    }
  };

  const [user, setUser] = useState(getUser());
  const [open, setOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");

  // ===========================
  // REAL E-COMMERCE CART SYNC
  // ===========================
  const getLocalCartCount = () => {
    try {
      const localCart = JSON.parse(localStorage.getItem("cart") || "[]");
      return localCart.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);
    } catch {
      return 0;
    }
  };

  const syncCartAndUser = async () => {
    const currentUser = getUser();
    setUser(currentUser);

    let count = 0;

    if (currentUser && currentUser.id) {
      try {
        const url = `/cart/count/${currentUser.id}`;
        const res = await api.get(url);
        const apiCount =
          typeof res.data === "object" && res.data !== null && "count" in res.data
            ? Number(res.data.count) || 0
            : Number(res.data) || 0;

        count = apiCount;
      } catch (error) {
        console.warn("Cart count API notice:", error);
      }
    }

    if (count === 0) {
      count = getLocalCartCount();
    }

    setCartCount(count);
  };
  useEffect(() => {
    syncCartAndUser();

    window.addEventListener("storage", syncCartAndUser);
    window.addEventListener("cartUpdated", syncCartAndUser);
    window.addEventListener("userChanged", syncCartAndUser);

    return () => {
      window.removeEventListener("storage", syncCartAndUser);
      window.removeEventListener("cartUpdated", syncCartAndUser);
      window.removeEventListener("userChanged", syncCartAndUser);
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("dealer");
    localStorage.removeItem("admin");

    window.dispatchEvent(new Event("userChanged"));

    setOpen(false);

    toast.success("Logged out successfully 👋");

    setTimeout(() => {
      navigate("/");
    }, 1000);
  };

  // ===========================
  // SEARCH SUBMIT LOGIC
  // ===========================
  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?query=${encodeURIComponent(searchQuery)}`);
      setSearchQuery("");
      setMobileMenuOpen(false);
    }
  };

  const closeMobileMenu = () => setMobileMenuOpen(false);
  const isActive = (path) => location.pathname === path;

  const rawRole = user?.role || "";
  const role = rawRole.toUpperCase();

  // ✅ FIX 1: Added fallback "User" so displayName is never completely empty/null
  let displayName = user?.name || user?.email || "User";

  if (role.includes("ADMIN")) displayName = `Admin (${displayName})`;
  else if (role.includes("DEALER")) displayName = `Dealer (${displayName})`;

  return (
    <nav className="navbar">
      <div className="nav-brand">
        <motion.h2
          className="logo"
          onClick={() => navigate("/")}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.98 }}
          transition={{ duration: 0.18 }}
        >
          BikeVerse
        </motion.h2>
      </div>

      <form className="nav-search" onSubmit={handleSearch}>
        <input
          type="text"
          placeholder="Search bikes, brands, or categories..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <motion.button whileHover={{ y: -2 }} transition={{ duration: 0.15 }} type="submit" className="search-btn">
          <FiSearch />
        </motion.button>
      </form>

      <div className={`nav-actions ${mobileMenuOpen ? "mobile-open" : ""}`}>
        <ul className="nav-links">
          <li className={isActive("/") ? "active" : ""}>
            <Link to="/" onClick={closeMobileMenu}>
              Home
            </Link>
          </li>

          <li className={isActive("/categories") ? "active" : ""}>
            <Link to="/categories" onClick={closeMobileMenu}>
              Categories
            </Link>
          </li>

          <li className={isActive("/featured") ? "active" : ""}>
            <Link to="/featured" onClick={closeMobileMenu}>
              Featured
            </Link>
          </li>

          <li className={isActive("/about") ? "active" : ""}>
            <Link to="/about" onClick={closeMobileMenu}>
              Blog
            </Link>
          </li>

          <li className={isActive("/contact") ? "active" : ""}>
            <Link to="/contact" onClick={closeMobileMenu}>
              Contact
            </Link>
          </li>

          {role.includes("USER") && !role.includes("ADMIN") && (
            <li className={isActive("/orders") ? "active" : ""}>
              <Link to="/orders" onClick={closeMobileMenu}>
                Orders
              </Link>
            </li>
          )}

          {role.includes("DEALER") && (
            <li className={isActive("/dealer/dashboard") ? "active" : ""}>
              <Link to="/dealer/dashboard" onClick={closeMobileMenu}>
                Dashboard
              </Link>
            </li>
          )}

          {role.includes("ADMIN") && (
            <li className={isActive("/admin/dashboard") ? "active" : ""}>
              <Link to="/admin/dashboard" onClick={closeMobileMenu}>
                Dashboard
              </Link>
            </li>
          )}
        </ul>

        <div className="nav-icons">
          <div
            className="nav-cart-btn"
            onClick={() => {
              navigate("/cart");
              closeMobileMenu();
            }}
          >
            <FiShoppingCart className="icon" />
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </div>

          {!user ? (
            <div className="dropdown" ref={dropdownRef}>
              <span
                onClick={() => setOpen(!open)}
                className="dropdown-toggle login-btn"
              >
                Login
              </span>
              {open && (
                <ul className="dropdown-menu">
                  <li>
                    <Link to="/login/user" onClick={() => setOpen(false)}>
                      User Login
                    </Link>
                  </li>
                  <li>
                    <Link to="/login/admin" onClick={() => setOpen(false)}>
                      Admin Login
                    </Link>
                  </li>
                  <li>
                    <Link to="/login/dealer" onClick={() => setOpen(false)}>
                      Dealer Login
                    </Link>
                  </li>
                  <hr />
                  <li>
                    <Link to="/signup" onClick={() => setOpen(false)}>
                      Create Account
                    </Link>
                  </li>
                </ul>
              )}
            </div>
          ) : (
            <div className="profile-menu" ref={dropdownRef}>
              <div className="profile-toggle" onClick={() => setOpen(!open)}>
                <div className="profile-avatar-icon">
                  {displayName?.charAt(0)?.toUpperCase() || <FiUser />}
                </div>
                <span className="profile-name">
                  {displayName?.split(" ")[0]}
                </span>
              </div>
              {open && (
                <div className="profile-dropdown">
                  <div className="role-text">{role}</div>

                  <button
                    className="menu-btn"
                    onClick={() => {
                      navigate("/profile");
                      setOpen(false);
                    }}
                  >
                    👤 My Profile
                  </button>

                  {role.includes("USER") && (
                    <button
                      className="menu-btn"
                      onClick={() => {
                        navigate("/orders");
                        setOpen(false);
                      }}
                    >
                      📦 My Orders
                    </button>
                  )}

                  <button
                    className="menu-btn"
                    onClick={() => {
                      navigate("/cart");
                      setOpen(false);
                    }}
                  >
                    🛒 My Cart ({cartCount})
                  </button>

                  <button className="logout-btn" onClick={handleLogout}>
                    🚪 Logout
                  </button>
                </div>
              )}
            </div>
          )}
          {/* <li className={isActive("/profile") ? "active" : ""}>
            <Link to="/profile" onClick={closeMobileMenu}>
              My Profile
            </Link>
          </li> */}
        </div>
      </div>

      <div
        className="menu-icon"
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
      >
        {mobileMenuOpen ? <FiX /> : <FiMenu />}
      </div>
    </nav>
  );
};

export default Navbar;
