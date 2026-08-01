const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");

const {
    dashboard,
    updateStatus,
} = require("../controllers/adminController");

router.get(
    "/",
    authMiddleware,
    dashboard
);

router.post(
    "/status/:id",
    authMiddleware,
    updateStatus
);

module.exports = router;