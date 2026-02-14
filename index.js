import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import binRoutes from "./routes/binRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";




dotenv.config();
connectDB();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/bins", binRoutes);

app.use("/uploads",express.static("uploads"));

app.use("/api/reports", reportRoutes);

app.get("/", (req, res) => {
  res.send("Smart Waste Backend Running");
});

app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});
