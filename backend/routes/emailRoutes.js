const express = require('express');
const router = express.Router();

const emailController = require('../controllers/emailController');

/**
 * @swagger
 * /email/test:
 *   post:
 *     summary: Send a test verification email
 *     description: Sends a test message to the specified recipient email address to verify SMTP notification connectivity.
 *     tags:
 *       - Email
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: user@example.com
 *     responses:
 *       200:
 *         description: Test email sent successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessMessageResponse'
 *       500:
 *         description: Failed to send email
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post('/test', emailController.testEmail);

module.exports = router;