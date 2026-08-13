const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');
const fineController = require('../controllers/fineController');

router.get(
    '/',
    verifyToken,
    authorizeRoles('Admin', 'Librarian'),
    fineController.getAllFines
);
router.get(
    '/my',
    verifyToken,
    authorizeRoles('Member'),
    fineController.getMemberFines
);
router.get(
    '/transaction/:id',
    verifyToken,
    authorizeRoles('Admin', 'Librarian'),
    fineController.getFineByTransaction
);
router.put(
    '/pay/:id',
    verifyToken,
    authorizeRoles('Admin', 'Librarian'),
    fineController.markFinePaid
);
router.get(
    '/details',
    verifyToken,
    authorizeRoles('Admin', 'Librarian'),
    fineController.getFineDetails
);

module.exports = router;