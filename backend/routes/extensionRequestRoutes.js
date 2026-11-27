const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');
const controller = require('../controllers/extensionRequestController');
/**
 * @swagger
 * /transactions/{id}/extension-requests:
 *   post:
 *     summary: Request loan extension (Member)
 *     description: Submits an extension request for an active loan transaction.
 *     tags:
 *       - Extension Requests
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
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               requested_days:
 *                 type: integer
 *                 example: 7
 *               reason:
 *                 type: string
 *                 example: Need extra time for exam preparation
 *     responses:
 *       201:
 *         description: Extension request submitted successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessMessageResponse'
 *       400:
 *         description: Cannot request extension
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
router.post('/transactions/:id/extension-requests', verifyToken, authorizeRoles('Member'), controller.request);

/**
 * @swagger
 * /extension-requests/my:
 *   get:
 *     summary: Get member extension requests (Member)
 *     description: Retrieves current member's loan extension requests.
 *     tags:
 *       - Extension Requests
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Extension requests retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/ExtensionRequest'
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
router.get('/extension-requests/my', verifyToken, authorizeRoles('Member'), controller.mine);

/**
 * @swagger
 * /extension-requests/pending:
 *   get:
 *     summary: View pending extension requests (Admin, Librarian)
 *     description: Retrieves all pending loan extension requests awaiting approval.
 *     tags:
 *       - Extension Requests
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Pending extension requests retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/ExtensionRequest'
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
router.get('/extension-requests/pending', verifyToken, authorizeRoles('Admin', 'Librarian'), controller.pending);

/**
 * @swagger
 * /extension-requests/{id}/approve:
 *   put:
 *     summary: Approve extension request (Admin, Librarian)
 *     description: Approves a pending extension request and extends the transaction due date.
 *     tags:
 *       - Extension Requests
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Extension Request ID
 *         example: 1
 *     responses:
 *       200:
 *         description: Extension request approved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessMessageResponse'
 *       400:
 *         description: Cannot approve request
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
 *       404:
 *         description: Request not found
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
router.put('/extension-requests/:id/approve', verifyToken, authorizeRoles('Admin', 'Librarian'), controller.approve);

/**
 * @swagger
 * /extension-requests/{id}/reject:
 *   put:
 *     summary: Reject extension request (Admin, Librarian)
 *     description: Rejects a pending extension request.
 *     tags:
 *       - Extension Requests
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Extension Request ID
 *         example: 1
 *     responses:
 *       200:
 *         description: Extension request rejected successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessMessageResponse'
 *       400:
 *         description: Cannot reject request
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
 *       404:
 *         description: Request not found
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
router.put('/extension-requests/:id/reject', verifyToken, authorizeRoles('Admin', 'Librarian'), controller.reject);

module.exports = router;
