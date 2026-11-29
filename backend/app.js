import express, { json } from "express";
import cors from "cors";
import connectToDb from "./src/connectToDb.js";
import productRoute from "./src/routes/productRoute.js";
import userRoute from "./src/routes/userRoute.js";
import reviewRoute from "./src/routes/reviewRoute.js";
import orderRoute from "./src/routes/orderRoute.js";

const app = express();

// Enable CORS and JSON parsing
app.use(cors());
app.use(json());

// On Vercel, requests arrive as /api/<route>. Strip the prefix so the
// same routes work both locally (/product) and in production (/api/product).
app.use((req, res, next) => {
  if (req.url === "/api" || req.url.startsWith("/api/") || req.url.startsWith("/api?")) {
    req.url = req.url.slice(4) || "/";
  }
  next();
});

// Ensure a (cached) DB connection before handling any request
app.use(async (req, res, next) => {
  try {
    await connectToDb();
    next();
  } catch (error) {
    const reason = !process.env.MONGO_URI
      ? "MONGO_URI environment variable is not set on the server"
      : error.message;
    res.status(500).json({ success: false, message: `Database connection failed: ${reason}` });
  }
});

// Routes
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to ScentSampleNepal API - Nepal's Premier Luxury Perfume Decant Store",
    endpoints: {
      products: "/product",
      users: "/user",
      reviews: "/review",
      orders: "/order",
    },
    categories: ["Middle Eastern", "Designer", "Niche"],
    status: "online",
  });
});

app.use("/product", productRoute);
app.use("/user", userRoute);
app.use("/review", reviewRoute);
app.use("/order", orderRoute);

export default app;
