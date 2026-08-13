const express = require("express");
const router = express.Router();
const verifyToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const {
    getDashboardStats, getPopularBooks,getBorrowTrends,   getCategoryDistribution
} = require("../controllers/analyticsController");

router.get(
    "/stats",
    verifyToken,
    authorizeRoles("Admin"),
    getDashboardStats
);

router.get(
    "/popular-books",
    verifyToken,
    authorizeRoles("Admin"),
    getPopularBooks
);

router.get(
    "/borrow-trends",
    verifyToken,
    authorizeRoles("Admin"),
    getBorrowTrends
);

router.get(
    "/category-distribution",
    verifyToken,
    authorizeRoles("Admin"),
    getCategoryDistribution
);
module.exports = router;