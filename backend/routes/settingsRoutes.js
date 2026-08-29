const express = require("express");
const router = express.Router();

const settingsController = require("../controllers/settingsController");

const verifyToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

// ======================================================
// GLOBAL LIBRARY SETTINGS
// ======================================================

/**
 * @swagger
 * /settings:
 *   get:
 *     summary: Get global system settings (Admin, Librarian)
 *     description: Retrieves global circulation rules, daily fine rate, loan period, reservation expiry, system currency, and maintenance mode status.
 *     tags:
 *       - Settings
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Settings fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Settings fetched successfully
 *                 settings:
 *                   $ref: '#/components/schemas/SystemSettings'
 *                 list:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       setting_key:
 *                         type: string
 *                         example: max_borrow_limit
 *                       setting_value:
 *                         type: string
 *                         example: "5"
 *                       category:
 *                         type: string
 *                         example: library_rules
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Forbidden - Admin or Librarian role required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *   put:
 *     summary: Update global system settings (Admin only)
 *     description: Modifies global system settings with domain validation (borrow limits 1-50, loan period 1-365, expiry days 1-30, supported currencies, valid fine rates).
 *     tags:
 *       - Settings
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               max_borrow_limit:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 50
 *                 example: 5
 *               loan_period_days:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 365
 *                 example: 14
 *               daily_fine_rate:
 *                 type: number
 *                 minimum: 0
 *                 example: 50
 *               reservation_expiry_days:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 30
 *                 example: 3
 *               system_currency:
 *                 type: string
 *                 enum: [PKR, USD, EUR, GBP]
 *                 example: PKR
 *               maintenance_mode:
 *                 type: string
 *                 enum: ["true", "false"]
 *                 example: "false"
 *     responses:
 *       200:
 *         description: Settings updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Settings updated successfully
 *                 settings:
 *                   type: object
 *       400:
 *         description: Validation error or invalid setting value
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Forbidden - Admin role required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get(
    "/",
    verifyToken,
    authorizeRoles("Admin", "Librarian"),
    settingsController.getSettings
);

router.put(
    "/",
    verifyToken,
    authorizeRoles("Admin"),
    settingsController.updateSettings
);

// ======================================================
// PERSONAL NOTIFICATION PREFERENCES
// ======================================================

/**
 * @swagger
 * /settings/preferences:
 *   get:
 *     summary: Get user notification preferences (Admin, Librarian)
 *     description: Retrieves email notification preferences for overdue alerts and fine alerts for the authenticated user.
 *     tags:
 *       - Settings
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Notification preferences fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Notification preferences fetched successfully
 *                 preferences:
 *                   $ref: '#/components/schemas/NotificationPreferences'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Forbidden - Admin or Librarian role required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *   put:
 *     summary: Update user notification preferences (Admin, Librarian)
 *     description: Updates email notification preferences for overdue alerts and fine alerts.
 *     tags:
 *       - Settings
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email_overdue_alerts
 *               - email_fine_alerts
 *             properties:
 *               email_overdue_alerts:
 *                 type: boolean
 *                 example: true
 *               email_fine_alerts:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       200:
 *         description: Notification preferences updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Notification preferences updated successfully
 *                 preferences:
 *                   $ref: '#/components/schemas/NotificationPreferences'
 *       400:
 *         description: Invalid preference boolean values
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Forbidden - Admin or Librarian role required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get(
    "/preferences",
    verifyToken,
    authorizeRoles("Admin", "Librarian"),
    settingsController.getNotificationPreferences
);

router.put(
    "/preferences",
    verifyToken,
    authorizeRoles("Admin", "Librarian"),
    settingsController.updateNotificationPreferences
);

module.exports = router;