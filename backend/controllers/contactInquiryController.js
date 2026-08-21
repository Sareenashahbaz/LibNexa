const contactInquiryModel = require("../models/contactInquiryModel");
const { sendEmail } = require("../services/emailService");



/*
==================================================
CREATE CONTACT INQUIRY
PUBLIC / MEMBER
==================================================
*/

const createInquiry = (req, res) => {

    const {
        name,
        email,
        subject,
        message
    } = req.body;


    /*
    ------------------------------------------
    Basic validation
    ------------------------------------------
    */

    if (
        !name ||
        !email ||
        !subject ||
        !message
    ) {

        return res.status(400).json({
            message:
                "Name, email, subject and message are required."
        });

    }


    /*
    ------------------------------------------
    Optional authenticated member ID
    ------------------------------------------

    Public users:
        req.user does not exist
        → userId = null

    Logged-in members:
        req.user.user_id exists
        → inquiry is linked to member
    ------------------------------------------
    */

    const userId =
        req.user?.role === "Member"
            ? req.user.user_id
            : null;


    /*
    ------------------------------------------
    Create inquiry
    ------------------------------------------
    */

    contactInquiryModel.createInquiry(
        userId,
        name.trim(),
        email.trim(),
        subject.trim(),
        message.trim(),

        (err, result) => {

            if (err) {

                console.error(
                    "Create inquiry error:",
                    err
                );

                return res.status(500).json({
                    message:
                        "Unable to submit your inquiry.",
                    error: err
                });

            }


            return res.status(201).json({

                message:
                    "Your inquiry has been submitted successfully.",

                inquiry_id:
                    result.insertId

            });

        }
    );
};

/*
==================================================
GET ALL INQUIRIES
ADMIN ONLY
==================================================
*/

const getAllInquiries = (req, res) => {

    contactInquiryModel.getAllInquiries(
        (err, results) => {

            if (err) {

                console.error(
                    "Get all inquiries error:",
                    err
                );

                return res.status(500).json({
                    message: "Unable to retrieve inquiries.",
                    error: err
                });

            }


            return res.status(200).json({

                message:
                    "Inquiries retrieved successfully.",

                count:
                    results.length,

                inquiries:
                    results

            });

        }
    );
};


/*
==================================================
GET INQUIRY BY ID
ADMIN / LIBRARIAN
==================================================
*/

const getInquiryById = (req, res) => {

    const {
        id
    } = req.params;


    contactInquiryModel.getInquiryById(
        id,

        (err, results) => {

            if (err) {

                console.error(
                    "Get inquiry error:",
                    err
                );

                return res.status(500).json({
                    message: "Unable to retrieve inquiry.",
                    error: err
                });

            }


            if (results.length === 0) {

                return res.status(404).json({
                    message: "Inquiry not found."
                });

            }


            const inquiry = results[0];


            /*
            ------------------------------------------
            Librarian authorization
            ------------------------------------------
            */

            if (
                req.user.role === "Librarian" &&
                inquiry.assigned_to !== req.user.user_id
            ) {

                return res.status(403).json({
                    message:
                        "Access denied. This inquiry is not assigned to you."
                });

            }


            return res.status(200).json({

                message:
                    "Inquiry retrieved successfully.",

                inquiry:
                    inquiry

            });

        }
    );
};


/*
==================================================
GET ASSIGNED INQUIRIES
LIBRARIAN
==================================================
*/

const getAssignedInquiries = (req, res) => {

    const userId =
        req.user.user_id;


    contactInquiryModel.getAssignedInquiries(
        userId,

        (err, results) => {

            if (err) {

                console.error(
                    "Get assigned inquiries error:",
                    err
                );

                return res.status(500).json({
                    message:
                        "Unable to retrieve assigned inquiries.",
                    error: err
                });

            }


            return res.status(200).json({

                message:
                    "Assigned inquiries retrieved successfully.",

                count:
                    results.length,

                inquiries:
                    results

            });

        }
    );
};


/*
==================================================
UPDATE INQUIRY
ADMIN / LIBRARIAN
==================================================
*/

const updateInquiry = (req, res) => {

    const {
        id
    } = req.params;


    const {
        status,
        priority,
        assigned_to,
        admin_response
    } = req.body;


    /*
    ------------------------------------------
    Validate status
    ------------------------------------------
    */

    const allowedStatuses = [
        "New",
        "In Progress",
        "Replied",
        "Resolved",
        "Archived"
    ];


    if (
        status &&
        !allowedStatuses.includes(status)
    ) {

        return res.status(400).json({
            message: "Invalid inquiry status."
        });

    }


    /*
    ------------------------------------------
    Validate priority
    ------------------------------------------
    */

    const allowedPriorities = [
        "Low",
        "Normal",
        "High",
        "Urgent"
    ];


    if (
        priority &&
        !allowedPriorities.includes(priority)
    ) {

        return res.status(400).json({
            message: "Invalid inquiry priority."
        });

    }


    /*
    ------------------------------------------
    Get existing inquiry
    ------------------------------------------
    */

    contactInquiryModel.getInquiryById(
        id,

        (err, results) => {

            if (err) {

                console.error(
                    "Get inquiry before update error:",
                    err
                );

                return res.status(500).json({
                    message:
                        "Unable to retrieve inquiry.",
                    error: err
                });

            }


            if (results.length === 0) {

                return res.status(404).json({
                    message: "Inquiry not found."
                });

            }


            const inquiry = results[0];


            /*
            ------------------------------------------
            Librarian authorization
            ------------------------------------------
            */

            if (
                req.user.role === "Librarian" &&
                inquiry.assigned_to !== req.user.user_id
            ) {

                return res.status(403).json({
                    message:
                        "Access denied. This inquiry is not assigned to you."
                });

            }


            /*
            ------------------------------------------
            Assignment restriction
            ------------------------------------------
            */

            if (
                req.user.role === "Librarian" &&
                assigned_to !== undefined &&
                Number(assigned_to) !== Number(inquiry.assigned_to)
            ) {

                return res.status(403).json({
                    message:
                        "Access denied. Only Admin can assign inquiries."
                });

            }


            /*
            ------------------------------------------
            Determine assignment
            ------------------------------------------
            */

            let finalAssignedTo;

            if (req.user.role === "Admin") {

                finalAssignedTo =
                    assigned_to !== undefined
                        ? assigned_to
                        : inquiry.assigned_to;

            } else {

                finalAssignedTo =
                    inquiry.assigned_to;

            }


            /*
            ------------------------------------------
            Determine response
            ------------------------------------------
            */

            const responseWasProvided =
                admin_response !== undefined;

            const newResponse =
                responseWasProvided
                    ? (
                        admin_response
                            ? admin_response.trim()
                            : ""
                    )
                    : inquiry.admin_response;


            /*
            ------------------------------------------
            Determine whether this is a NEW response
            ------------------------------------------
            */

            const responseChanged =
                responseWasProvided &&
                newResponse &&
                newResponse !== (
                    inquiry.admin_response || ""
                );


            /*
            ------------------------------------------
            Determine response timestamp
            ------------------------------------------
            */

            const respondedAt =
                responseChanged
                    ? new Date()
                    : inquiry.responded_at;


            /*
            ------------------------------------------
            Update inquiry
            ------------------------------------------
            */

            contactInquiryModel.updateInquiry(

                id,

                status !== undefined
                    ? status
                    : inquiry.status,

                priority !== undefined
                    ? priority
                    : inquiry.priority,

                finalAssignedTo,

                responseWasProvided
                    ? (
                        newResponse
                            ? newResponse
                            : null
                    )
                    : inquiry.admin_response,

                respondedAt,

                async (updateErr, result) => {

                    if (updateErr) {

                        console.error(
                            "Update inquiry error:",
                            updateErr
                        );

                        return res.status(500).json({
                            message:
                                "Unable to update inquiry.",
                            error: updateErr
                        });

                    }


                    if (result.affectedRows === 0) {

                        return res.status(404).json({
                            message:
                                "Inquiry not found."
                        });

                    }


                    /*
                    ------------------------------------------
                    SEND EMAIL ONLY FOR A NEW RESPONSE
                    ------------------------------------------
                    */
console.log("Inquiry response check:", {
    responseWasProvided,
    responseChanged,
    oldResponse: inquiry.admin_response,
    newResponse
});
                    if (responseChanged) {

                        const responderRole =
                            req.user.role === "Librarian"
                                ? "Librarian"
                                : "Library Administration";


                        const emailSubject =
                            `Response to your library inquiry: ${inquiry.subject}`;


                        const emailText = `Hello ${inquiry.name},

Thank you for contacting our library.

We have reviewed your inquiry regarding:

"${inquiry.subject}"

Response from ${responderRole}:

${newResponse}

If you need any further assistance, please feel free to contact us again.

Regards,
LibNexa Library Management System`;


                        /*
                        ------------------------------------------
                        Email errors do NOT undo database update
                        ------------------------------------------
                        */

                        try {

                            await sendEmail(
                                inquiry.email,
                                emailSubject,
                                emailText
                            );

                        } catch (emailError) {

                            console.error(
                                "Inquiry response email error:",
                                emailError
                            );

                        }

                    }


                    return res.status(200).json({

                        message:
                            responseChanged
                                ? "Inquiry updated successfully and response email sent."
                                : "Inquiry updated successfully."

                    });

                }
            );

        }
    );
};


/*
==================================================
GET INQUIRY COUNTS
ADMIN DASHBOARD
==================================================
*/

const getInquiryCounts = (req, res) => {

    contactInquiryModel.getInquiryCounts(

        (err, results) => {

            if (err) {

                console.error(
                    "Get inquiry counts error:",
                    err
                );

                return res.status(500).json({
                    message:
                        "Unable to retrieve inquiry statistics.",
                    error: err
                });

            }


            return res.status(200).json({

                message:
                    "Inquiry statistics retrieved successfully.",

                counts:
                    results[0]

            });

        }
    );
};


/*
==================================================
GET LIBRARIANS
ADMIN / LIBRARIAN
==================================================
*/

const getLibrarians = (req, res) => {

    contactInquiryModel.getLibrarians(
        (err, librarians) => {

            if (err) {

                console.error(
                    "Get librarians error:",
                    err
                );

                return res.status(500).json({
                    message:
                        "Unable to load librarians."
                });

            }


            return res.status(200).json({
                librarians
            });

        }
    );

};

/*
==================================================
GET MEMBER'S OWN INQUIRIES
MEMBER ONLY
==================================================
*/

const getMyInquiries = (req, res) => { const userId = req.user.user_id; if (!userId) { return res.status(400).json({ message: "Unable to identify the member account." }); } contactInquiryModel.getMyInquiries( userId, (err, results) => { if (err) { console.error( "Get member inquiries error:", err ); return res.status(500).json({ message: "Unable to retrieve your inquiries.", error: err }); } return res.status(200).json({ message: "Your inquiries retrieved successfully.", count: results.length, inquiries: results }); } ); };




/*
==================================================
EXPORTS
==================================================
*/

module.exports = {

    createInquiry,

    getAllInquiries,

    getInquiryById,

    getAssignedInquiries,

    updateInquiry,

    getInquiryCounts,

    getLibrarians,

    getMyInquiries

};