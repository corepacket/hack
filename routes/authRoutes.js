import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

/* STUDENT REGISTER */
router.post("/register", async (req, res) => {
  const { name, email, password, department } = req.body;

  try {
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: "User exists" });

    const hashed = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashed,
      role: "student",
      department
    });

    res.status(201).json({ message: "Student registered" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* LOGIN (ALL ROLES) */
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ message: "Invalid credentials" });

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      token,
      role: user.role,
      name: user.name
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ADMIN CREATES CLEANER / ADMIN */
router.post("/admin/create-user", protect, adminOnly, async (req, res) => {
  const { name, email, password, role, zone } = req.body;

  if (!["cleaner", "admin"].includes(role)) {
    return res.status(400).json({ message: "Invalid role" });
  }

  try {
    const hashed = await bcrypt.hash(password, 10);

    await User.create({
      name,
      email,
      password: hashed,
      role,
      zone
    });

    res.json({ message: `${role} created` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
