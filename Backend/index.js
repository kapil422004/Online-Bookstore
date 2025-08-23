import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import bookRoute from "./routes/book.routes.js";
import userRoute from "./routes/user.routes.js";
import cartRoutes from "./routes/cart.routes.js";
import orderRoutes from "./routes/order.routes.js"
import cookieParser from "cookie-parser";
import connectDB from "./config/db.config.js";

dotenv.config();
const app = express();

// Middleware
app.use(express.json());

app.use(cors(
  {
    origin: process.env.CLIENT_URI,
    credentials: true
  }
));

app.use(cookieParser());

const PORT = process.env.PORT || 3000;

// MongoDB connection
connectDB();

// Routes
app.use("/api/books", bookRoute);
app.use("/api/user", userRoute);
app.use("/api/carts", cartRoutes);
app.use("/api/orders", orderRoutes)

app.get("/", (req, res) => {
  res.json({ message: 'Server is running' })
})

app.listen(PORT, () => {
  console.log(`Server is listening on port ${PORT}`);
});
