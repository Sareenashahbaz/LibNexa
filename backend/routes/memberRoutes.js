
const express = require('express');

const router = express.Router();

const verifyToken = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');
const uploadProfileImage =
    require('../middleware/uploadMiddleware');

const memberController = require('../controllers/memberController');


// ==========================================
// MEMBER PROFILE
// ==========================================

// Get logged-in member profile
router.get(
    '/me',
    verifyToken,
    authorizeRoles('Member'),
    memberController.getMyProfile
);


// Update logged-in member profile
router.put(
    '/profile',
    verifyToken,
    authorizeRoles('Member'),
    memberController.updateMyProfile
);


// ==========================================
// MEMBER MANAGEMENT
// ==========================================

// Search members
// Admin and Librarian only
router.get(
    '/search',
    verifyToken,
    authorizeRoles('Admin', 'Librarian'),
    memberController.searchMembers
);


// Get all active members
// Admin and Librarian only
router.get(
    '/',
    verifyToken,
    authorizeRoles('Admin', 'Librarian'),
    memberController.getAllMembers
);


// Get member by ID
// Admin and Librarian only
router.get(
    '/:id',
    verifyToken,
    authorizeRoles('Admin', 'Librarian'),
    memberController.getMemberById
);


// Add member
// Admin and Librarian only
router.post(
    '/',
    verifyToken,
    authorizeRoles('Admin', 'Librarian'),
    memberController.addMember
);


// Update member
// Admin and Librarian only
router.put(
    '/:id',
    verifyToken,
    authorizeRoles('Admin', 'Librarian'),
    memberController.updateMember
);


// Deactivate member
// Admin only
router.patch(
    '/:id/deactivate',
    verifyToken,
    authorizeRoles('Admin'),
    memberController.deactivateMember
);

// Upload / update logged-in member profile image

router.post(

    '/profile/image',

    verifyToken,

    authorizeRoles('Member'),

    uploadProfileImage.single('profile_image'),

    memberController.uploadProfileImage

);
module.exports = router;

