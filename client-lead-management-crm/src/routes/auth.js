const router = require("express").Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Admin = require("../models/Admin");
const { protect } = require("../middleware/auth");

router.post("/login", async (req, res, next) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    const admin = await Admin.findOne({ email });
    if (!admin || !(await bcrypt.compare(password, admin.password))) {
      return res.status(401).json({ message: "Invalid email or password." });
    }
    const token = jwt.sign({ id: admin._id, email: admin.email }, process.env.JWT_SECRET, { expiresIn: "8h" });
    res.cookie("crm_token", token, {
      httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production",
      maxAge: 8 * 60 * 60 * 1000
    });
    res.json({ message: "Login successful", admin: { name: admin.name, email: admin.email } });
  } catch (err) { next(err); }
});

router.get("/me", protect, async (req, res, next) => {
  try {
    const admin = await Admin.findById(req.admin.id).select("name email");
    if (!admin) return res.status(401).json({ message: "Admin account not found." });
    res.json({ admin });
  } catch (err) { next(err); }
});

router.post("/logout", (req, res) => {
  res.clearCookie("crm_token", { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" });
  res.json({ message: "Logged out." });
});
module.exports = router;