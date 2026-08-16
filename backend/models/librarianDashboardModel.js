const db = require("../config/db");

const getDashboardStats = (callback) => {
    const query = `
        SELECT
            (SELECT COUNT(*)
             FROM books
             WHERE status = 'Active') AS total_books,

            (SELECT COUNT(*)
             FROM members
             WHERE status = 'Active') AS total_members,

            (SELECT COUNT(*)
             FROM transactions
             WHERE status = 'Issued'
             AND book_id IN (
                 SELECT book_id
                 FROM books
                 WHERE status = 'Active'
             )) AS active_loans,

            (SELECT COUNT(*)
             FROM transactions
             WHERE status = 'Overdue') AS overdue_books,

            (SELECT COUNT(*)
             FROM reservations
             WHERE status = 'Pending') AS pending_reservations,

            (SELECT IFNULL(SUM(fine_amount), 0)
             FROM fines) AS total_fines
    `;

    db.query(query, callback);
};

module.exports = {
    getDashboardStats
};