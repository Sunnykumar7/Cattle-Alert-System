require("dotenv").config();

const fs = require("fs");
const path = require("path");
const { randomUUID } = require("crypto");

const { initializeApp, applicationDefault, cert } = require("firebase-admin/app");
const { getMessaging } = require("firebase-admin/messaging");

const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
const localServiceAccountPath = path.join(__dirname, "firebase-service-account.json");
const firebaseCredential = serviceAccountJson
  ? cert(JSON.parse(serviceAccountJson))
  : process.env.GOOGLE_APPLICATION_CREDENTIALS
    ? applicationDefault()
    : fs.existsSync(localServiceAccountPath)
      ? cert(require(localServiceAccountPath))
      : applicationDefault();

initializeApp({
  credential: firebaseCredential
});

const express = require("express");
const mongoose = require("mongoose");
const multer = require("multer");
const cors = require("cors");

const { analyzeImage } = require("./aiService");

const app = express();
const uploadDir = path.resolve(process.env.UPLOAD_DIR || path.join(__dirname, "uploads"));
const port = Number(process.env.PORT || 5000);

if (!process.env.MONGO_URI) {
  throw new Error("MONGO_URI must be set before starting the server.");
}

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535.");
}

fs.mkdirSync(uploadDir, { recursive: true });

app.use(cors());

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(uploadDir));

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname);
    cb(null, `${randomUUID()}${extension}`);
  }
});

const upload = multer({ storage });

const CattleSchema = new mongoose.Schema({
  image: String,
  latitude: Number,
  longitude: Number
});

const Cattle = mongoose.model("Cattle", CattleSchema);

app.get("/", (req, res) => {
  res.send("Backend Working");
});

app.get("/reports", async (req, res) => {
  try {
    const reports = await Cattle.find().sort({ _id: -1 });
    res.json(reports);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching reports"
    });
  }
});

app.post("/report-cattle", upload.single("image"), async (req, res) => {
  try {
    const latitude = req.body?.latitude || 0;
    const longitude = req.body?.longitude || 0;

    const newData = new Cattle({
      image: req.file ? `/uploads/${encodeURIComponent(req.file.filename)}` : "No Image",
      latitude,
      longitude
    });

    await newData.save();
    await analyzeImage(latitude, longitude);

    const message = {
      notification: {
        title: "New Cattle Alert",
        body: "A new cattle has been reported near your area."
      },
      topic: "cattle_alerts"
    };

    try {
      await getMessaging().send(message);
      console.log("Notification sent successfully");
    } catch (error) {
      console.error("Notification error:", error);
    }

    res.status(200).json({
      success: true,
      message: "Saved Successfully"
    });
  } catch (error) {
    console.error("Failed to save cattle report:", error);
    res.status(500).json({
      success: false,
      message: "Error occurred"
    });
  }
});

async function startServer() {
  await mongoose.connect(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: 10000,
    socketTimeoutMS: 45000
  });
  console.log("MongoDB connected");

  app.listen(port, "0.0.0.0", () => {
    console.log(`Server running on port ${port}`);
  });
}

startServer().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});