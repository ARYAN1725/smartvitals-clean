require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
// require("dotenv").config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// ---------------------
// MongoDB Connection
// ---------------------

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log("MongoDB Error:", err));

// ---------------------
// Schema
// ---------------------

const watchDataSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
  },
  steps: {
    type: Number,
    default: 0,
  },
  heartRate: {
    type: Number,
  },
  spo2: {
    type: Number,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

const WatchData = mongoose.model("WatchData", watchDataSchema);

// ---------------------
// Routes
// ---------------------

// Health check
app.get("/", (req, res) => {
  res.send("Smartwatch Backend Running");
});

// Save watch data
app.post("/watchdata", async (req, res) => {
  try {
    const { userId, steps, heartRate, spo2 } = req.body;

    const data = new WatchData({
      userId,
      steps,
      heartRate,
      spo2,
    });

    const saved = await data.save();

    res.status(201).json({
      message: "Data stored successfully",
      data: saved,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Failed to store data",
    });
  }
});

// Get latest reading
app.get("/watchdata/latest/:userId", async (req, res) => {
  try {
    const latest = await WatchData.findOne({
      userId: req.params.userId,
    }).sort({ timestamp: -1 });

    res.json(latest);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch latest data" });
  }
});

// Get history (for graphs)
app.get("/watchdata/history/:userId", async (req, res) => {
  try {
    const history = await WatchData.find({
      userId: req.params.userId,
    })
      .sort({ timestamp: -1 })
      .limit(100);

    res.json(history);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch history" });
  }
});

// ---------------------
// Start Server
// ---------------------

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});