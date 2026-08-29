const db = require("../config/db");

const getDashboardStats = (callback) => {

    const query = `
        SELECT
            (SELECT COUNT(*) FROM books WHERE status = 'Active') AS total_books,

            (SELECT COUNT(*) FROM members
             WHERE status = 'Active') AS total_members,

            (SELECT COUNT(*) FROM transactions
             WHERE status = 'Issued' AND book_id IN (SELECT book_id FROM books WHERE status = 'Active')) AS active_loans,

            (SELECT COUNT(*) FROM transactions
             WHERE status = 'Overdue') AS overdue_books,

            (SELECT COUNT(*) FROM reservations
             WHERE status = 'Pending') AS reserved_books,

            (SELECT IFNULL(SUM(fine_amount),0)
             FROM fines) AS total_fines
    `;

    db.query(query, callback);
};
const getPopularBooks = (callback) => {

    const query = `
        SELECT
            b.book_id,
            b.title,
            b.author,
            COUNT(bt.transaction_id) AS borrow_count
        FROM books b
        JOIN transactions bt
            ON b.book_id = bt.book_id
        WHERE b.status = 'Active' AND bt.status IN ('Issued', 'Returned', 'Overdue')
        GROUP BY b.book_id, b.title, b.author
        ORDER BY borrow_count DESC
        LIMIT 5
    `;

    db.query(query, callback);
};
const getBorrowTrends = (callback) => {

    const query = `
        SELECT
            DATE_FORMAT(issue_date, '%Y-%m') AS month,
            COUNT(*) AS total_borrows
        FROM transactions
        WHERE status IN ('Issued', 'Returned', 'Overdue')
        GROUP BY DATE_FORMAT(issue_date, '%Y-%m')
        ORDER BY month ASC
    `;

    db.query(query, callback);
};
const getCategoryDistribution = (callback) => {

    const query = `
        SELECT
            category,
            COUNT(*) AS total_books
        FROM books
        WHERE status = 'Active'
        GROUP BY category
        ORDER BY total_books DESC
    `;

    db.query(query, callback);
};
module.exports = {
    getDashboardStats,
    getPopularBooks,
    getBorrowTrends,
    getCategoryDistribution
};
