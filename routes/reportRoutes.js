import express from "express";
import Report from "../models/Report.js";
import { protect } from "../middleware/authMiddleware.js";
import upload from "../middleware/upload.js";

const router = express.Router();

import axios from "axios";
import fs from "fs";
import FormData from "form-data";



/**
 * CREATE REPORT (Student)
 * Upload top + side images
 */
router.post(
  "/",
  protect,
  upload.fields([
    { name: "topView", maxCount: 1 },
    { name: "sideView", maxCount: 1 }
  ]),
  async (req, res) => {
    try {
      const { binId, department, lat, lng } = req.body;

      const formData = new FormData();
      formData.append(
        "topView",
        fs.createReadStream(`uploads/${req.files.topView[0].filename}`)
      );
      formData.append(
        "sideView",
        fs.createReadStream(`uploads/${req.files.sideView[0].filename}`)
      );

      const aiResponse=await axios.post(
        "http://localhost:8000/analyze",
        {
          headers: formData.getHeaders(),
        }
      );

       const { fill_percentage, confidence } = aiResponse.data;




      const report = await Report.create({
        binId,
        department,
        location: {
          lat,
          lng
        },
        images: {
          topView: req.files.topView[0].filename,
          sideView: req.files.sideView[0].filename
        },

        // TEMP AI PLACEHOLDER (Stage 2 will replace this)
        ai_output: {
          fill_percentage: Math.floor(Math.random() * 100),
          confidence: Math.random().toFixed(2)
        }
      });

      res.status(201).json({
        message: "Report submitted",
        report
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

/**
 * GET REPORTS (Admin / Analytics)
 */
router.get("/", protect, async (req, res) => {
  const reports = await Report.find().sort({ createdAt: -1 });
  res.json(reports);
});

export default router;
