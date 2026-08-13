const db = require('../config/db');

const getCategoryDemand = (callback) => {

    const sql = `
        SELECT
            b.category,
            COUNT(bt.transaction_id) AS borrow_count
        FROM transactions bt
        JOIN books b
            ON bt.book_id = b.book_id
        GROUP BY b.category
        ORDER BY borrow_count DESC
    `;

    db.query(sql, callback);
};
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
        GROUP BY b.book_id
        HAVING borrow_count >= 2
            
        ORDER BY borrow_count DESC
    `;

    db.query(sql, callback);
};
const getAcquisitionData = (callback) => {

    const sql = `
        SELECT
            b.book_id,
            b.title,
            b.category,
            b.available_copies,

            COUNT(DISTINCT bt.transaction_id) AS borrow_count,

            COUNT(DISTINCT CASE
                WHEN r.status = 'Pending'
                THEN r.reservation_id
            END) AS pending_reservations

        FROM books b
    
        LEFT JOIN transactions bt
            ON b.book_id = bt.book_id

        LEFT JOIN reservations r
            ON b.book_id = r.book_id
        WHERE b.status = 'Active'
        GROUP BY
            b.book_id,
            b.title,
            b.category,
            b.available_copies

        ORDER BY borrow_count DESC
    `;

    db.query(sql, callback);
};
const getRiskMembers = (callback) => {

    const sql = `
        SELECT
            m.member_id,
            m.full_name,

            COUNT(bt.transaction_id) AS overdue_count

        FROM transactions bt

        JOIN members m
            ON bt.member_id = m.member_id

        WHERE bt.status = 'Overdue'

        GROUP BY
            m.member_id,
            m.full_name

        ORDER BY overdue_count DESC
    `;

    db.query(sql, callback);
};
const getMemberRiskData = (callback) => {

    const sql = `
        SELECT
            m.member_id,
            m.full_name,

            COUNT(f.fine_id) AS fine_count,

            COALESCE(
                SUM(f.fine_amount),
                0
            ) AS total_fines

        FROM members m

        LEFT JOIN transactions bt
            ON m.member_id = bt.member_id

        LEFT JOIN fines f
            ON bt.transaction_id = f.transaction_id

        GROUP BY
            m.member_id,
            m.full_name

        ORDER BY total_fines DESC
    `;

    db.query(sql, callback);
};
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
                SELECT COALESCE(SUM(fine_amount),0)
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
    getRiskMembers,
    getMemberRiskData,
    getHealthScoreData
};
