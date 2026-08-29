const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const paymentController = require("../controllers/paymentController");


// Create payment request
/**
 * @swagger
 * /api/payments/create:
 *   post:
 *     summary: Initiate fine payment request (Member only)
 *     description: Creates a new pending payment record for a library fine.
 *     tags:
 *       - Payments
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - fine_id
 *               - member_id
 *               - amount
 *               - payment_method
 *             properties:
 *               fine_id:
 *                 type: integer
 *                 example: 5
 *               member_id:
 *                 type: integer
 *                 example: 1
 *               amount:
 *                 type: number
 *                 example: 150.0
 *               payment_method:
 *                 type: string
 *                 enum: ["Credit Card", "Debit Card", "Cash", "JazzCash", "EasyPaisa", "Bank Transfer"]
 *                 example: "Credit Card"
 *     responses:
 *       201:
 *         description: Payment initiated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Payment initiated successfully
 *                 payment_id:
 *                   type: integer
 *                   example: 1
 *       400:
 *         description: Missing required payment fields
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
 *         description: Forbidden - Member role required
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
router.post(
    "/create",
    verifyToken,
    authorizeRoles("Member"),
    paymentController.createPayment
);


// Complete demo payment
/**
 * @swagger
 * /api/payments/complete/{id}:
 *   put:
 *     summary: Complete fine payment (Member only)
 *     description: Marks a payment record as Completed and automatically clears the associated fine to Paid.
 *     tags:
 *       - Payments
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Payment ID
 *         example: 1
 *     responses:
 *       200:
 *         description: Payment completed and fine cleared successfully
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
 *         description: Forbidden - Member role required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Payment not found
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
    "/complete/:id",
    verifyToken,
    authorizeRoles("Member"),
    paymentController.completePayment
);


// Member payment history
/**
 * @swagger
 * /api/payments/my:
 *   get:
 *     summary: Get member payment history (Member only)
 *     description: Retrieves the payment transaction history for the currently logged-in member.
 *     tags:
 *       - Payments
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Payment history list
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   payment_id:
 *                     type: integer
 *                     example: 1
 *                   fine_id:
 *                     type: integer
 *                     example: 5
 *                   book_id:
 *                     type: integer
 *                     example: 2
 *                   title:
 *                     type: string
 *                     example: Clean Code
 *                   cover_image:
 *                     type: string
 *                     nullable: true
 *                     example: /uploads/books/book-1.jpg
 *                   amount:
 *                     type: number
 *                     example: 150.0
 *                   payment_method:
 *                     type: string
 *                     example: Credit Card
 *                   payment_status:
 *                     type: string
 *                     enum: [Pending, Completed, Failed]
 *                     example: Completed
 *                   payment_date:
 *                     type: string
 *                     format: date-time
 *                     example: "2026-08-20T11:45:00.000Z"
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
    "/my",
    verifyToken,
    authorizeRoles("Member"),
    paymentController.getMemberPayments
);


module.exports = router;