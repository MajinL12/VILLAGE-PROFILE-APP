const express = require("express");
const router = express.Router();
const { verifyToken } = require("../middleware/authMiddleware");
const { getDashboardData } = require("../controllers/adminController");

// Rute ini sekarang aman, wajib bawa token kalau mau diakses frontend
router.get("/dashboard-data", verifyToken, getDashboardData);

module.exports = router;