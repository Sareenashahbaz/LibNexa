const express = require('express');
const verifyToken = require('../middleware/authMiddleware');
const { getNotifications } = require('../controllers/notificationController');

const router = express.Router();
/**
 * @swagger
 * /notifications:
 *   get:
 *     summary: Get role-specific system notifications (Authenticated)
 *     description: Retrieves real-time dynamic notifications tailored to the user's role (overdue loans, pending reservations, fine balances, or out of stock inventory).
 *     tags:
 *       - Notifications
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Notifications list
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/NotificationItem'
 *       401:
 *         description: Unauthorized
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
router.get('/', verifyToken, getNotifications);

module.exports = router;
