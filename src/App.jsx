import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./App.css";

import Navbar from "./components/Navbar";
import ProtectedRoute from "./routes/ProtectedRoute";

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
import PaymentSuccess from "./pages/PaymentSuccess";
import Orders from "./pages/Orders";

import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";

import FeaturedPage from "./pages/FeaturedPage";

// Dashboards
import AdminDashboard from "./pages/AdminDashboard";
import DealerDashboard from "./pages/DealerDashboard";
import UserDashboard from "./pages/UserDashboard";

function App() {
  return (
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

        {/* NAVIGATION */}
        <Route path="/categories" element={<Categories />} />
        <Route path="/featured" element={<FeaturedPage />} />
        <Route path="/about" element={<Blog />} />
        <Route path="/contact" element={<Contact />} />

        {/* BIKES */}
        <Route path="/bikes" element={<BikeList />} />
        <Route path="/bikes/:category" element={<BikeList />} />
        <Route path="/bike/:id" element={<BikeDetails />} />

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
      </Routes>
    </BrowserRouter>
  );
}

export default App;