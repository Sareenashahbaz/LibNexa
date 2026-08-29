const db = require("../config/db");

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
            b.available_copies,
            COUNT(bt.transaction_id) AS borrow_count
        FROM books b
        LEFT JOIN transactions bt
            ON b.book_id = bt.book_id
        WHERE b.status = 'Active'
        GROUP BY
            b.book_id,
            b.title,
            b.category,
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
 * - borrow count
 * - available copies
 * - pending reservations
 *
 * Subqueries are used so transactions and reservations
 * cannot multiply each other's rows.
 * =========================================================
 */

const getAcquisitionData = (callback) => {
    const sql = `
        SELECT
            b.book_id,
            b.title,
            b.category,
            b.available_copies,

            COALESCE(
                (
                    SELECT COUNT(*)
                    FROM transactions bt
                    WHERE bt.book_id = b.book_id AND bt.status IN ('Issued', 'Returned', 'Overdue')
                ),
                0
            ) AS borrow_count,

            COALESCE(
                (
                    SELECT COUNT(*)
                    FROM reservations r
                    WHERE r.book_id = b.book_id
                    AND r.status = 'Pending'
                ),
                0
            ) AS pending_reservations

        FROM books b

        WHERE b.status = 'Active'

        ORDER BY borrow_count DESC
    `;

    db.query(sql, callback);
};


/*
 * =========================================================
 * 4. MEMBER RISK DATA
 *
 * Calculates:
 * - number of fines
 * - total fine amount
 *
 * Members without fines are also returned.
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
            ) AS total_fines

        FROM members m

        ORDER BY total_fines DESC
    `;

    db.query(sql, callback);
};


/*
 * =========================================================
 * 5. LIBRARY HEALTH DATA
 *
 * Returns the raw operational metrics required by the
 * Intelligence Controller.
 * =========================================================
 */

const getHealthScoreData = (callback) => {
    const sql = `
        SELECT

            (
                SELECT COUNT(*)
                FROM reservations
                WHERE status = 'Pending'
            ) AS total_pending_reservations,

            (
                SELECT COUNT(*)
                FROM fines
                WHERE paid_status = 'Unpaid'
            ) AS unpaid_fines_count,

            (
                SELECT COALESCE(
                    SUM(fine_amount),
                    0
                )
                FROM fines
                WHERE paid_status = 'Unpaid'
            ) AS unpaid_fines_amount,

            (
                SELECT COUNT(*)
                FROM books
                WHERE available_copies = 0
                AND status = 'Active'
            ) AS out_of_stock_books
    `;

    db.query(sql, callback);
};


module.exports = {
    getCategoryDemand,
    getAcquisitionSuggestions,
    getAcquisitionData,
    getMemberRiskData,
    getHealthScoreData
};
