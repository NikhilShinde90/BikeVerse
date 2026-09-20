/* global process */
import express from "express";
import cors from "cors";
import { v4 as uuidv4 } from "uuid";

const app = express();
app.use(cors());
app.use(express.json());

// =========================================================
// IN-MEMORY DATABASE STORES
// =========================================================

let users = [
  { id: "1", name: "admin", email: "admin@autoverse.com", password: "admin123", role: "ADMIN", token: "admin-token", phone: "9876543210", address: "123 Admin HQ, Mumbai, 400001" },
  { id: "2", name: "dealer", email: "dealer@autoverse.com", password: "dealer123", role: "DEALER", token: "dealer-token", phone: "9876543211", address: "456 Dealer Plaza, Pune, 411001" },
  { id: "3", name: "user", email: "user@autoverse.com", password: "user123", role: "USER", token: "user-token", phone: "9876543212", address: "789 User Colony, Bandra, Mumbai, 400050" },
];

let bikes = [
  {
    id: "b1",
    name: "Royal Enfield Classic 350",
    price: 150000,
    category: "Cruiser",
    imageUrl: "https://images.pexels.com/photos/6332594/pexels-photo-6332594.jpeg",
    images: [
      "https://images.pexels.com/photos/6332594/pexels-photo-6332594.jpeg",
      "/Images/classic350.jpg",
      "/Images/meteor350.jpg"
    ],
    dealer: "dealer",
    rating: 4.7,
    description: "Classic styling with modern features and smooth cruising performance.",
    specs: "Engine: 349cc, Power: 20.2 bhp, Mileage: 35 kmpl, Fuel Tank: 13L",
    stock: 10
  },
  {
    id: "b2",
    name: "Yamaha R15",
    price: 190000,
    category: "Sport",
    imageUrl: "https://images.pexels.com/photos/1069553/pexels-photo-1069553.jpeg",
    images: [
      "https://images.pexels.com/photos/1069553/pexels-photo-1069553.jpeg",
      "/Images/R15.jpg",
      "/Images/rs.jpg"
    ],
    dealer: "dealer",
    rating: 4.6,
    description: "Aerodynamic design with track-inspired performance for sports bike enthusiasts.",
    specs: "Engine: 155cc, Power: 18.4 bhp, Mileage: 40 kmpl, Fuel Tank: 11L",
    stock: 8
  },
  {
    id: "b3",
    name: "Kawasaki Ninja ZX-10R",
    price: 1650000,
    category: "Sport",
    imageUrl: "/Images/ninja.jpg",
    images: [
      "/Images/ninja.jpg",
      "/Images/Ninja H2.png",
      "/Images/ZX 10R.png"
    ],
    dealer: "dealer",
    rating: 4.9,
    description: "Championship winning track superbike with unmatched aerodynamics and power.",
    specs: "Engine: 998cc, Power: 203 bhp, Mileage: 15 kmpl, Fuel Tank: 17L",
    stock: 3
  },
  {
    id: "b4",
    name: "Revolt RV400",
    price: 135000,
    category: "Electric",
    imageUrl: "/Images/RV400.jpg",
    images: [
      "/Images/RV400.jpg",
      "/Images/RV.jpg",
      "/Images/EE.jpg"
    ],
    dealer: "dealer",
    rating: 4.5,
    description: "India's first AI-enabled electric motorcycle with customizable engine sounds.",
    specs: "Range: 150 km, Top Speed: 85 km/h, Battery: 3.24 kWh, Charge Time: 4.5 hrs",
    stock: 12
  }
];

let cartItems = [];
let orders = [];
let otpStorage = {};

const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

const storeOTP = (email, otp) => {
  otpStorage[email.toLowerCase()] = { otp, expiresAt: Date.now() + 5 * 60 * 1000 };
};

const verifyOTP = (email, otp) => {
  const record = otpStorage[email.toLowerCase()];
  if (!record) return false;
  if (Date.now() > record.expiresAt) {
    delete otpStorage[email.toLowerCase()];
    return false;
  }
  return record.otp === otp;
};

// Router handles all paths cleanly whether called with /api prefix or without
const router = express.Router();

router.get("/ping", (req, res) => res.json({ message: "AutoVerse backend is alive" }));

// =========================================================
// AUTH ENDPOINTS
// =========================================================

router.post("/auth/register", (req, res) => {
  const { name, email, password, role = "USER" } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ message: "Please send name, email and password" });
  }

  const existing = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return res.status(400).json({ message: "Email already registered" });
  }

  const newUser = {
    id: uuidv4(),
    name,
    email,
    password,
    role: role.toUpperCase(),
    token: uuidv4(),
    phone: "",
    address: "",
  };

  users.push(newUser);
  return res.json({ message: "Registered", user: { id: newUser.id, name, email, role: newUser.role, token: newUser.token } });
});

router.post("/auth/login", (req, res) => {
  const { name, email, password } = req.body;
  const identifier = (email || name || "").trim().toLowerCase();

  if (!identifier || !password) {
    return res.status(400).json({ message: "Please send email and password" });
  }

  const user = users.find(
    (u) => (u.email.toLowerCase() === identifier || u.name.toLowerCase() === identifier) && u.password === password
  );

  if (!user) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  return res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    token: user.token,
    phone: user.phone || "",
    address: user.address || "",
  });
});

router.post("/auth/forgot-password", (req, res) => {
  const { email } = req.body;
  const normalizedEmail = (email || "").trim().toLowerCase();

  if (!normalizedEmail) {
    return res.status(400).json({ message: "Email is required" });
  }

  const user = users.find((u) => u.email.toLowerCase() === normalizedEmail);
  if (!user) {
    return res.status(404).json({ message: "No account found for this email" });
  }

  const otp = generateOTP();
  storeOTP(email, otp);
  console.log(`[OTP Demo] Email: ${email}, OTP: ${otp}`);

  return res.json({ message: "OTP sent to your email", success: true });
});

router.post("/auth/verify-otp", (req, res) => {
  const { email, otp } = req.body;
  const normalizedEmail = (email || "").trim().toLowerCase();

  if (!normalizedEmail || !otp) {
    return res.status(400).json({ message: "Email and OTP are required" });
  }

  if (verifyOTP(email, otp)) {
    return res.json({ message: "OTP verified successfully", valid: true });
  }

  return res.status(401).json({ message: "Invalid or expired OTP", valid: false });
});

router.post("/auth/reset-password", (req, res) => {
  const { email, otp, newPassword } = req.body;
  const normalizedEmail = (email || "").trim().toLowerCase();

  if (!normalizedEmail || !otp || !newPassword) {
    return res.status(400).json({ message: "Email, OTP, and new password are required" });
  }

  if (newPassword.length < 6) {
    return res.status(400).json({ message: "Password must be at least 6 characters" });
  }

  if (!verifyOTP(email, otp)) {
    return res.status(401).json({ message: "Invalid or expired OTP" });
  }

  const user = users.find((u) => u.email.toLowerCase() === normalizedEmail);
  if (!user) {
    return res.status(404).json({ message: "No account found for this email" });
  }

  user.password = newPassword;
  delete otpStorage[normalizedEmail];

  return res.json({ message: "Password reset successfully", success: true });
});

// =========================================================
// USERS & PROFILE ENDPOINTS
// =========================================================

router.get("/users/profile/:email", (req, res) => {
  const email = (req.params.email || "").toLowerCase();
  const user = users.find((u) => u.email.toLowerCase() === email);

  if (!user) {
    return res.status(404).json({ message: "User profile not found" });
  }

  return res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone || "",
    address: user.address || "",
    role: user.role,
  });
});

router.put("/users/profile", (req, res) => {
  const { email, name, phone, address } = req.body;
  const normalizedEmail = (email || "").toLowerCase();

  const user = users.find((u) => u.email.toLowerCase() === normalizedEmail);
  if (!user) {
    return res.status(404).json({ message: "User profile not found" });
  }

  if (name) user.name = name;
  if (phone) user.phone = phone;
  if (address) user.address = address;

  return res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    address: user.address,
    role: user.role,
    token: user.token,
  });
});

router.get("/admin/users", (req, res) => res.json(users));
router.get("/users", (req, res) => res.json(users));
router.get("/admin/dealers", (req, res) => res.json(users.filter(u => u.role === "DEALER")));

router.delete("/admin/users/:id", (req, res) => {
  const index = users.findIndex(u => u.id === req.params.id);
  if (index === -1) return res.status(404).json({ message: "User not found" });
  const removed = users.splice(index, 1);
  return res.json({ message: "User deleted", user: removed[0] });
});

router.delete("/users/:id", (req, res) => {
  const index = users.findIndex(u => u.id === req.params.id);
  if (index === -1) return res.status(404).json({ message: "User not found" });
  const removed = users.splice(index, 1);
  return res.json({ message: "User deleted", user: removed[0] });
});

// =========================================================
// BIKES ENDPOINTS
// =========================================================

router.get("/bikes", (req, res) => res.json(bikes));
router.get("/admin/bikes", (req, res) => res.json(bikes));

router.get("/bikes/category/:category", (req, res) => {
  const cat = req.params.category.toLowerCase();
  const result = bikes.filter((b) => (b.category || "").toLowerCase() === cat);
  return res.json(result);
});

router.get("/bikes/dealer/:name", (req, res) => {
  const dealer = req.params.name.toLowerCase();
  const result = bikes.filter((b) => (b.dealer || "").toLowerCase() === dealer);
  return res.json(result);
});

router.get("/bikes/:id", (req, res) => {
  const bike = bikes.find((b) => String(b.id) === String(req.params.id));
  if (!bike) return res.status(404).json({ message: "Bike not found" });
  return res.json(bike);
});

router.post("/bikes", (req, res) => {
  const { name, price, category, imageUrl, dealer, description, specs, stock } = req.body;
  if (!name || !price || !category) {
    return res.status(400).json({ message: "Please provide bike name, price, and category" });
  }

  const newBike = {
    id: uuidv4(),
    name,
    price: Number(price),
    category,
    imageUrl: imageUrl || "https://images.pexels.com/photos/6332594/pexels-photo-6332594.jpeg",
    dealer: dealer || "dealer",
    rating: 4.5,
    description: description || "Premium motorcycle from AutoVerse.",
    specs: specs || "Engine: Standard, Power: High",
    stock: Number(stock) || 5,
  };

  bikes.push(newBike);
  return res.status(201).json(newBike);
});

router.put("/bikes/:id", (req, res) => {
  const bike = bikes.find((b) => String(b.id) === String(req.params.id));
  if (!bike) return res.status(404).json({ message: "Bike not found" });

  Object.assign(bike, req.body);
  return res.json(bike);
});

router.put("/admin/bikes/:id", (req, res) => {
  const bike = bikes.find((b) => String(b.id) === String(req.params.id));
  if (!bike) return res.status(404).json({ message: "Bike not found" });

  Object.assign(bike, req.body);
  return res.json(bike);
});

router.delete("/bikes/:id", (req, res) => {
  const index = bikes.findIndex((b) => String(b.id) === String(req.params.id));
  if (index === -1) return res.status(404).json({ message: "Bike not found" });

  const deleted = bikes.splice(index, 1);
  return res.json({ message: "Bike removed", bike: deleted[0] });
});

router.delete("/admin/bikes/:id", (req, res) => {
  const index = bikes.findIndex((b) => String(b.id) === String(req.params.id));
  if (index === -1) return res.status(404).json({ message: "Bike not found" });

  const deleted = bikes.splice(index, 1);
  return res.json({ message: "Bike removed", bike: deleted[0] });
});

// =========================================================
// AI RECOMMENDATIONS ENDPOINT
// =========================================================

router.post("/recommendations", (req, res) => {
  const { maxBudget, category, fuelType } = req.body;
  const budget = Number(maxBudget) || 2000000;

  let matches = bikes.filter((b) => Number(b.price) <= budget);

  if (category && category !== "All") {
    matches = matches.filter((b) => (b.category || "").toLowerCase() === category.toLowerCase());
  }

  if (fuelType === "Electric") {
    matches = matches.filter((b) => (b.category || "").toLowerCase() === "electric");
  } else if (fuelType === "Petrol") {
    matches = matches.filter((b) => (b.category || "").toLowerCase() !== "electric");
  }

  if (matches.length === 0) {
    matches = bikes.slice(0, 3);
  }

  const results = matches.map((bike) => {
    let score = 82;
    if (bike.price <= budget * 0.9) score += 10;
    if (bike.rating >= 4.7) score += 5;
    return {
      ...bike,
      matchScore: Math.min(score, 99),
      matchReason: `${bike.category} • Top Rated Performance (${bike.rating}★)`
    };
  }).sort((a, b) => b.matchScore - a.matchScore);

  return res.json(results.slice(0, 3));
});

// =========================================================
// DEALER ANALYTICS ENDPOINT
// =========================================================

router.get("/dealer/analytics/:dealerName", (req, res) => {
  const dealer = (req.params.dealerName || "").toLowerCase();
  const dealerBikes = bikes.filter((b) => (b.dealer || "").toLowerCase() === dealer || dealer === "dealer");

  const totalListings = dealerBikes.length;
  const inStockCount = dealerBikes.filter((b) => (Number(b.stock) || 0) > 0).length;
  const outOfStockCount = totalListings - inStockCount;

  const categoryCounts = {};
  dealerBikes.forEach((b) => {
    const cat = b.category || "Other";
    categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
  });

  const totalRevenue = orders
    .filter((o) => !o.archived)
    .reduce((sum, o) => sum + (Number(o.totalAmount || o.amount) || 0), 0);

  return res.json({
    totalListings,
    inStockCount,
    outOfStockCount,
    totalOrders: orders.filter((o) => !o.archived).length,
    totalRevenue,
    categoryCounts,
  });
});

// =========================================================
// CART ENDPOINTS
// =========================================================

const buildCartResponseItem = (item) => {
  const bike = bikes.find((b) => String(b.id) === String(item.bikeId));
  const price = bike ? bike.price : item.price || 0;
  const quantity = Number(item.quantity) || 1;
  const bikeName = bike ? bike.name : item.bikeName || "Bike";
  const imageUrl = bike ? bike.imageUrl : item.imageUrl || "";

  return {
    cartId: item.cartId,
    id: item.cartId,
    userId: item.userId,
    bikeId: item.bikeId,
    bikeName,
    name: bikeName,
    price,
    subtotal: price * quantity,
    quantity,
    imageUrl,
    category: bike ? bike.category : "",
    dealer: bike ? bike.dealer : "",
    bike: bike || null,
  };
};

router.get("/cart/count/:userId", (req, res) => {
  const userId = String(req.params.userId);
  const userItems = cartItems.filter((c) => String(c.userId) === userId);
  const count = userItems.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
  return res.json({ count });
});

router.get("/cart/:userId", (req, res) => {
  const userId = String(req.params.userId);
  const userItems = cartItems.filter((c) => String(c.userId) === userId);
  const responseItems = userItems.map(buildCartResponseItem);
  return res.json(responseItems);
});

router.post("/cart", (req, res) => {
  const { userId, bikeId, quantity = 1 } = req.body;

  if (!userId || !bikeId) {
    return res.status(400).json({ message: "userId and bikeId are required" });
  }

  const strUserId = String(userId);
  const strBikeId = String(bikeId);
  const numQty = Number(quantity) || 1;

  let existing = cartItems.find((c) => String(c.userId) === strUserId && String(c.bikeId) === strBikeId);

  if (existing) {
    existing.quantity += numQty;
  } else {
    existing = {
      cartId: `cart-${uuidv4()}`,
      userId: strUserId,
      bikeId: strBikeId,
      quantity: numQty,
      createdAt: new Date().toISOString(),
    };
    cartItems.push(existing);
  }

  return res.status(201).json(buildCartResponseItem(existing));
});

router.put("/cart/:cartId", (req, res) => {
  const { cartId } = req.params;
  const quantity = Number(req.query.quantity ?? req.body.quantity);

  const index = cartItems.findIndex((c) => c.cartId === cartId);
  if (index === -1) {
    return res.status(404).json({ message: "Cart item not found" });
  }

  if (Number.isFinite(quantity) && quantity <= 0) {
    cartItems.splice(index, 1);
    return res.json({ message: "Item removed from cart" });
  }

  if (Number.isFinite(quantity)) {
    cartItems[index].quantity = quantity;
  }

  return res.json(buildCartResponseItem(cartItems[index]));
});

router.delete("/cart/clear/:userId", (req, res) => {
  const userId = String(req.params.userId);
  cartItems = cartItems.filter((c) => String(c.userId) !== userId);
  return res.json({ message: "Cart cleared" });
});

router.delete("/cart/user/:userId", (req, res) => {
  const userId = String(req.params.userId);
  cartItems = cartItems.filter((c) => String(c.userId) !== userId);
  return res.json({ message: "Cart cleared" });
});

router.delete("/cart/:cartId", (req, res) => {
  const { cartId } = req.params;
  const index = cartItems.findIndex((c) => c.cartId === cartId);
  if (index === -1) {
    return res.status(404).json({ message: "Cart item not found" });
  }

  const removed = cartItems.splice(index, 1);
  return res.json({ message: "Item removed from cart", item: removed[0] });
});

// =========================================================
// PAYMENT & CASHFREE ENDPOINTS
// =========================================================

router.post("/payment/create-order", (req, res) => {
  const { amount, bikeId, userId, userEmail, address, quantity } = req.body;

  const parsedAmount = Number(amount);
  const finalBikeId = bikeId || "demo-bike";
  const finalUserId = userId || userEmail || "guest-user";
  const orderId = `order-${uuidv4()}`;
  const paymentSessionId = `session-${uuidv4()}`;

  const newOrder = {
    orderId,
    status: "CREATED",
    amount: parsedAmount || 150000,
    bikeId: finalBikeId,
    userId: finalUserId,
    userEmail: userEmail || "",
    address: address || "",
    quantity: Number(quantity) || 1,
    payment_session_id: paymentSessionId,
    paymentSessionId,
    createdAt: new Date().toISOString(),
    archived: false,
  };

  orders.push(newOrder);
  return res.json(newOrder);
});

router.get("/payment/verify/:orderId", (req, res) => {
  const { orderId } = req.params;
  const order = orders.find((o) => o.orderId === orderId);

  if (order) {
    order.status = "SUCCESS";
    order.paymentStatus = "PAID";
  }

  return res.json({
    status: "SUCCESS",
    orderId: orderId || req.query.order_id,
    message: "Payment verified successfully",
  });
});

router.get("/payment/verify", (req, res) => {
  const orderId = req.query.order_id || req.query.orderId;
  const order = orders.find((o) => o.orderId === orderId);

  if (order) {
    order.status = "SUCCESS";
    order.paymentStatus = "PAID";
  }

  return res.json({
    status: "SUCCESS",
    orderId: orderId || "order-demo",
    message: "Payment verified successfully",
  });
});

// =========================================================
// ORDERS ENDPOINTS
// =========================================================

router.post("/orders/create-after-payment", (req, res) => {
  const { orderId, email, bikeId, address, quantity } = req.body;
  const targetEmail = (email || "").toLowerCase();

  const bikeObj = bikes.find((b) => String(b.id) === String(bikeId)) || {
    id: bikeId || "b1",
    name: "Royal Enfield Classic 350",
    price: 150000,
    imageUrl: "https://images.pexels.com/photos/6332594/pexels-photo-6332594.jpeg",
    category: "Cruiser",
  };

  const finalOrderId = orderId || `order-${uuidv4()}`;
  const userObj = users.find((u) => u.email.toLowerCase() === targetEmail);

  let existing = orders.find((o) => o.orderId === finalOrderId);

  if (existing) {
    existing.email = targetEmail;
    existing.userEmail = targetEmail;
    existing.bikeId = bikeId;
    existing.bike = bikeObj;
    existing.address = address || existing.address;
    existing.quantity = Number(quantity) || existing.quantity || 1;
    existing.totalAmount = bikeObj.price * existing.quantity;
    existing.amount = existing.totalAmount;
    existing.status = "CONFIRMED";
    existing.paymentStatus = "PAID";
  } else {
    existing = {
      orderId: finalOrderId,
      email: targetEmail,
      userEmail: targetEmail,
      userId: userObj?.id || targetEmail,
      bikeId,
      bike: bikeObj,
      quantity: Number(quantity) || 1,
      address: address || "",
      totalAmount: bikeObj.price * (Number(quantity) || 1),
      amount: bikeObj.price * (Number(quantity) || 1),
      status: "CONFIRMED",
      paymentStatus: "PAID",
      createdAt: new Date().toISOString(),
      archived: false,
    };
    orders.push(existing);
  }

  // Clear user's cart
  if (userObj?.id) {
    cartItems = cartItems.filter((c) => String(c.userId) !== String(userObj.id) && String(c.userId) !== targetEmail);
  } else {
    cartItems = cartItems.filter((c) => String(c.userId) !== targetEmail);
  }

  return res.json(existing);
});

router.post("/orders", (req, res) => {
  return router.handle({ ...req, url: "/orders/create-after-payment" }, res);
});

router.get("/orders/user", (req, res) => {
  const email = (req.query.email || "").toLowerCase();
  const userOrders = orders.filter(
    (o) => !o.archived && ((o.email || "").toLowerCase() === email || (o.userEmail || "").toLowerCase() === email)
  );
  return res.json(userOrders);
});

router.get("/orders/:orderId", (req, res) => {
  const { orderId } = req.params;
  const order = orders.find((o) => o.orderId === orderId);

  if (order) {
    return res.json(order);
  }

  // Fallback order info so UI can present completed status
  return res.json({
    orderId,
    status: "CONFIRMED",
    paymentStatus: "PAID",
    createdAt: new Date().toISOString(),
    bike: bikes[0],
    quantity: 1,
    totalAmount: bikes[0].price,
  });
});

router.get("/orders", (req, res) => {
  return res.json(orders.filter((o) => !o.archived));
});

router.put("/orders/:orderId/cancel", (req, res) => {
  const { orderId } = req.params;
  const { reason } = req.body;

  const order = orders.find((o) => o.orderId === orderId);
  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }

  order.status = "CANCELLED";
  order.cancellationReason = reason || "Cancelled by user";
  return res.json(order);
});

router.put("/orders/:orderId/archive", (req, res) => {
  const { orderId } = req.params;
  const order = orders.find((o) => o.orderId === orderId);

  if (order) {
    order.archived = true;
  }

  return res.json({ message: "Order archived successfully" });
});

router.put("/orders/:orderId", (req, res) => {
  const { orderId } = req.params;
  const order = orders.find((o) => o.orderId === orderId);

  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }

  Object.assign(order, req.body);
  return res.json(order);
});

// Mount router on both /api and / so all endpoints work with or without /api prefix
app.use("/api", router);
app.use("/", router);

const PORT = process.env.PORT || 8081;
app.listen(PORT, () => console.log(`AutoVerse backend running on http://localhost:${PORT}`));
