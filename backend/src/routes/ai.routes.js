const express = require("express");
const router = express.Router();
const {
  getResponse,
  getHistory,
  deleteHistory,
} = require("../controllers/ai.controller");

router.post("/get-response", getResponse);
router.get("/history", getHistory);
router.delete("/history/:id", deleteHistory);

module.exports = router;