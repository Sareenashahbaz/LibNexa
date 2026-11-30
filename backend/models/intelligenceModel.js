const db = require("../config/db");

const getReservationExpiryDays = (callback) => {
    db.query(
        "SELECT setting_value FROM system_settings WHERE setting_key = 'reservation_expiry_days' LIMIT 1",
        (error, rows) => {
            if (error) {
                return callback(error);
            }

            const expiryDays = Number(rows[0]?.setting_value || 3);
            if (!Number.isInteger(expiryDays) || expiryDays < 1) {
                return callback(new Error("Reservation expiry setting is invalid."));
            }

            callback(null, expiryDays);
        }
    );
};

/*
 * =========================================================
 * 1. CATEGORY DEMAND
 * =========================================================
 */

const getCategoryDemand = (callback) => {
    const sql = `
        SELECT
            b.category,
            COUNT(bt.transaction_id) AS borrow_count
        FROM transactions bt
        INNER JOIN books b
            ON bt.book_id = b.book_id
        WHERE bt.status IN ('Issued', 'Returned', 'Overdue')
        GROUP BY b.category
        ORDER BY borrow_count DESC
    `;

    db.query(sql, callback);
};


/*
 * =========================================================
 * 2. BASIC ACQUISITION SUGGESTIONS
 * =========================================================
 */

const getAcquisitionSuggestions = (callback) => {
    const sql = `
        SELECT
            b.book_id,
            b.title,
            b.category,
            COALESCE(b.total_copies, 1) AS total_copies,
            COALESCE(b.available_copies, 0) AS available_copies,
            COUNT(bt.transaction_id) AS borrow_count
        FROM books b
        LEFT JOIN transactions bt
            ON b.book_id = bt.book_id AND bt.status IN ('Issued', 'Returned', 'Overdue')
        WHERE b.status = 'Active'
        GROUP BY
            b.book_id,
            b.title,
            b.category,
            b.total_copies,
            b.available_copies
        HAVING SUM(CASE WHEN bt.status IN ('Issued', 'Returned', 'Overdue') THEN 1 ELSE 0 END) >= 2
        ORDER BY borrow_count DESC
    `;

    db.query(sql, callback);
};


/*
 * =========================================================
 * 3. ACQUISITION INTELLIGENCE
 *
 * Each book gets:
 * - total copies
 * - available copies
 * - total historical borrow count
 * - recent 90-day borrow count
 * - pending reservations
 * - active loans count
 *
 * Subqueries ensure no duplicate multiplication.
 * =========================================================
 */

const getAcquisitionData = (callback) => {
    const sql = `
        SELECT
            b.book_id,
            b.title,
            b.category,
            COALESCE(b.total_copies, 1) AS total_copies,
            COALESCE(b.available_copies, 0) AS available_copies,

            COALESCE(
                (
                    SELECT COUNT(*)
                    FROM transactions bt
                    WHERE bt.book_id = b.book_id 
                      AND bt.status IN ('Issued', 'Returned', 'Overdue')
                ),
                0
            ) AS borrow_count,

            COALESCE(
                (
                    SELECT COUNT(*)
                    FROM transactions bt
                    WHERE bt.book_id = b.book_id 
                      AND bt.status IN ('Issued', 'Returned', 'Overdue')
                      AND bt.issue_date >= DATE_SUB(NOW(), INTERVAL 90 DAY)
                ),
                0
            ) AS recent_borrow_count,

            COALESCE(
                (
                    SELECT COUNT(*)
                    FROM reservations r
                    WHERE r.book_id = b.book_id
                      AND r.status = 'Pending'
                      AND r.reservation_date >= DATE_SUB(NOW(), INTERVAL ? DAY)
                ),
                0
            ) AS pending_reservations,

            COALESCE(
                (
                    SELECT COUNT(*)
                    FROM transactions bt
                    WHERE bt.book_id = b.book_id
                      AND bt.status IN ('Issued', 'Overdue')
                      AND bt.return_date IS NULL
                ),
                0
            ) AS active_loans

        FROM books b
        WHERE b.status = 'Active'
        ORDER BY borrow_count DESC
    `;

    getReservationExpiryDays((settingError, expiryDays) => {
        if (settingError) {
            return callback(settingError);
        }
        db.query(sql, [expiryDays], callback);
    });
};


/*
 * =========================================================
 * 4. MEMBER RISK DATA
 *
 * Calculates:
 * - count of UNPAID fines
 * - total UNPAID fine amount
 * - count of active OVERDUE loans
 * - count of active loans
 * =========================================================
 */

const getMemberRiskData = (callback) => {
    const sql = `
        SELECT 
            m.member_id,
            m.full_name,

            COALESCE(
                (
                    SELECT COUNT(*)
                    FROM fines f
                    INNER JOIN transactions bt
                        ON f.transaction_id = bt.transaction_id
                    WHERE bt.member_id = m.member_id
                      AND f.paid_status = 'Unpaid'
                ),
                0
            ) AS fine_count,

            COALESCE(
                (
                    SELECT SUM(f.fine_amount)
                    FROM fines f
                    INNER JOIN transactions bt
                        ON f.transaction_id = bt.transaction_id
                    WHERE bt.member_id = m.member_id
                      AND f.paid_status = 'Unpaid'
                ),
                0
            ) AS total_fines,

            COALESCE(
                (
                    SELECT COUNT(*)
                    FROM transactions bt
                    WHERE bt.member_id = m.member_id
                      AND bt.status IN ('Issued', 'Overdue')
                      AND bt.return_date IS NULL
                      AND bt.due_date < CURDATE()
                ),
                0
            ) AS overdue_count,

            COALESCE(
                (
                    SELECT COUNT(*)
                    FROM transactions bt
                    WHERE bt.member_id = m.member_id
                      AND bt.status IN ('Issued', 'Overdue')
                      AND bt.return_date IS NULL
                ),
                0
            ) AS active_loan_count

        FROM members m
        WHERE m.status = 'Active'
        ORDER BY total_fines DESC, overdue_count DESC
    `;

    db.query(sql, callback);
};


/*
 * =========================================================
 * 5. LIBRARY HEALTH DATA
 *
 * Returns aggregate operational metrics for health scoring.
 * =========================================================
 */

const getHealthScoreData = (callback) => {
    const sql = `
        SELECT
            (
                SELECT COUNT(*)
                FROM books
                WHERE status = 'Active'
            ) AS total_active_books,

            (
                SELECT COALESCE(SUM(total_copies), 0)
                FROM books
                WHERE status = 'Active'
            ) AS total_inventory_copies,

            (
                SELECT COUNT(*)
                FROM books
                WHERE available_copies = 0
                  AND status = 'Active'
            ) AS out_of_stock_books,

            (
                SELECT COUNT(*)
                FROM reservations
                WHERE status = 'Pending'
                  AND reservation_date >= DATE_SUB(NOW(), INTERVAL ? DAY)
            ) AS total_pending_reservations,

            (
                SELECT COUNT(*)
                FROM fines
                WHERE paid_status = 'Unpaid'
            ) AS unpaid_fines_count,

            (
                SELECT COALESCE(SUM(fine_amount), 0)
                FROM fines
                WHERE paid_status = 'Unpaid'
            ) AS unpaid_fines_amount,

            (
                SELECT COUNT(*)
                FROM transactions
                WHERE status IN ('Issued', 'Overdue')
                  AND return_date IS NULL
            ) AS total_active_loans,

            (
                SELECT COUNT(*)
                FROM transactions
                WHERE status IN ('Issued', 'Overdue')
                  AND return_date IS NULL
                  AND due_date < CURDATE()
            ) AS total_overdue_loans,

            (
                SELECT COUNT(*)
                FROM members
                WHERE status = 'Active'
            ) AS total_active_members
    `;

    getReservationExpiryDays((settingError, expiryDays) => {
        if (settingError) {
            return callback(settingError);
        }
        db.query(sql, [expiryDays], callback);
    });
};


module.exports = {
    getCategoryDemand,
    getAcquisitionSuggestions,
    getAcquisitionData,
    getMemberRiskData,
    getHealthScoreData
};
