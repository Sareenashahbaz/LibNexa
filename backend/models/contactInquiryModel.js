const db = require("../config/db");

/*
==================================================
CREATE INQUIRY
==================================================
*/

const createInquiry = (
    userId,
    name,
    email,
    subject,
    message,
    callback
) => {

    const sql = `
        INSERT INTO contact_inquiries
        (
            user_id,
            name,
            email,
            subject,
            message
        )
        VALUES (?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [
            userId || null,
            name,
            email,
            subject,
            message
        ],
        callback
    );
};


/*
==================================================
GET ALL INQUIRIES
==================================================
*/

const getAllInquiries = (callback) => {

    const sql = `
        SELECT
            i.inquiry_id,
            i.name,
            i.email,
            i.subject,
            i.message,
            i.status,
            i.priority,
            i.assigned_to,
            i.admin_response,
            i.created_at,
            i.updated_at,
            i.responded_at,

            u.username AS assigned_username

        FROM contact_inquiries i

        LEFT JOIN users u
            ON i.assigned_to = u.user_id

        ORDER BY i.created_at DESC
    `;

    db.query(sql, callback);
};


/*
==================================================
GET INQUIRY BY ID
==================================================
*/

const getInquiryById = (
    inquiryId,
    callback
) => {

    const sql = `
        SELECT
            i.inquiry_id,
            i.name,
            i.email,
            i.subject,
            i.message,
            i.status,
            i.priority,
            i.assigned_to,
            i.admin_response,
            i.created_at,
            i.updated_at,
            i.responded_at,

            u.username AS assigned_username

        FROM contact_inquiries i

        LEFT JOIN users u
            ON i.assigned_to = u.user_id

        WHERE i.inquiry_id = ?
    `;

    db.query(
        sql,
        [inquiryId],
        callback
    );
};


/*
==================================================
UPDATE INQUIRY
==================================================
*/

const updateInquiry = (
    inquiryId,
    status,
    priority,
    assignedTo,
    adminResponse,
    respondedAt,
    callback
) => {

    const sql = `
        UPDATE contact_inquiries

        SET
            status = ?,
            priority = ?,
            assigned_to = ?,
            admin_response = ?,
            responded_at = ?

        WHERE inquiry_id = ?
    `;

    db.query(
        sql,
        [
            status,
            priority,
            assignedTo || null,
            adminResponse || null,
            respondedAt || null,
            inquiryId
        ],
        callback
    );
};


/*
==================================================
GET INQUIRIES ASSIGNED TO USER
==================================================
*/

const getAssignedInquiries = (
    userId,
    callback
) => {

    const sql = `
        SELECT
            i.inquiry_id,
            i.name,
            i.email,
            i.subject,
            i.message,
            i.status,
            i.priority,
            i.assigned_to,
            i.admin_response,
            i.created_at,
            i.updated_at,
            i.responded_at,

            u.username AS assigned_username

        FROM contact_inquiries i

        LEFT JOIN users u
            ON i.assigned_to = u.user_id

        WHERE i.assigned_to = ?

        ORDER BY i.created_at DESC
    `;

    db.query(
        sql,
        [userId],
        callback
    );
};


/*
==================================================
GET INQUIRY COUNTS
==================================================
*/

const getInquiryCounts = (callback) => {

    const sql = `
        SELECT
            COUNT(*) AS total_inquiries,

            SUM(
                status = 'New'
            ) AS new_inquiries,

            SUM(
                status = 'In Progress'
            ) AS in_progress_inquiries,

            SUM(
                status = 'Replied'
            ) AS replied_inquiries,

            SUM(
                status = 'Resolved'
            ) AS resolved_inquiries

        FROM contact_inquiries
    `;

    db.query(sql, callback);
};
/*
==================================================
GET LIBRARIANS
==================================================
*/

const getLibrarians = (callback) => {

    const sql = `
        SELECT
            user_id,
            username
        FROM users
        WHERE role = 'Librarian'
        ORDER BY username ASC
    `;

    db.query(sql, callback);
};
/* ================================================== GET MEMBER'S OWN INQUIRIES MEMBER ONLY ================================================== */ const getMyInquiries = ( userId, callback ) => { const sql = ` SELECT i.inquiry_id, i.name, i.email, i.subject, i.message, i.status, i.priority, i.assigned_to, i.admin_response, i.created_at, i.updated_at, i.responded_at, u.username AS assigned_username FROM contact_inquiries i LEFT JOIN users u ON i.assigned_to = u.user_id INNER JOIN members m ON LOWER(TRIM(m.email)) = LOWER(TRIM(i.email)) WHERE m.user_id = ? ORDER BY i.created_at DESC `; db.query( sql, [userId], callback ); };

/*
==================================================
EXPORTS
==================================================
*/

module.exports = {
    createInquiry,
    getAllInquiries,
    getInquiryById,
    updateInquiry,
    getAssignedInquiries,
    getInquiryCounts,
    getLibrarians,
    getMyInquiries
};