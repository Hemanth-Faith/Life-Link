import express from "express";
import Donor from "../models/Donor.js";

const router = express.Router();

// GET /api/donors - list + optional filters: bloodGroup, city, pincode, available
router.get("/", async (req, res) => {
  try {
    const { bloodGroup, city, pincode, available, q } = req.query;
    const filter = {};
    if (bloodGroup) filter.bloodGroup = bloodGroup;
    if (city) filter.city = city;
    if (pincode) filter.pincode = pincode;
    if (available !== undefined) filter.available = available === "true";
    if (q) filter.$or = [
      { name: new RegExp(q, "i") },
      { phone: new RegExp(q, "i") },
      { city: new RegExp(q, "i") }
    ];
    const docs = await Donor.find(filter).sort({ createdAt: -1 }).limit(200);
    res.json(docs);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// GET /api/donors/:id
router.get("/:id", async (req, res) => {
  try {
    const d = await Donor.findById(req.params.id);
    if (!d) return res.status(404).json({ error: "Not found" });
    res.json(d);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// POST /api/donors - create
router.post("/", async (req, res) => {
  try {
    const body = req.body;
    const d = new Donor(body);
    await d.save();
    res.status(201).json(d);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: "Bad request", details: err.message });
  }
});

// PUT /api/donors/:id - update
router.put("/:id", async (req, res) => {
  try {
    const updated = await Donor.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!updated) return res.status(404).json({ error: "Not found" });
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: "Bad request", details: err.message });
  }
});

// DELETE /api/donors/:id
router.delete("/:id", async (req, res) => {
  try {
    const del = await Donor.findByIdAndDelete(req.params.id);
    if (!del) return res.status(404).json({ error: "Not found" });
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
