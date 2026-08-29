const db = require("../config/db");
const Recommendation = require("../models/recommendationModel");
const getMostBorrowedBooks = (callback) => {
    const sql = `
        SELECT
    b.book_id,
    b.title,
    b.author,
    b.category,
    COUNT(t.transaction_id) AS borrow_count
FROM books b
JOIN transactions t
    ON b.book_id = t.book_id
WHERE b.status = 'Active' AND t.status IN ('Issued', 'Returned', 'Overdue')
GROUP BY b.book_id
ORDER BY borrow_count DESC
LIMIT 10
    `;

    db.query(sql, callback);
};
const getPopularBooks = (callback) => {

    const sql = `
        SELECT
    b.book_id,
    b.title,
    b.author,
    b.category,
    b.available_copies,
    COUNT(t.transaction_id) AS borrow_count
FROM books b
JOIN transactions t
    ON b.book_id = t.book_id
WHERE b.status = 'Active' AND t.status IN ('Issued', 'Returned', 'Overdue')
GROUP BY b.book_id
ORDER BY borrow_count DESC
LIMIT 10
    `;

    db.query(sql, callback);
};
const getFavoriteCategory = (memberId, callback) => {

    const sql = `
        SELECT
            b.category,
            COUNT(*) AS total
        FROM transactions t
        JOIN books b
            ON t.book_id = b.book_id
        WHERE t.member_id = ? AND t.status IN ('Issued', 'Returned', 'Overdue')
        GROUP BY b.category
        ORDER BY total DESC
        LIMIT 1
    `;

    db.query(sql, [memberId], callback);
};


const getRecommendedBooks = (memberId, category, callback) => {

    const sql = `
        SELECT
            book_id,
            title,
            author,
            category,
            available_copies
        FROM books
        WHERE category = ?
        AND available_copies > 0
        AND status = 'Active'
        AND book_id NOT IN (
            SELECT book_id
            FROM transactions
            WHERE member_id = ? AND status IN ('Issued', 'Returned', 'Overdue')
        )
        LIMIT 10
    `;

    db.query(sql, [category, memberId], callback);
};
module.exports = {
    getMostBorrowedBooks,
    getPopularBooks,
    getFavoriteCategory,
    getRecommendedBooks
};
