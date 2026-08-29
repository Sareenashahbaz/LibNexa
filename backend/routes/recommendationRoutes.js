const express = require("express");
const router = express.Router();
const verifyToken = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');

const recommendationController = require("../controllers/recommendationController");

/**
 * @swagger
 * /recommendations/most-borrowed:
 *   get:
 *     summary: Get top 10 most borrowed books (Admin, Librarian)
 *     description: Computes and returns the top 10 most borrowed active books based on total circulation volume.
 *     tags:
 *       - Recommendations
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Most borrowed books retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Most borrowed books retrieved successfully
 *                 count:
 *                   type: integer
 *                   example: 10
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
 *                       category:
 *                         type: string
 *                         example: Software Engineering
 *                       borrow_count:
 *                         type: integer
 *                         example: 25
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
    "/most-borrowed",
    verifyToken,
    authorizeRoles("Admin", "Librarian"),
    recommendationController.getMostBorrowedBooks
);

/**
 * @swagger
 * /recommendations/popular:
 *   get:
 *     summary: Get top 10 popular books with stock (Admin, Librarian)
 *     description: Retrieves top 10 popular books along with their current available copy count.
 *     tags:
 *       - Recommendations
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
 *                   example: 10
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
 *                       category:
 *                         type: string
 *                         example: Software Engineering
 *                       available_copies:
 *                         type: integer
 *                         example: 4
 *                       borrow_count:
 *                         type: integer
 *                         example: 25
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
    "/popular",
    verifyToken,
    authorizeRoles("Admin", "Librarian"),
    recommendationController.getPopularBooks
);

/**
 * @swagger
 * /recommendations/member/{memberId}:
 *   get:
 *     summary: Get recommendations for a member (Admin, Librarian)
 *     description: Analyzes the borrowing history of a member to identify their favorite category and recommends unborrowed books in that category.
 *     tags:
 *       - Recommendations
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: memberId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Member ID
 *         example: 1
 *     responses:
 *       200:
 *         description: Recommendations retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Recommendations retrieved successfully
 *                 favorite_category:
 *                   type: string
 *                   example: Software Engineering
 *                 count:
 *                   type: integer
 *                   example: 3
 *                 recommendations:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       book_id:
 *                         type: integer
 *                         example: 4
 *                       title:
 *                         type: string
 *                         example: Design Patterns
 *                       author:
 *                         type: string
 *                         example: Erich Gamma
 *                       category:
 *                         type: string
 *                         example: Software Engineering
 *                       available_copies:
 *                         type: integer
 *                         example: 2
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
 *       404:
 *         description: No borrowing history found for this member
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
    "/member/:memberId",
    verifyToken,
    authorizeRoles("Admin", "Librarian"),
    recommendationController.getRecommendationsForMember
);

module.exports = router;