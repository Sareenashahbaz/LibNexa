const express = require("express");
const router = express.Router();
const verifyToken = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');

const recommendationController = require("../controllers/recommendationController");

router.get(
    "/most-borrowed",
    verifyToken,
    authorizeRoles("Admin", "Librarian"),
    recommendationController.getMostBorrowedBooks
);

router.get(
    "/popular",
    verifyToken,
    authorizeRoles("Admin", "Librarian"),
    recommendationController.getPopularBooks
);

router.get(
    "/member/:memberId",
    verifyToken,
    authorizeRoles("Admin", "Librarian"),
    recommendationController.getRecommendationsForMember
);

module.exports = router;