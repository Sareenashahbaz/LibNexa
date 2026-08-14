const express = require('express');
const router = express.Router();
const settingsController = require('../controllers/settingsController');
const verifyToken = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');

// ==========================================
// SYSTEM SETTINGS ROUTES
// ==========================================

// Get settings - open to authenticated users (Admin/Librarian/Member)
router.get(
    '/',
    verifyToken,
    settingsController.getSettings
);

// Update settings - restricted to Admin only
router.put(
    '/',
    verifyToken,
    authorizeRoles('Admin'),
    settingsController.updateSettings
);

module.exports = router;
