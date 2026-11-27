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

/**
 * @swagger
 * /members/me:
 *   get:
 *     summary: Get logged-in member profile (Member only)
 *     description: Retrieves the member profile linked to the authenticated member's user ID.
 *     tags:
 *       - Members
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Member profile retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Member'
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
    '/me',
    verifyToken,
    authorizeRoles('Member'),
    memberController.getMyProfile
);

/**
 * @swagger
 * /members/profile:
 *   put:
 *     summary: Update logged-in member profile (Member only)
 *     description: Updates full name, email, phone, and address for the currently logged-in member.
 *     tags:
 *       - Members
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - full_name
 *               - email
 *             properties:
 *               full_name:
 *                 type: string
 *                 example: Jane Smith
 *               email:
 *                 type: string
 *                 format: email
 *                 example: jane.smith@example.com
 *               phone:
 *                 type: string
 *                 example: "+92 321 7654321"
 *               address:
 *                 type: string
 *                 example: "456 Campus Ave, City"
 *     responses:
 *       200:
 *         description: Profile updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessMessageResponse'
 *       400:
 *         description: Validation error or duplicate email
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
router.put(
    '/profile',
    verifyToken,
    authorizeRoles('Member'),
    memberController.updateMyProfile
);


// ==========================================
// MEMBER MANAGEMENT
// ==========================================

/**
 * @swagger
 * /members/search:
 *   get:
 *     summary: Search members (Admin, Librarian)
 *     description: Searches active members matching keyword across full name, email, or phone number.
 *     tags:
 *       - Members
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: keyword
 *         schema:
 *           type: string
 *         description: Keyword to match against full name, email, or phone
 *         example: Jane
 *     responses:
 *       200:
 *         description: Search results
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Member'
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
    '/search',
    verifyToken,
    authorizeRoles('Admin', 'Librarian'),
    memberController.searchMembers
);

/**
 * @swagger
 * /members:
 *   get:
 *     summary: Get all active members (Admin, Librarian)
 *     description: Returns a list of all active library members.
 *     tags:
 *       - Members
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of active members
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Member'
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
 *   post:
 *     summary: Add a new member (Admin, Librarian)
 *     description: Adds a new library member record directly and sends a welcome email.
 *     tags:
 *       - Members
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - full_name
 *               - email
 *             properties:
 *               full_name:
 *                 type: string
 *                 example: Jane Smith
 *               email:
 *                 type: string
 *                 format: email
 *                 example: jane.smith@example.com
 *               phone:
 *                 type: string
 *                 example: "+92 321 7654321"
 *               address:
 *                 type: string
 *                 example: "456 Campus Ave, City"
 *               membership_date:
 *                 type: string
 *                 format: date
 *                 example: "2026-08-27"
 *     responses:
 *       201:
 *         description: Member added successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Member added successfully
 *                 member_id:
 *                   type: integer
 *                   example: 8
 *       400:
 *         description: Email already exists or invalid data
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
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get(
    '/',
    verifyToken,
    authorizeRoles('Admin', 'Librarian'),
    memberController.getAllMembers
);

router.post(
    '/',
    verifyToken,
    authorizeRoles('Admin', 'Librarian'),
    uploadProfileImage.single('official_photo'),
    memberController.addMember
);

/**
 * @swagger
 * /members/{id}:
 *   get:
 *     summary: Get member by ID (Admin, Librarian)
 *     description: Retrieves member record by member ID.
 *     tags:
 *       - Members
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Member ID
 *         example: 1
 *     responses:
 *       200:
 *         description: Member details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Member'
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
 *         description: Member not found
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
 *   put:
 *     summary: Update member details (Admin, Librarian)
 *     description: Updates full name, email, phone, address, and membership date for a specified member ID.
 *     tags:
 *       - Members
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Member ID
 *         example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - full_name
 *               - email
 *             properties:
 *               full_name:
 *                 type: string
 *                 example: Jane Smith Updated
 *               email:
 *                 type: string
 *                 format: email
 *                 example: jane.updated@example.com
 *               phone:
 *                 type: string
 *                 example: "+92 321 7654321"
 *               address:
 *                 type: string
 *                 example: "789 Campus Way, City"
 *               membership_date:
 *                 type: string
 *                 format: date
 *                 example: "2026-01-15"
 *     responses:
 *       200:
 *         description: Member updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessMessageResponse'
 *       400:
 *         description: Email already exists or validation error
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
 *         description: Member not found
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
    memberController.getMemberById
);

router.put(
    '/:id',
    verifyToken,
    authorizeRoles('Admin', 'Librarian'),
    memberController.ensureMemberExists,
    uploadProfileImage.single('official_photo'),
    memberController.updateMember
);

/**
 * @swagger
 * /members/{id}/deactivate:
 *   patch:
 *     summary: Deactivate a member (Admin only)
 *     description: Sets the member's status to Inactive.
 *     tags:
 *       - Members
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Member ID
 *         example: 1
 *     responses:
 *       200:
 *         description: Member deactivated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessMessageResponse'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Forbidden - Admin role required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Member not found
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
router.patch(
    '/:id/deactivate',
    verifyToken,
    authorizeRoles('Admin', 'Librarian'),
    memberController.deactivateMember
);

router.patch('/:id/activate', verifyToken, authorizeRoles('Admin', 'Librarian'), memberController.activateMember);
router.post('/:id/email', verifyToken, authorizeRoles('Admin', 'Librarian'), memberController.emailMember);

/**
 * @swagger
 * /members/profile/image:
 *   post:
 *     summary: Upload profile image for logged-in member (Member only)
 *     description: Uploads a profile image file (.jpg, .jpeg, .png, .webp) up to 5MB for the logged-in member.
 *     tags:
 *       - Members
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - profile_image
 *             properties:
 *               profile_image:
 *                 type: string
 *                 format: binary
 *                 description: Image file (.jpg, .jpeg, .png, .webp) up to 5MB
 *     responses:
 *       200:
 *         description: Profile image uploaded successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Profile image uploaded successfully
 *                 profile_image:
 *                   type: string
 *                   example: /uploads/profiles/member-1-1718000000000.png
 *       400:
 *         description: No image selected or invalid image type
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
router.post(
    '/profile/image',
    verifyToken,
    authorizeRoles('Member'),
    uploadProfileImage.single('profile_image'),
    memberController.uploadProfileImage
);

module.exports = router;
