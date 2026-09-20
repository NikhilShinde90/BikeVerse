import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./App.css";
import "./styles/theme.css";

import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { ThemeProvider } from "./context/ThemeContext";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./routes/ProtectedRoute";

import Profile from "./pages/Profile";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// Pages
import Welcome from "./pages/Welcome";
import Login from "./pages/UserLogin";
import DealerLogin from "./pages/DealerLogin";
import AdminLogin from "./pages/AdminLogin";
import SignUp from "./pages/SignUp";

import Categories from "./pages/Categories";
import Blog from "./pages/Blog";
import Contact from "./pages/Contact";

import BikeList from "./pages/BikeList";
import BikeDetails from "./pages/BikeDetails";
import ErrorBoundary from "./components/ErrorBoundary";
import PaymentSuccess from "./pages/PaymentSuccess";
import Orders from "./pages/Orders";

import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";

import FeaturedPage from "./pages/FeaturedPage";
import SearchResults from "./pages/SearchResults";
import ResetPassword from "./pages/ResetPassword";

// Dashboards
import AdminDashboard from "./pages/AdminDashboard";
import DealerDashboard from "./pages/DealerDashboard";
import UserDashboard from "./pages/UserDashboard";

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <CartProvider>
            <BrowserRouter>
              <Navbar />

              <Routes>
                {/* HOME */}
                <Route path="/" element={<Welcome />} />

                {/* LOGIN */}
                <Route path="/login/user" element={<Login />} />
                <Route path="/login/dealer" element={<DealerLogin />} />
                <Route path="/login/admin" element={<AdminLogin />} />

                {/* SIGNUP */}
                <Route path="/signup" element={<SignUp />} />
                <Route path="/reset-password" element={<ResetPassword />} />

                {/* NAVIGATION */}
                <Route path="/categories" element={<Categories />} />
                <Route path="/featured" element={<FeaturedPage />} />
                <Route path="/about" element={<Blog />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/search" element={<SearchResults />} />

                {/* BIKES */}
                <Route path="/bikes" element={<BikeList />} />
                <Route path="/bikes/:category" element={<BikeList />} />
                <Route path="/bike/:id" element={<ErrorBoundary><BikeDetails /></ErrorBoundary>} />

                {/* PAYMENT */}
                <Route path="/payment-success/:orderId" element={<PaymentSuccess />} />
                <Route path="/payment-success" element={<PaymentSuccess />} />
                <Route path="/order-success" element={<PaymentSuccess />} />

                {/* ORDERS */}
                <Route path="/orders" element={<Orders />} />

                <Route path="/cart" element={<Cart />} />
                <Route path="/checkout" element={<Checkout />} />

                {/* DASHBOARDS */}
                <Route
                  path="/admin/dashboard"
                  element={
                    <ProtectedRoute role="ADMIN">
                      <AdminDashboard />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/dealer/dashboard"
                  element={
                    <ProtectedRoute role="DEALER">
                      <DealerDashboard />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/user/dashboard"
                  element={
                    <ProtectedRoute role="USER">
                      <UserDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute role="USER">
                      <Profile />
                    </ProtectedRoute>
                  }
                />
              </Routes>
              <Footer />
              <ToastContainer position="top-right" autoClose={3000} theme="colored" />
            </BrowserRouter>
          </CartProvider>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
