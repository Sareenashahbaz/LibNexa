const express = require("express");

const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const {
    getDashboardStats
} = require("../controllers/librarianDashboardController");


router.get(
    "/stats",
    verifyToken,
    authorizeRoles("Librarian"),
    getDashboardStats
);


module.exports = router;