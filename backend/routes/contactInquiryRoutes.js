const express = require("express");

const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const contactInquiryController = require(
    "../controllers/contactInquiryController"
);


/*
==================================================
PUBLIC CONTACT FORM / ADMIN LIST
==================================================
*/

/**
 * @swagger
 * /api/contact-inquiries:
 *   post:
 *     summary: Submit public contact inquiry (Public)
 *     description: Submits a new support or general inquiry message from public visitors or unregistered users.
 *     tags:
 *       - Contact Inquiries
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - full_name
 *               - email
 *               - subject
 *               - message
 *             properties:
 *               full_name:
 *                 type: string
 *                 example: Alex Morgan
 *               email:
 *                 type: string
 *                 format: email
 *                 example: alex.morgan@example.com
 *               phone:
 *                 type: string
 *                 example: "+92 300 1234567"
 *               subject:
 *                 type: string
 *                 example: Membership questions
 *               message:
 *                 type: string
 *                 example: Hello, I would like to inquire about student library card membership requirements.
 *     responses:
 *       201:
 *         description: Contact inquiry submitted successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessMessageResponse'
 *       400:
 *         description: Missing required inquiry fields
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
 *   get:
 *     summary: Get all contact inquiries (Admin only)
 *     description: Retrieves all inquiries with optional filtering by status (New, In Progress, Resolved, Closed), priority (Low, Medium, High, Urgent), or assignment.
 *     tags:
 *       - Contact Inquiries
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [New, In Progress, Resolved, Closed]
 *         description: Filter by status
 *       - in: query
 *         name: priority
 *         schema:
 *           type: string
 *           enum: [Low, Medium, High, Urgent]
 *         description: Filter by priority
 *     responses:
 *       200:
 *         description: Inquiries retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/ContactInquiry'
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
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post(
    "/",
    contactInquiryController.createInquiry
);

router.get(
    "/",
    verifyToken,
    authorizeRoles("Admin"),
    contactInquiryController.getAllInquiries
);


/*
==================================================
LIBRARIAN — GET ASSIGNED INQUIRIES
==================================================
*/

/**
 * @swagger
 * /api/contact-inquiries/assigned:
 *   get:
 *     summary: Get inquiries assigned to logged-in librarian (Librarian only)
 *     description: Retrieves inquiry tickets assigned to the authenticated librarian user ID.
 *     tags:
 *       - Contact Inquiries
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Assigned inquiries list
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/ContactInquiry'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Forbidden - Librarian role required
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
    "/assigned",
    verifyToken,
    authorizeRoles("Librarian"),
    contactInquiryController.getAssignedInquiries
);


/*
==================================================
ADMIN — INQUIRY STATISTICS
==================================================
*/

/**
 * @swagger
 * /api/contact-inquiries/statistics/counts:
 *   get:
 *     summary: Get inquiry summary counts by status and priority (Admin only)
 *     description: Returns aggregated totals of inquiries grouped by status and priority levels.
 *     tags:
 *       - Contact Inquiries
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Inquiry statistics counts
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 total:
 *                   type: integer
 *                   example: 15
 *                 new_count:
 *                   type: integer
 *                   example: 4
 *                 in_progress_count:
 *                   type: integer
 *                   example: 6
 *                 resolved_count:
 *                   type: integer
 *                   example: 3
 *                 closed_count:
 *                   type: integer
 *                   example: 2
 *                 high_priority_count:
 *                   type: integer
 *                   example: 5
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
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get(
    "/statistics/counts",
    verifyToken,
    authorizeRoles("Admin"),
    contactInquiryController.getInquiryCounts
);


/*
==================================================
GET LIBRARIANS LIST
ADMIN / LIBRARIAN
==================================================
*/

/**
 * @swagger
 * /api/contact-inquiries/librarians:
 *   get:
 *     summary: Get librarians list for ticket assignment (Admin, Librarian)
 *     description: Retrieves active librarian staff user records for ticket delegation and assignment.
 *     tags:
 *       - Contact Inquiries
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Librarians list
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   user_id:
 *                     type: integer
 *                     example: 3
 *                   username:
 *                     type: string
 *                     example: librarian_sarah
 *                   email:
 *                     type: string
 *                     example: sarah@library.org
 *                   full_name:
 *                     type: string
 *                     example: Sarah Connor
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
    "/librarians",
    verifyToken,
    authorizeRoles("Admin", "Librarian"),
    contactInquiryController.getLibrarians
);

/*
==================================================
MEMBER — CREATE CONTACT INQUIRY
==================================================
*/

/**
 * @swagger
 * /api/contact-inquiries/member:
 *   post:
 *     summary: Submit inquiry as authenticated member (Member only)
 *     description: Creates an inquiry ticket automatically associated with the authenticated member's profile.
 *     tags:
 *       - Contact Inquiries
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
 *               - subject
 *               - message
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
 *               subject:
 *                 type: string
 *                 example: Book hold extension request
 *               message:
 *                 type: string
 *                 example: Could I please extend my hold on Clean Architecture for 2 days?
 *     responses:
 *       201:
 *         description: Inquiry submitted successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessMessageResponse'
 *       400:
 *         description: Missing required fields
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
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post(
    "/member",
    verifyToken,
    authorizeRoles("Member"),
    contactInquiryController.createInquiry
);

/*
==================================================
MEMBER — GET OWN INQUIRIES
==================================================
*/

/**
 * @swagger
 * /api/contact-inquiries/my:
 *   get:
 *     summary: Get logged-in member inquiries (Member only)
 *     description: Retrieves all inquiry tickets submitted by the authenticated member.
 *     tags:
 *       - Contact Inquiries
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Member inquiries list
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/ContactInquiry'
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
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get(
    "/my",
    verifyToken,
    authorizeRoles("Member"),
    contactInquiryController.getMyInquiries
);

/*
==================================================
ADMIN / LIBRARIAN — GET ONE INQUIRY
==================================================
*/

/**
 * @swagger
 * /api/contact-inquiries/{id}:
 *   get:
 *     summary: Get inquiry details by ID (Admin, Librarian)
 *     description: Retrieves a specific contact inquiry record by its ID.
 *     tags:
 *       - Contact Inquiries
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Inquiry ID
 *         example: 1
 *     responses:
 *       200:
 *         description: Inquiry details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ContactInquiry'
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
 *         description: Inquiry not found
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
 *     summary: Update inquiry status, priority, assignment, or admin response (Admin, Librarian)
 *     description: Modifies status (New, In Progress, Resolved, Closed), priority level, assigned librarian, and admin response notes.
 *     tags:
 *       - Contact Inquiries
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Inquiry ID
 *         example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [New, In Progress, Resolved, Closed]
 *                 example: In Progress
 *               priority:
 *                 type: string
 *                 enum: [Low, Medium, High, Urgent]
 *                 example: Medium
 *               assigned_to:
 *                 type: integer
 *                 nullable: true
 *                 description: User ID of the assigned librarian
 *                 example: 3
 *               admin_response:
 *                 type: string
 *                 example: We have extended your hold for 2 days.
 *     responses:
 *       200:
 *         description: Inquiry updated successfully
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
 *         description: Forbidden - Admin or Librarian role required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Inquiry not found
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
    "/:id",
    verifyToken,
    authorizeRoles("Admin", "Librarian"),
    contactInquiryController.getInquiryById
);

router.put(
    "/:id",
    verifyToken,
    authorizeRoles("Admin", "Librarian"),
    contactInquiryController.updateInquiry
);

module.exports = router;