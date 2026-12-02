const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();
const cors = require("cors");
const aiRoutes = require("./src/routes/ai.routes");

const app = express();
const PORT = process.env.PORT || 3002;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ status: "AI Code Corrector MERN API is running" });
});

app.use("/ai", aiRoutes);

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ Connected to MongoDB");
    app.listen(PORT, () => {
      console.log(`🚀 Server started on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err.message);
  });