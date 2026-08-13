
const express = require('express');

const router = express.Router();

const authController = require('../controllers/authController');

const verifyToken =
    require('../middleware/authMiddleware');


// ==========================================
// AUTHENTICATION
// ==========================================

router.post(
    '/register',
    authController.register
);


router.post(
    '/login',
    authController.login
);


// ==========================================
// CHANGE PASSWORD
// ==========================================

router.post(
    '/change-password',
    verifyToken,
    authController.changePassword
);


module.exports = router;

