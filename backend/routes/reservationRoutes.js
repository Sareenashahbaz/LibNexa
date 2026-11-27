const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');
const loadCirculationSettings = require('../middleware/circulationSettingsMiddleware');
const expirePendingReservations = require('../middleware/reservationExpiryMiddleware');

const reservationController = require('../controllers/reservationController');

router.use(verifyToken, expirePendingReservations);

/**
 * @swagger
 * /reservations:
 *   post:
 *     summary: Reserve a book (Admin, Librarian, Member)
 *     description: Reserves a book that is currently out of stock. Members automatically use their account member ID; Admin and Librarian can reserve on behalf of a specific member ID.
 *     tags:
 *       - Reservations
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - book_id
 *             properties:
 *               book_id:
 *                 type: integer
 *                 example: 3
 *               member_id:
 *                 type: integer
 *                 description: Required for Admin and Librarian; omitted for Member
 *                 example: 2
 *     responses:
 *       201:
 *         description: Book reserved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Book reserved successfully
 *                 reservation_id:
 *                   type: integer
 *                   example: 7
 *       400:
 *         description: Book is available (reservation not allowed), duplicate reservation, or book is inactive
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
 *         description: Maintenance mode active or settings unavailable
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *   get:
 *     summary: Get all reservations (Admin, Librarian)
 *     description: Retrieves all reservation records ordered by reservation date descending.
 *     tags:
 *       - Reservations
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Reservations retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Reservations retrieved successfully
 *                 count:
 *                   type: integer
 *                   example: 4
 *                 reservations:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Reservation'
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
router.post(
    '/',
    verifyToken,
    authorizeRoles('Admin', 'Librarian', 'Member'),
    loadCirculationSettings,
    reservationController.reserveBook
);

router.get(
    '/',
    verifyToken,
    authorizeRoles('Admin', 'Librarian'),
    reservationController.getAllReservations
);

/**
 * @swagger
 * /reservations/my:
 *   get:
 *     summary: Get logged-in member reservations (Member only)
 *     description: Retrieves all book reservations for the authenticated member.
 *     tags:
 *       - Reservations
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Member reservations list
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   reservation_id:
 *                     type: integer
 *                     example: 3
 *                   full_name:
 *                     type: string
 *                     example: Jane Smith
 *                   book_id:
 *                     type: integer
 *                     example: 4
 *                   title:
 *                     type: string
 *                     example: Design Patterns
 *                   cover_image:
 *                     type: string
 *                     nullable: true
 *                     example: /uploads/books/book-4.jpg
 *                   reservation_date:
 *                     type: string
 *                     format: date-time
 *                     example: "2026-08-25T14:20:00.000Z"
 *                   status:
 *                     type: string
 *                     enum: [Pending, Fulfilled, Cancelled]
 *                     example: Pending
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
    reservationController.getMemberReservations
);

/**
 * @swagger
 * /reservations/details:
 *   get:
 *     summary: Get reservation details with member & book info (Admin, Librarian)
 *     description: Retrieves all reservations joined with member full name and book title.
 *     tags:
 *       - Reservations
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Reservation details retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Reservation details retrieved successfully
 *                 count:
 *                   type: integer
 *                   example: 5
 *                 reservations:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/ReservationDetail'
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
    reservationController.getReservationDetails
);

/**
 * @swagger
 * /reservations/pending:
 *   get:
 *     summary: Get top pending reservations (Admin, Librarian)
 *     description: Retrieves the top 5 oldest pending reservations.
 *     tags:
 *       - Reservations
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Pending reservations retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Pending reservations retrieved successfully
 *                 count:
 *                   type: integer
 *                   example: 3
 *                 reservations:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/ReservationDetail'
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
    '/pending',
    verifyToken,
    authorizeRoles('Admin', 'Librarian'),
    reservationController.getPendingReservations
);

/**
 * @swagger
 * /reservations/{id}:
 *   get:
 *     summary: Get reservation by ID (Admin, Librarian)
 *     description: Retrieves details of a specific reservation record by ID.
 *     tags:
 *       - Reservations
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Reservation ID
 *         example: 3
 *     responses:
 *       200:
 *         description: Reservation found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Reservation found
 *                 reservation:
 *                   $ref: '#/components/schemas/Reservation'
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
 *         description: Reservation not found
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
    '/:id',
    verifyToken,
    authorizeRoles('Admin', 'Librarian'),
    reservationController.getReservationById
);

/**
 * @swagger
 * /reservations/cancel/{id}:
 *   put:
 *     summary: Cancel a reservation (Admin, Librarian, Member)
 *     description: Sets the status of an existing reservation to Cancelled.
 *     tags:
 *       - Reservations
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Reservation ID
 *         example: 3
 *     responses:
 *       200:
 *         description: Reservation cancelled successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessMessageResponse'
 *       400:
 *         description: Reservation already cancelled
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
 *         description: Reservation not found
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
    '/cancel/:id',
    verifyToken,
    authorizeRoles('Admin', 'Librarian', 'Member'),
    reservationController.cancelReservation
);

router.post(
    '/:id/issue',
    verifyToken,
    authorizeRoles('Admin', 'Librarian'),
    loadCirculationSettings,
    reservationController.issueReservation
);

module.exports = router;
