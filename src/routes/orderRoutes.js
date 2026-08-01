const express = require("express");
const router = express.Router();

const {
  createOrder,
  getOrders,
  upload,
} = require("../controllers/orderController");

const { userAuth } = require("../middleware/authMiddleware");

router.get("/", userAuth, getOrders);

// upload.single("payment_proof") → nama field multipart dari Flutter
router.post("/", userAuth, upload.single("payment_proof"), createOrder);

module.exports = router;