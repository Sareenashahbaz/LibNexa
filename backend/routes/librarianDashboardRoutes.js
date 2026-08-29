const express = require("express");

const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const {
    getDashboardStats
} = require("../controllers/librarianDashboardController");


/**
 * @swagger
 * /librarian-dashboard/stats:
 *   get:
 *     summary: Get librarian dashboard overview statistics (Librarian only)
 *     description: Returns operational statistics for library staff including total active books, active members, active loans, overdue items, pending reservations, and total fines.
 *     tags:
 *       - Librarian Dashboard
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Librarian dashboard statistics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Librarian dashboard statistics retrieved successfully
 *                 stats:
 *                   type: object
 *                   properties:
 *                     total_books:
 *                       type: integer
 *                       example: 45
 *                     total_members:
 *                       type: integer
 *                       example: 28
 *                     active_loans:
 *                       type: integer
 *                       example: 12
 *                     overdue_books:
 *                       type: integer
 *                       example: 3
 *                     pending_reservations:
 *                       type: integer
 *                       example: 2
 *                     total_fines:
 *                       type: number
 *                       example: 1250.0
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Forbidden - Librarian role required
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
    "/stats",
    verifyToken,
    authorizeRoles("Librarian"),
    getDashboardStats
);


module.exports = router;