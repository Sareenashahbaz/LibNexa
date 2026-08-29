const express = require("express");
const router = express.Router();
const verifyToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const {
    getBorrowedBooksReport,getOverdueBooksReport, getFineReport,
    getReservationReport, getMemberActivityReport, exportFineReportPDF,
    exportFineReportExcel, exportBorrowedBooksPDF, exportBorrowedBooksExcel,
    exportReservationReportPDF, exportReservationReportExcel,
    exportMemberActivityPDF, exportMemberActivityExcel, exportOverdueBooksPDF , exportOverdueBooksExcel,exportLibraryIntelligencePDF
} = require("../controllers/reportController");

/**
 * @swagger
 * /reports/borrowed-books:
 *   get:
 *     summary: Get borrowed books report (Admin only)
 *     description: Retrieves a JSON report of all borrowed books including member details and issue/due/return dates.
 *     tags:
 *       - Reports
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Borrowed books report retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Borrowed books report retrieved successfully
 *                 count:
 *                   type: integer
 *                   example: 25
 *                 report:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       transaction_id:
 *                         type: integer
 *                         example: 1
 *                       member_id:
 *                         type: integer
 *                         example: 2
 *                       full_name:
 *                         type: string
 *                         example: Jane Smith
 *                       book_id:
 *                         type: integer
 *                         example: 5
 *                       title:
 *                         type: string
 *                         example: Clean Code
 *                       issue_date:
 *                         type: string
 *                         format: date
 *                         example: "2026-08-01"
 *                       due_date:
 *                         type: string
 *                         format: date
 *                         example: "2026-08-15"
 *                       return_date:
 *                         type: string
 *                         format: date
 *                         nullable: true
 *                         example: null
 *                       status:
 *                         type: string
 *                         enum: [Issued, Returned, Overdue]
 *                         example: Issued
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
    "/borrowed-books",
    verifyToken,
    authorizeRoles("Admin"),
    getBorrowedBooksReport
);

/**
 * @swagger
 * /reports/overdue-books:
 *   get:
 *     summary: Get overdue books report (Admin only)
 *     description: Retrieves a JSON report of all currently overdue loans with calculated overdue days.
 *     tags:
 *       - Reports
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Overdue books report retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Overdue books report retrieved successfully
 *                 count:
 *                   type: integer
 *                   example: 3
 *                 report:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       transaction_id:
 *                         type: integer
 *                         example: 10
 *                       member_id:
 *                         type: integer
 *                         example: 4
 *                       full_name:
 *                         type: string
 *                         example: Ali Khan
 *                       book_id:
 *                         type: integer
 *                         example: 2
 *                       title:
 *                         type: string
 *                         example: Design Patterns
 *                       issue_date:
 *                         type: string
 *                         format: date
 *                         example: "2026-07-20"
 *                       due_date:
 *                         type: string
 *                         format: date
 *                         example: "2026-08-03"
 *                       overdue_days:
 *                         type: integer
 *                         example: 24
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
    "/overdue-books",
    verifyToken,
    authorizeRoles("Admin"),
    getOverdueBooksReport
);

/**
 * @swagger
 * /reports/fines:
 *   get:
 *     summary: Get fine report (Admin only)
 *     description: Retrieves a JSON report of all fines including member names, book titles, fine amounts, and payment status.
 *     tags:
 *       - Reports
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Fine report retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Fine report retrieved successfully
 *                 count:
 *                   type: integer
 *                   example: 8
 *                 report:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       fine_id:
 *                         type: integer
 *                         example: 3
 *                       member_id:
 *                         type: integer
 *                         example: 2
 *                       full_name:
 *                         type: string
 *                         example: Jane Smith
 *                       book_id:
 *                         type: integer
 *                         example: 1
 *                       title:
 *                         type: string
 *                         example: Clean Code
 *                       fine_amount:
 *                         type: number
 *                         example: 300.0
 *                       paid_status:
 *                         type: string
 *                         enum: [Paid, Unpaid]
 *                         example: Unpaid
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
    "/fines",
    verifyToken,
    authorizeRoles("Admin"),
    getFineReport
);

/**
 * @swagger
 * /reports/reservations:
 *   get:
 *     summary: Get reservation report (Admin only)
 *     description: Retrieves a JSON report of all reservation records with member and book details.
 *     tags:
 *       - Reports
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Reservation report retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Reservation report retrieved successfully
 *                 count:
 *                   type: integer
 *                   example: 6
 *                 report:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       reservation_id:
 *                         type: integer
 *                         example: 1
 *                       member_id:
 *                         type: integer
 *                         example: 4
 *                       full_name:
 *                         type: string
 *                         example: Ali Khan
 *                       book_id:
 *                         type: integer
 *                         example: 2
 *                       title:
 *                         type: string
 *                         example: Pragmatic Programmer
 *                       reservation_date:
 *                         type: string
 *                         format: date-time
 *                         example: "2026-08-20T10:00:00.000Z"
 *                       status:
 *                         type: string
 *                         enum: [Pending, Fulfilled, Cancelled]
 *                         example: Pending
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
    "/reservations",
    verifyToken,
    authorizeRoles("Admin"),
    getReservationReport
);

/**
 * @swagger
 * /reports/member-activity:
 *   get:
 *     summary: Get member activity report (Admin only)
 *     description: Aggregates total books borrowed, total reservations made, and total fines incurred per member.
 *     tags:
 *       - Reports
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Member activity report retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Member activity report retrieved successfully
 *                 count:
 *                   type: integer
 *                   example: 12
 *                 report:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       member_id:
 *                         type: integer
 *                         example: 1
 *                       full_name:
 *                         type: string
 *                         example: John Doe
 *                       total_books_borrowed:
 *                         type: integer
 *                         example: 8
 *                       total_reservations:
 *                         type: integer
 *                         example: 2
 *                       total_fines:
 *                         type: number
 *                         example: 450.0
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
    "/member-activity",
    verifyToken,
    authorizeRoles("Admin"),
    getMemberActivityReport
);

/**
 * @swagger
 * /reports/fines/pdf:
 *   get:
 *     summary: Export fine report as PDF (Admin only)
 *     description: Generates and downloads a formatted PDF document containing fine balances and payment statuses.
 *     tags:
 *       - Reports
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: PDF file download
 *         content:
 *           application/pdf:
 *             schema:
 *               type: string
 *               format: binary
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
    "/fines/pdf",
    verifyToken,
    authorizeRoles("Admin"),
    exportFineReportPDF
);

/**
 * @swagger
 * /reports/fines/excel:
 *   get:
 *     summary: Export fine report as Excel (Admin only)
 *     description: Generates and downloads an Excel spreadsheet (.xlsx) containing fine balances and payment statuses.
 *     tags:
 *       - Reports
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Excel spreadsheet file download
 *         content:
 *           application/vnd.openxmlformats-officedocument.spreadsheetml.sheet:
 *             schema:
 *               type: string
 *               format: binary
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
    "/fines/excel",
    verifyToken,
    authorizeRoles("Admin"),
    exportFineReportExcel
);

/**
 * @swagger
 * /reports/borrowed-books/pdf:
 *   get:
 *     summary: Export borrowed books report as PDF (Admin only)
 *     description: Generates and downloads a formatted PDF document of all book borrowing transactions.
 *     tags:
 *       - Reports
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: PDF file download
 *         content:
 *           application/pdf:
 *             schema:
 *               type: string
 *               format: binary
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
    "/borrowed-books/pdf",
    verifyToken,
    authorizeRoles("Admin"),
    exportBorrowedBooksPDF
);

/**
 * @swagger
 * /reports/borrowed-books/excel:
 *   get:
 *     summary: Export borrowed books report as Excel (Admin only)
 *     description: Generates and downloads an Excel spreadsheet (.xlsx) of all book borrowing transactions.
 *     tags:
 *       - Reports
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Excel spreadsheet file download
 *         content:
 *           application/vnd.openxmlformats-officedocument.spreadsheetml.sheet:
 *             schema:
 *               type: string
 *               format: binary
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
    "/borrowed-books/excel",
    verifyToken,
    authorizeRoles("Admin"),
    exportBorrowedBooksExcel
);

/**
 * @swagger
 * /reports/reservations/pdf:
 *   get:
 *     summary: Export reservation report as PDF (Admin only)
 *     description: Generates and downloads a formatted PDF document of all book holds and reservations.
 *     tags:
 *       - Reports
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: PDF file download
 *         content:
 *           application/pdf:
 *             schema:
 *               type: string
 *               format: binary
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
    "/reservations/pdf",
    verifyToken,
    authorizeRoles("Admin"),
    exportReservationReportPDF
);

/**
 * @swagger
 * /reports/reservations/excel:
 *   get:
 *     summary: Export reservation report as Excel (Admin only)
 *     description: Generates and downloads an Excel spreadsheet (.xlsx) of all book holds and reservations.
 *     tags:
 *       - Reports
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Excel spreadsheet file download
 *         content:
 *           application/vnd.openxmlformats-officedocument.spreadsheetml.sheet:
 *             schema:
 *               type: string
 *               format: binary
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
    "/reservations/excel",
    verifyToken,
    authorizeRoles("Admin"),
    exportReservationReportExcel
);

/**
 * @swagger
 * /reports/member-activity/pdf:
 *   get:
 *     summary: Export member activity report as PDF (Admin only)
 *     description: Generates and downloads a formatted PDF document summarizing member loans, holds, and fines.
 *     tags:
 *       - Reports
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: PDF file download
 *         content:
 *           application/pdf:
 *             schema:
 *               type: string
 *               format: binary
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
    "/member-activity/pdf",
    verifyToken,
    authorizeRoles("Admin"),
    exportMemberActivityPDF
);

/**
 * @swagger
 * /reports/member-activity/excel:
 *   get:
 *     summary: Export member activity report as Excel (Admin only)
 *     description: Generates and downloads an Excel spreadsheet (.xlsx) summarizing member loans, holds, and fines.
 *     tags:
 *       - Reports
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Excel spreadsheet file download
 *         content:
 *           application/vnd.openxmlformats-officedocument.spreadsheetml.sheet:
 *             schema:
 *               type: string
 *               format: binary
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
    "/member-activity/excel",
    verifyToken,
    authorizeRoles("Admin"),
    exportMemberActivityExcel
);

/**
 * @swagger
 * /reports/overdue-books/pdf:
 *   get:
 *     summary: Export overdue books report as PDF (Admin only)
 *     description: Generates and downloads a formatted PDF document of overdue loans.
 *     tags:
 *       - Reports
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: PDF file download
 *         content:
 *           application/pdf:
 *             schema:
 *               type: string
 *               format: binary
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
    "/overdue-books/pdf",
    verifyToken,
    authorizeRoles("Admin"),
    exportOverdueBooksPDF
);

/**
 * @swagger
 * /reports/overdue-books/excel:
 *   get:
 *     summary: Export overdue books report as Excel (Admin only)
 *     description: Generates and downloads an Excel spreadsheet (.xlsx) of overdue loans.
 *     tags:
 *       - Reports
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Excel spreadsheet file download
 *         content:
 *           application/vnd.openxmlformats-officedocument.spreadsheetml.sheet:
 *             schema:
 *               type: string
 *               format: binary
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
    "/overdue-books/excel",
    verifyToken,
    authorizeRoles("Admin"),
    exportOverdueBooksExcel
);

/**
 * @swagger
 * /reports/intelligence/pdf:
 *   get:
 *     summary: Export library intelligence & health report as PDF (Admin only)
 *     description: Generates and downloads an executive PDF document containing operational intelligence, inventory acquisition priorities, member risk analyses, and library health grades.
 *     tags:
 *       - Reports
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: PDF file download
 *         content:
 *           application/pdf:
 *             schema:
 *               type: string
 *               format: binary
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
    "/intelligence/pdf",
    verifyToken,
    authorizeRoles("Admin"),
    exportLibraryIntelligencePDF
);

module.exports = router;