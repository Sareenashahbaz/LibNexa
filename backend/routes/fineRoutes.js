const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');
const fineController = require('../controllers/fineController');

/**
 * @swagger
 * /fines:
 *   get:
 *     summary: Get all fines (Admin, Librarian)
 *     description: Retrieves all fine records ordered by creation date.
 *     tags:
 *       - Fines
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Fines fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Fines fetched successfully
 *                 fines:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Fine'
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
    '/',
    verifyToken,
    authorizeRoles('Admin', 'Librarian'),
    fineController.getAllFines
);

/**
 * @swagger
 * /fines/my:
 *   get:
 *     summary: Get logged-in member fines (Member only)
 *     description: Retrieves fine records associated with transactions of the authenticated member.
 *     tags:
 *       - Fines
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Member fines retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   fine_id:
 *                     type: integer
 *                     example: 5
 *                   book_id:
 *                     type: integer
 *                     example: 1
 *                   title:
 *                     type: string
 *                     example: Clean Code
 *                   author:
 *                     type: string
 *                     example: Robert C. Martin
 *                   category:
 *                     type: string
 *                     example: Software Engineering
 *                   cover_image:
 *                     type: string
 *                     nullable: true
 *                     example: /uploads/books/book-1.jpg
 *                   issue_date:
 *                     type: string
 *                     format: date
 *                     example: "2026-07-15"
 *                   due_date:
 *                     type: string
 *                     format: date
 *                     example: "2026-07-29"
 *                   return_date:
 *                     type: string
 *                     format: date
 *                     nullable: true
 *                     example: "2026-08-05"
 *                   fine_amount:
 *                     type: number
 *                     example: 350
 *                   paid_status:
 *                     type: string
 *                     enum: [Paid, Unpaid]
 *                     example: Unpaid
 *                   created_at:
 *                     type: string
 *                     format: date-time
 *                     example: "2026-08-05T14:30:00.000Z"
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Forbidden - Member role required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Member profile not found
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
    '/my',
    verifyToken,
    authorizeRoles('Member'),
    fineController.getMemberFines
);

/**
 * @swagger
 * /fines/transaction/{id}:
 *   get:
 *     summary: Get fine by transaction ID (Admin, Librarian)
 *     description: Retrieves fine details associated with a specific loan transaction.
 *     tags:
 *       - Fines
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Transaction ID
 *         example: 10
 *     responses:
 *       200:
 *         description: Fine found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Fine found
 *                 fine:
 *                   $ref: '#/components/schemas/Fine'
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
 *         description: Fine not found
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
    '/transaction/:id',
    verifyToken,
    authorizeRoles('Admin', 'Librarian'),
    fineController.getFineByTransaction
);

/**
 * @swagger
 * /fines/pay/{id}:
 *   put:
 *     summary: Mark fine as paid (Admin, Librarian)
 *     description: Updates the paid status of a fine record to Paid.
 *     tags:
 *       - Fines
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Fine ID
 *         example: 5
 *     responses:
 *       200:
 *         description: Fine marked as paid
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessMessageResponse'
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
 *         description: Fine not found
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
router.put(
    '/pay/:id',
    verifyToken,
    authorizeRoles('Admin', 'Librarian'),
    fineController.markFinePaid
);

/**
 * @swagger
 * /fines/details:
 *   get:
 *     summary: Get detailed fines list with member & book names (Admin, Librarian)
 *     description: Retrieves fine records joined with member full name, book title, and loan issue/due/return dates.
 *     tags:
 *       - Fines
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Fine details fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Fine details fetched successfully
 *                 fines:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/FineDetail'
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
    '/details',
    verifyToken,
    authorizeRoles('Admin', 'Librarian'),
    fineController.getFineDetails
);

module.exports = router;