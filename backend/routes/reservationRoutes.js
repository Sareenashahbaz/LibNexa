const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');
const loadCirculationSettings = require('../middleware/circulationSettingsMiddleware');
const expirePendingReservations = require('../middleware/reservationExpiryMiddleware');

const reservationController = require('../controllers/reservationController');

router.use(verifyToken, expirePendingReservations);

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
router.get(
    '/my',
    verifyToken,
    authorizeRoles('Member'),
    reservationController.getMemberReservations
);
router.get(
    '/details',
    verifyToken,
    authorizeRoles('Admin', 'Librarian'),
    reservationController.getReservationDetails
);
router.get(
    '/pending',
    verifyToken,
    authorizeRoles('Admin', 'Librarian'),
    reservationController.getPendingReservations
);
router.get(
    '/:id',
    verifyToken,
    authorizeRoles('Admin', 'Librarian'),
    reservationController.getReservationById
);
router.put(
    '/cancel/:id',
    verifyToken,
    authorizeRoles('Admin', 'Librarian', 'Member'),
    reservationController.cancelReservation
);
module.exports = router;
