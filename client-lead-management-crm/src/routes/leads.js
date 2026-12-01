const router = require("express").Router();
const Lead = require("../models/Lead");
const { protect } = require("../middleware/auth");

const validStatuses = ["New", "Contacted", "Converted"];
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Public website contact form: creates a new lead.
router.post("/public", async (req, res, next) => {
  try {
    const { name, email, phone = "", company = "", message = "" } = req.body;
    if (!name || !email || !emailPattern.test(email)) {
      return res.status(400).json({ message: "Please provide a name and valid email address." });
    }
    const lead = await Lead.create({ name, email, phone, company, message, source: "Website contact form" });
    res.status(201).json({ message: "Thank you! Your enquiry has been submitted.", id: lead._id });
  } catch (err) { next(err); }
});

// All routes below require an authenticated admin.
router.use(protect);

router.get("/", async (req, res, next) => {
  try {
    const { search = "", status = "" } = req.query;
    const filter = {};
    if (status && validStatuses.includes(status)) filter.status = status;
    if (search) {
      const safe = String(search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [{ name: new RegExp(safe, "i") }, { email: new RegExp(safe, "i") }, { company: new RegExp(safe, "i") }];
    }
    const leads = await Lead.find(filter).sort({ createdAt: -1 });
    res.json({ leads });
  } catch (err) { next(err); }
});

router.get("/stats", async (req, res, next) => {
  try {
    const [total, fresh, contacted, converted] = await Promise.all([
      Lead.countDocuments(), Lead.countDocuments({ status: "New" }),
      Lead.countDocuments({ status: "Contacted" }), Lead.countDocuments({ status: "Converted" })
    ]);
    res.json({ total, new: fresh, contacted, converted });
  } catch (err) { next(err); }
});

router.post("/", async (req, res, next) => {
  try {
    const { name, email, phone = "", company = "", source = "Manual", message = "" } = req.body;
    if (!name || !email || !emailPattern.test(email)) return res.status(400).json({ message: "Name and a valid email are required." });
    const lead = await Lead.create({ name, email, phone, company, source, message });
    res.status(201).json({ lead });
  } catch (err) { next(err); }
});

router.patch("/:id", async (req, res, next) => {
  try {
    const allowed = ["name", "email", "phone", "company", "source", "message", "status", "followUpDate"];
    const update = {};
    for (const key of allowed) if (req.body[key] !== undefined) update[key] = req.body[key];
    if (update.status && !validStatuses.includes(update.status)) return res.status(400).json({ message: "Invalid lead status." });
    if (update.email && !emailPattern.test(update.email)) return res.status(400).json({ message: "Invalid email address." });
    const lead = await Lead.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
    if (!lead) return res.status(404).json({ message: "Lead not found." });
    res.json({ lead });
  } catch (err) { next(err); }
});

router.post("/:id/notes", async (req, res, next) => {
  try {
    const text = String(req.body.text || "").trim();
    if (!text) return res.status(400).json({ message: "Note cannot be empty." });
    const lead = await Lead.findById(req.params.id);
    if (!lead) return res.status(404).json({ message: "Lead not found." });
    lead.notes.push({ text });
    await lead.save();
    res.status(201).json({ lead });
  } catch (err) { next(err); }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const lead = await Lead.findByIdAndDelete(req.params.id);
    if (!lead) return res.status(404).json({ message: "Lead not found." });
    res.json({ message: "Lead deleted." });
  } catch (err) { next(err); }
});

module.exports = router;