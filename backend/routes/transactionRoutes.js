const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');
const loadCirculationSettings = require('../middleware/circulationSettingsMiddleware');
const controller = require('../controllers/transactionController');

router.post('/request', verifyToken, authorizeRoles('Member'), loadCirculationSettings, controller.requestBook);
router.get('/my', verifyToken, authorizeRoles('Member'), controller.getMemberTransactions);
router.get('/recent', verifyToken, authorizeRoles('Admin', 'Librarian'), controller.getRecentTransactions);
router.get('/', verifyToken, authorizeRoles('Admin', 'Librarian'), controller.getAllTransactions);
router.put('/:id/issue', verifyToken, authorizeRoles('Admin', 'Librarian'), loadCirculationSettings, controller.issueBook);
router.put('/return/:id', verifyToken, authorizeRoles('Admin', 'Librarian'), controller.returnBook);

module.exports = router;
