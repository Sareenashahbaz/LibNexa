const express = require("express");
const router = express.Router();
const verifyToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const {
    getDashboardStats, getPopularBooks,getBorrowTrends,   getCategoryDistribution
} = require("../controllers/analyticsController");

/**
 * @swagger
 * /analytics/stats:
 *   get:
 *     summary: Get executive dashboard overview statistics (Admin only)
 *     description: Aggregates high-level metrics including total active books, total active members, active loans, overdue books, pending reservations, and total accumulated fines.
 *     tags:
 *       - Analytics
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard statistics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Dashboard statistics retrieved successfully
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
 *                     reserved_books:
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
    "/stats",
    verifyToken,
    authorizeRoles("Admin"),
    getDashboardStats
);

/**
 * @swagger
 * /analytics/popular-books:
 *   get:
 *     summary: Get top 5 popular books by borrow count (Admin only)
 *     description: Returns the top 5 most frequently borrowed active books with their total borrow counts.
 *     tags:
 *       - Analytics
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Popular books retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Popular books retrieved successfully
 *                 count:
 *                   type: integer
 *                   example: 5
 *                 books:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       book_id:
 *                         type: integer
 *                         example: 1
 *                       title:
 *                         type: string
 *                         example: Clean Code
 *                       author:
 *                         type: string
 *                         example: Robert C. Martin
 *                       borrow_count:
 *                         type: integer
 *                         example: 18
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
    "/popular-books",
    verifyToken,
    authorizeRoles("Admin"),
    getPopularBooks
);

/**
 * @swagger
 * /analytics/borrow-trends:
 *   get:
 *     summary: Get monthly borrow trends (Admin only)
 *     description: Aggregates historical borrow transaction volume grouped by calendar month.
 *     tags:
 *       - Analytics
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Borrow trends retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Borrow trends retrieved successfully
 *                 count:
 *                   type: integer
 *                   example: 6
 *                 trends:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       month:
 *                         type: string
 *                         example: "2026-03"
 *                       total_borrows:
 *                         type: integer
 *                         example: 42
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
    "/borrow-trends",
    verifyToken,
    authorizeRoles("Admin"),
    getBorrowTrends
);

/**
 * @swagger
 * /analytics/category-distribution:
 *   get:
 *     summary: Get book category distribution (Admin only)
 *     description: Counts the number of active catalog books per category genre.
 *     tags:
 *       - Analytics
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Category distribution retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Category distribution retrieved successfully
 *                 count:
 *                   type: integer
 *                   example: 4
 *                 categories:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       category:
 *                         type: string
 *                         example: Software Engineering
 *                       total_books:
 *                         type: integer
 *                         example: 15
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
    "/category-distribution",
    verifyToken,
    authorizeRoles("Admin"),
    getCategoryDistribution
);

module.exports = router;