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

router.get(
    "/borrowed-books",
    verifyToken,
    authorizeRoles("Admin"),
    getBorrowedBooksReport
);

router.get(
    "/overdue-books",
    verifyToken,
    authorizeRoles("Admin"),
    getOverdueBooksReport
);

router.get(
    "/fines",
    verifyToken,
    authorizeRoles("Admin"),
    getFineReport
);

router.get(
    "/reservations",
    verifyToken,
    authorizeRoles("Admin"),
    getReservationReport
);

router.get(
    "/member-activity",
    verifyToken,
    authorizeRoles("Admin"),
    getMemberActivityReport
);

router.get(
    "/fines/pdf",
    verifyToken,
    authorizeRoles("Admin"),
    exportFineReportPDF
);

router.get(
    "/fines/excel",
    verifyToken,
    authorizeRoles("Admin"),
    exportFineReportExcel
);

router.get(
    "/borrowed-books/pdf",
    verifyToken,
    authorizeRoles("Admin"),
    exportBorrowedBooksPDF
);

router.get(
    "/borrowed-books/excel",
    verifyToken,
    authorizeRoles("Admin"),
    exportBorrowedBooksExcel
);

router.get(
    "/reservations/pdf",
    verifyToken,
    authorizeRoles("Admin"),
    exportReservationReportPDF
);

router.get(
    "/reservations/excel",
    verifyToken,
    authorizeRoles("Admin"),
    exportReservationReportExcel
);

router.get(
    "/member-activity/pdf",
    verifyToken,
    authorizeRoles("Admin"),
    exportMemberActivityPDF
);

router.get(
    "/member-activity/excel",
    verifyToken,
    authorizeRoles("Admin"),
    exportMemberActivityExcel
);

router.get(
    "/overdue-books/pdf",
    verifyToken,
    authorizeRoles("Admin"),
    exportOverdueBooksPDF
);

router.get(
    "/overdue-books/excel",
    verifyToken,
    authorizeRoles("Admin"),
    exportOverdueBooksExcel
);
router.get(
    "/intelligence/pdf",
    verifyToken,
    authorizeRoles("Admin"),
    exportLibraryIntelligencePDF
);
module.exports = router;