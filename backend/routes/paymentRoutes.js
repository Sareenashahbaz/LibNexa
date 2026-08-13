const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const paymentController = require("../controllers/paymentController");


// Create payment request
router.post(
    "/create",
    verifyToken,
    authorizeRoles("Member"),
    paymentController.createPayment
);


// Complete demo payment
router.put(
    "/complete/:id",
    verifyToken,
    authorizeRoles("Member"),
    paymentController.completePayment
);


// Member payment history
router.get(
    "/my",
    verifyToken,
    authorizeRoles("Member"),
    paymentController.getMemberPayments
);


module.exports = router;