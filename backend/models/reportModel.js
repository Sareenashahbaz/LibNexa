const db = require("../config/db");

const getBorrowedBooksReport = (callback) => {

    const query = `
        SELECT
            bt.transaction_id,
            m.member_id,
            m.full_name,
            b.book_id,
            b.title,
            bt.issue_date,
            bt.due_date,
            bt.return_date,
            bt.status
        FROM transactions bt
        INNER JOIN members m
            ON bt.member_id = m.member_id
        INNER JOIN books b
            ON bt.book_id = b.book_id
        WHERE bt.status IN ('Issued', 'Returned', 'Overdue')
        ORDER BY bt.issue_date DESC
    `;

    db.query(query, callback);
};
const getOverdueBooksReport = (callback) => {

    const query = `
        SELECT
            bt.transaction_id,
            m.member_id,
            m.full_name,
            b.book_id,
            b.title,
            bt.issue_date,
            bt.due_date,
            DATEDIFF(CURDATE(), bt.due_date) AS overdue_days
        FROM transactions bt
        INNER JOIN members m
            ON bt.member_id = m.member_id
        INNER JOIN books b
            ON bt.book_id = b.book_id
        WHERE bt.status IN ('Issued', 'Overdue')
          AND bt.return_date IS NULL
          AND bt.due_date < CURDATE()
        ORDER BY overdue_days DESC
  
        `;

    db.query(query, callback);
};
const getFineReport = (callback) => {

    const query = `
        SELECT
            f.fine_id,
            m.member_id,
            m.full_name,
            b.book_id,
            b.title,
            f.fine_amount,
            f.paid_status
        FROM fines f
        INNER JOIN transactions bt
            ON f.transaction_id = bt.transaction_id
        INNER JOIN members m
            ON bt.member_id = m.member_id
        INNER JOIN books b
            ON bt.book_id = b.book_id
        ORDER BY f.fine_amount DESC
    `;

    db.query(query, callback);
};
const getReservationReport = (callback) => {

    const query = `
        SELECT
            r.reservation_id,
            m.member_id,
            m.full_name,
            b.book_id,
            b.title,
            r.reservation_date,
            r.status
        FROM reservations r
        INNER JOIN members m
            ON r.member_id = m.member_id
        INNER JOIN books b
            ON r.book_id = b.book_id
        ORDER BY r.reservation_date DESC
    `;

    db.query(query, callback);
};
const getMemberActivityReport = (callback) => {

    const query = `
        SELECT
            m.member_id,
            m.full_name,

            COUNT(DISTINCT bt.transaction_id) AS total_books_borrowed,

            COUNT(DISTINCT r.reservation_id) AS total_reservations,

            IFNULL(SUM(DISTINCT f.fine_amount), 0) AS total_fines

        FROM members m

        LEFT JOIN transactions bt
            ON m.member_id = bt.member_id
            AND bt.status IN ('Issued', 'Returned', 'Overdue')

        LEFT JOIN reservations r
            ON m.member_id = r.member_id

        LEFT JOIN fines f
            ON bt.transaction_id = f.transaction_id

        GROUP BY m.member_id, m.full_name

        ORDER BY total_books_borrowed DESC
    `;

    db.query(query, callback);
};

module.exports = {
    getBorrowedBooksReport,
    getOverdueBooksReport,
    getFineReport,
    getReservationReport,
    getMemberActivityReport
};
