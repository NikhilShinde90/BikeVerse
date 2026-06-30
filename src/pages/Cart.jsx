import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Cart.css";

const Cart = () => {
  const [cart, setCart] = useState([]);
  const navigate = useNavigate();

  // Load cart from localStorage
useEffect(() => {
  let data = JSON.parse(localStorage.getItem("cart")) || [];

  
  data = data.map(item => ({
    ...item,
    quantity: item.quantity || 1
  }));

  setCart(data);
  localStorage.setItem("cart", JSON.stringify(data)); 
}, []);

  // Save cart to localStorage
  const updateCart = (updatedCart) => {
    setCart(updatedCart);
    localStorage.setItem("cart", JSON.stringify(updatedCart));
  };

  // ➕ Increase quantity
  const increaseQty = (id) => {
    const updatedCart = cart.map((item) =>
      item.id === id
        ? { ...item, quantity: item.quantity + 1 }
        : item
    );
    updateCart(updatedCart);
  };

  // ➖ Decrease quantity
  const decreaseQty = (id) => {
    const updatedCart = cart
      .map((item) =>
        item.id === id
          ? { ...item, quantity: item.quantity - 1 }
          : item
      )
      .filter((item) => item.quantity > 0); // remove if 0

    updateCart(updatedCart);
  };

  //  Remove item
  const removeItem = (id) => {
    const updatedCart = cart.filter((item) => item.id !== id);
    updateCart(updatedCart);
  };

  // calculation
 const totalAmount = cart.reduce(
  (sum, item) =>
    sum + (Number(item.price) || 0) * (Number(item.quantity) || 0),
  0
);

  return (
  <div className="cart-page">
    <div className="cart-container">

      {/* LEFT */}
      <div className="cart-left">
        <h2>🛒 My Cart</h2>

        {cart.length === 0 ? (
          <div className="empty-cart">Your cart is empty</div>
        ) : (
          cart.map((item) => (
            <div key={item.id} className="cart-card">

              <div className="cart-info">
                <h4>{item.name}</h4>
                <p>Price: ₹ {item.price}</p>

                <div className="cart-qty">
                  <button onClick={() => decreaseQty(item.id)}>-</button>
                  <span>{item.quantity}</span>
                  <button onClick={() => increaseQty(item.id)}>+</button>
                </div>

                <button
                  className="remove-btn"
                  onClick={() => removeItem(item.id)}
                >
                  Remove
                </button>
              </div>

              <div>
                <h4>₹ {item.price * item.quantity}</h4>
              </div>

            </div>
          ))
        )}
      </div>

      {/* RIGHT */}
      {cart.length > 0 && (
        <div className="cart-right">
          <div className="price-box">
            <h3>Price Details</h3>

            <div className="price-row">
              <span>Total Items</span>
              <span>{cart.length}</span>
            </div>

            <div className="price-row price-total">
              <span>Total Amount</span>
              <span>₹ {totalAmount}</span>
            </div>

            <button
              className="checkout-btn"
              onClick={() => navigate("/checkout")}
            >
              Proceed to Checkout
            </button>
          </div>
        </div>
      )}

    </div>
  </div>
);
};

export default Cart;