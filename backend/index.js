import express from "express";
import cors from "cors";
import { v4 as uuidv4 } from "uuid";

const app = express();
app.use(cors());
app.use(express.json());

let users = [
  { id: "1", name: "admin", email: "admin@autoverse.com", password: "admin123", role: "ADMIN", token: "admin-token" },
  { id: "2", name: "dealer", email: "dealer@autoverse.com", password: "dealer123", role: "DEALER", token: "dealer-token" },
  { id: "3", name: "user", email: "user@autoverse.com", password: "user123", role: "USER", token: "user-token" },
];

let bikes = [
  { id: "b1", name: "Royal Enfield Classic 350", price: 150000, category: "Cruiser", imageUrl: "https://images.pexels.com/photos/6332594/pexels-photo-6332594.jpeg", dealer: "dealer", rating: 4.7 },
  { id: "b2", name: "Yamaha R15", price: 190000, category: "Sport", imageUrl: "https://images.pexels.com/photos/1069553/pexels-photo-1069553.jpeg", dealer: "dealer", rating: 4.6 },
];

app.get("/api/ping", (req, res) => res.json({ message: "AutoVerse backend is alive" }));

app.post("/api/auth/register", (req, res) => {
  const { name, email, password, role = "USER" } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ message: "Please send name, email and password" });
  }

  const existing = users.find((u) => u.email === email);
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
  };

  users.push(newUser);
  return res.json({ message: "Registered", user: { name, email, role: newUser.role } });
});

app.post("/api/auth/login", (req, res) => {
  const { name, password } = req.body;
  if (!name || !password) {
    return res.status(400).json({ message: "Please send name and password" });
  }

  const user = users.find((u) => u.name === name && u.password === password);

  if (!user) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  return res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    token: user.token,
  });
});

app.get("/api/bikes/dealer/:name", (req, res) => {
  const dealer = req.params.name;
  const result = bikes.filter((bike) => bike.dealer.toLowerCase() === dealer.toLowerCase());

  return res.json(result);
});

app.post("/api/bikes", (req, res) => {
  const { name, price, category, imageUrl, dealer } = req.body;
  if (!name || !price || !category || !dealer) {
    return res.status(400).json({ message: "Please provide bike name, price, category, dealer" });
  }

  const newBike = {
    id: uuidv4(),
    name,
    price,
    category,
    imageUrl: imageUrl || "https://via.placeholder.com/380x260?text=Bike",
    dealer,
    rating: 4.5,
  };

  bikes.push(newBike);
  return res.status(201).json(newBike);
});

app.delete("/api/bikes/:id", (req, res) => {
  const { id } = req.params;
  const index = bikes.findIndex((bike) => bike.id === id);

  if (index === -1) {
    return res.status(404).json({ message: "Bike not found" });
  }

  const deleted = bikes.splice(index, 1);
  return res.json({ message: "Bike removed", bike: deleted[0] });
});

app.post("/api/payment/create-order", (req, res) => {
  const { amount, bikeId, userId } = req.body;
  if (!amount || !bikeId || !userId) {
    return res.status(400).json({ message: "Missing required payment fields" });
  }

  const order = {
    orderId: `order-${uuidv4()}`,
    status: "created",
    amount,
    bikeId,
    userId,
    createdAt: new Date().toISOString(),
  };

  return res.json(order);
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`AutoVerse backend running on http://localhost:${PORT}`));
