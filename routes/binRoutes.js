import express from "express";
import Bin from "../models/Bin.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

/* ADMIN: ADD BIN */
router.post("/", protect, adminOnly, async (req, res) => {
  const { binId, department, lat, lng, capacity } = req.body;

  try {
    const bin = await Bin.create({
      binId,
      department,
      lat,
      lng,
      capacity
    });

    res.status(201).json(bin);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* STUDENT / ADMIN: GET BINS BY DEPARTMENT */
router.get("/", protect, async (req, res) => {
  const { department } = req.query;

  try {
    const filter = department ? { department } : {};
    const bins = await Bin.find(filter);
    res.json(bins);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
