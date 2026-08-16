const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');
const loadCirculationSettings = require('../middleware/circulationSettingsMiddleware');

const transactionController = require('../controllers/transactionController');

router.post(
    '/issue',
    verifyToken,
    authorizeRoles('Admin', 'Librarian', 'Member'),
    loadCirculationSettings,
    transactionController.issueBook
);
router.get(
    '/',
    verifyToken,
    authorizeRoles('Admin', 'Librarian'),
    transactionController.getAllTransactions
);
router.get(
    '/recent',
    verifyToken,
    authorizeRoles('Admin', 'Librarian'),
    transactionController.getRecentTransactions
);
router.get(
    '/my',
    verifyToken,
    authorizeRoles('Member'),
    transactionController.getMemberTransactions
);
router.put(
    '/return/:id',
    verifyToken,
    authorizeRoles('Admin', 'Librarian','Member'),
    transactionController.returnBook
);

module.exports = router;
