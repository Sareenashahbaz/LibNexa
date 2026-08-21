const express = require('express');

const router = express.Router();

const authController = require('../controllers/authController');

const verifyToken =
    require('../middleware/authMiddleware');

const authorizeRoles =
    require('../middleware/roleMiddleware');

const uploadProfileImage =
    require('../middleware/uploadMiddleware');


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
// CHANGE PASSWORD & PROFILE
// ==========================================

router.post(
    '/change-password',
    verifyToken,
    authController.changePassword
);

router.get(
    '/profile',
    verifyToken,
    authController.getProfile
);

router.put(
    '/profile',
    verifyToken,
    authController.updateProfile
);

router.post(
    '/profile/image',
    verifyToken,
    uploadProfileImage.single('profile_image'),
    authController.uploadProfileImage
);


// ==========================================
// ADMIN — GET LIBRARIANS
// ==========================================

router.get(
    '/librarians',
    verifyToken,
    authorizeRoles('Admin'),
    authController.getAllLibrarians
);


module.exports = router;