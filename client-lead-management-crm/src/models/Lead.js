const mongoose = require("mongoose");

const noteSchema = new mongoose.Schema({
  text: { type: String, required: true, trim: true, maxlength: 1000 },
  createdAt: { type: Date, default: Date.now }
});

const leadSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 150 },
  phone: { type: String, trim: true, maxlength: 30, default: "" },
  company: { type: String, trim: true, maxlength: 120, default: "" },
  source: { type: String, trim: true, maxlength: 80, default: "Website" },
  message: { type: String, trim: true, maxlength: 2000, default: "" },
  status: { type: String, enum: ["New", "Contacted", "Converted"], default: "New" },
  followUpDate: { type: Date, default: null },
  notes: [noteSchema]
}, { timestamps: true });

module.exports = mongoose.model("Lead", leadSchema);