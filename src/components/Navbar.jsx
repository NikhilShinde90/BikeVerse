import { Link, useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState, useRef } from "react";
import "../styles/Navbar.css";

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dropdownRef = useRef();

  const getUser = () => {
    const data = localStorage.getItem("user");
    return data ? JSON.parse(data) : null;
  };

  const [user, setUser] = useState(getUser());
  const [open, setOpen] = useState(false);

  // Sync user
  useEffect(() => {
    const syncUser = () => setUser(getUser());

    window.addEventListener("storage", syncUser);
    window.addEventListener("userChanged", syncUser);

    return () => {
      window.removeEventListener("storage", syncUser);
      window.removeEventListener("userChanged", syncUser);
    };
  }, []);

  // Close dropdown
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
    window.dispatchEvent(new Event("userChanged"));
    navigate("/");
  };

  const isActive = (path) => location.pathname === path;

  // ✅ FIXED ROLE LOGIC
  const rawRole = user?.role || "";
  const role = rawRole.toUpperCase();

  let displayName = user?.name || user?.email;

  if (role.includes("ADMIN")) {
    displayName = `Admin (${displayName})`;
  } else if (role.includes("DEALER")) {
    displayName = `Dealer (${displayName})`;
  }

  return (
    <nav className="navbar">
      <h2 className="logo" onClick={() => navigate("/")}>
        BikeVerse
      </h2>

      <ul className="nav-links">
        <li className={isActive("/") ? "active" : ""}>
          <Link to="/">Home</Link>
        </li>

        <li className={isActive("/categories") ? "active" : ""}>
          <Link to="/categories">Categories</Link>
        </li>

        <li className={isActive("/featured") ? "active" : ""}>
          <Link to="/featured">Featured</Link>
        </li>

        <li className={isActive("/about") ? "active" : ""}>
          <Link to="/about">About</Link>
        </li>

        <li className={isActive("/contact") ? "active" : ""}>
          <Link to="/contact">Contact</Link>
        </li>

        {/* Orders only for USER */}
        {role.includes("USER") && !role.includes("ADMIN") && (
          <li className={isActive("/orders") ? "active" : ""}>
            <Link to="/orders">Orders</Link>
          </li>
        )}

        {/* Dealer Dashboard */}
        {role.includes("DEALER") && (
          <li className={isActive("/dealer/dashboard") ? "active" : ""}>
            <Link to="/dealer/dashboard">Dashboard</Link>
          </li>
        )}

        {!user ? (
          <>
            <li className="dropdown" ref={dropdownRef}>
              <span onClick={() => setOpen(!open)} className="dropdown-toggle">
                Login ▾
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
                </ul>
              )}
            </li>

            <li>
              <Link to="/signup" className="login-btn">
                Sign Up
              </Link>
            </li>
          </>
        ) : (
          <li className="profile-menu" ref={dropdownRef}>
            <span
              className="profile-name"
              onClick={() => setOpen(!open)}
            >
              👤 {displayName}
            </span>

            {open && (
              <div className="profile-dropdown">
                <p>{role}</p>
                <button onClick={handleLogout}>Logout</button>
              </div>
            )}
          </li>
        )}
      </ul>

      <div className="menu-icon">
        ☰
      </div>
    </nav>
  );
};

export default Navbar;