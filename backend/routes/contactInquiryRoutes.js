const express = require("express");

const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const contactInquiryController = require(
    "../controllers/contactInquiryController"
);


/*
==================================================
PUBLIC CONTACT FORM
==================================================
*/

router.post(
    "/",
    contactInquiryController.createInquiry
);


/*
==================================================
ADMIN — GET ALL INQUIRIES
==================================================
*/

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

router.get(
    "/librarians",
    verifyToken,
    authorizeRoles("Admin", "Librarian"),
    contactInquiryController.getLibrarians
);


/*
==================================================
ADMIN / LIBRARIAN — GET ONE INQUIRY
==================================================
*/

router.get(
    "/:id",
    verifyToken,
    authorizeRoles("Admin", "Librarian"),
    contactInquiryController.getInquiryById
);


/*
==================================================
ADMIN / LIBRARIAN — UPDATE INQUIRY
==================================================
*/

router.put(
    "/:id",
    verifyToken,
    authorizeRoles("Admin", "Librarian"),
    contactInquiryController.updateInquiry
);

module.exports = router;