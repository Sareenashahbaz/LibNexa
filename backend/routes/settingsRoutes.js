const express = require("express");
const router = express.Router();

const settingsController = require("../controllers/settingsController");

const verifyToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

// ======================================================
// GLOBAL LIBRARY SETTINGS
// ======================================================

// GET global settings
// Admin + Librarian can VIEW
router.get(
    "/",
    verifyToken,
    authorizeRoles("Admin", "Librarian"),
    settingsController.getSettings
);

// UPDATE global settings
// ADMIN ONLY
router.put(
    "/",
    verifyToken,
    authorizeRoles("Admin"),
    settingsController.updateSettings
);

// ======================================================
// PERSONAL NOTIFICATION PREFERENCES
// ======================================================

// GET current user's notification preferences
// Admin + Librarian
router.get(
    "/preferences",
    verifyToken,
    authorizeRoles("Admin", "Librarian"),
    settingsController.getNotificationPreferences
);

// UPDATE current user's notification preferences
// Admin + Librarian
router.put(
    "/preferences",
    verifyToken,
    authorizeRoles("Admin", "Librarian"),
    settingsController.updateNotificationPreferences
);

module.exports = router;