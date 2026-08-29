const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');
const loadCirculationSettings = require('../middleware/circulationSettingsMiddleware');

const transactionController = require('../controllers/transactionController');

/**
 * @swagger
 * /transactions/issue:
 *   post:
 *     summary: Issue a book to a member (Admin, Librarian, Member)
 *     description: Issues a book copy to a member, decrements available copies, and sets the due date based on circulation settings. Respects borrowing limits and library maintenance mode.
 *     tags:
 *       - Transactions
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - member_id
 *               - book_id
 *             properties:
 *               member_id:
 *                 type: integer
 *                 example: 1
 *               book_id:
 *                 type: integer
 *                 example: 2
 *     responses:
 *       200:
 *         description: Book issued successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Book issued successfully
 *                 transaction_id:
 *                   type: integer
 *                   example: 15
 *       400:
 *         description: Book not available, borrowing limit reached, or book removed from circulation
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
 *         description: Forbidden - Admin, Librarian, or Member role required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Member or Book not found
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
 *       503:
 *         description: Library is currently in maintenance mode or settings unavailable
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post(
    '/issue',
    verifyToken,
    authorizeRoles('Admin', 'Librarian', 'Member'),
    loadCirculationSettings,
    transactionController.issueBook
);

/**
 * @swagger
 * /transactions:
 *   get:
 *     summary: Get all circulation transactions (Admin, Librarian)
 *     description: Retrieves all loan transaction records with joined member names and book titles.
 *     tags:
 *       - Transactions
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: All transactions list
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Transaction'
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
    transactionController.getAllTransactions
);

/**
 * @swagger
 * /transactions/recent:
 *   get:
 *     summary: Get recent transactions (Admin, Librarian)
 *     description: Retrieves the 5 most recent book issue/return transactions.
 *     tags:
 *       - Transactions
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Recent transactions retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Recent transactions retrieved successfully
 *                 count:
 *                   type: integer
 *                   example: 5
 *                 transactions:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Transaction'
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
    '/recent',
    verifyToken,
    authorizeRoles('Admin', 'Librarian'),
    transactionController.getRecentTransactions
);

/**
 * @swagger
 * /transactions/my:
 *   get:
 *     summary: Get logged-in member transactions (Member only)
 *     description: Retrieves all loan transaction records for the currently authenticated member.
 *     tags:
 *       - Transactions
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of transactions for member
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   transaction_id:
 *                     type: integer
 *                     example: 10
 *                   full_name:
 *                     type: string
 *                     example: Jane Smith
 *                   book_id:
 *                     type: integer
 *                     example: 2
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
 *                     example: "2026-08-01"
 *                   due_date:
 *                     type: string
 *                     format: date
 *                     example: "2026-08-15"
 *                   return_date:
 *                     type: string
 *                     format: date
 *                     nullable: true
 *                     example: null
 *                   status:
 *                     type: string
 *                     enum: [Issued, Returned, Overdue]
 *                     example: Issued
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
    transactionController.getMemberTransactions
);

/**
 * @swagger
 * /transactions/return/{id}:
 *   put:
 *     summary: Return an issued book (Admin, Librarian, Member)
 *     description: Marks transaction as Returned, increments available copies, and generates an unpaid fine and email alert if overdue.
 *     tags:
 *       - Transactions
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
 *         description: Book returned successfully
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
 *         description: Forbidden - Admin, Librarian, or Member role required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Transaction not found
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
    '/return/:id',
    verifyToken,
    authorizeRoles('Admin', 'Librarian','Member'),
    transactionController.returnBook
);

module.exports = router;
