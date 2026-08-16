const db = require('../config/db');

const getMemberById = (memberId, callback) => {
    const sql = `
        SELECT *
        FROM members
        WHERE member_id = ?
    `;

    db.query(sql, [memberId], callback);
};
const countActiveLoansByMember = (memberId, callback) => {
    const sql = `
        SELECT COUNT(*) AS active_loans
        FROM transactions
        WHERE member_id = ? AND status IN ('Issued', 'Overdue')
    `;
    db.query(sql, [memberId], callback);
};
const getBookById = (bookId, callback) => {
    const sql = `
        SELECT *
        FROM books
        WHERE book_id = ?
    `;

    db.query(sql, [bookId], callback);
};
const checkBookAvailability = (bookId, callback) => {
    const sql = `
        SELECT available_copies
        FROM books
        WHERE book_id = ?
    `;

    db.query(sql, [bookId], callback);
};
const issueBook = (memberId, bookId, dueDate, callback) => {
    const sql = `
        INSERT INTO transactions
        (
            member_id,
            book_id,
            issue_date,
            due_date,
            status
        )
        VALUES
        (
            ?,
            ?,
            CURDATE(),
            ?,
            'Issued'
        )
    `;

    db.query(sql, [memberId, bookId, dueDate], callback);
};
const decreaseAvailableCopies = (bookId, callback) => {
    const sql = `
        UPDATE books
        SET available_copies = available_copies - 1
        WHERE book_id = ?
    `;

    db.query(sql, [bookId], callback);
};
const getAllTransactions = (callback) => {

    const sql = `
        SELECT
            bt.transaction_id,
            m.full_name,
            b.title,
            bt.issue_date,
            bt.due_date,
            bt.return_date,
            bt.status
        FROM transactions bt
        JOIN members m
        ON bt.member_id = m.member_id
        JOIN books b
        ON bt.book_id = b.book_id
    `;

    db.query(sql, callback);
};
const getRecentTransactions = (callback) => {

    const sql = `
        SELECT
            bt.transaction_id,
            m.full_name,
            b.title,
            bt.issue_date,
            bt.due_date,
            bt.return_date,
            bt.status
        FROM transactions bt
        JOIN members m
            ON bt.member_id = m.member_id
        JOIN books b
            ON bt.book_id = b.book_id
        ORDER BY bt.transaction_id DESC
        LIMIT 5
    `;

    db.query(sql, callback);
};
const getTransactionById = (transactionId, callback) => {

    const sql = `
        SELECT *
        FROM transactions
        WHERE transaction_id = ?
    `;

    db.query(sql, [transactionId], callback);
};
const updateReturnBook = (transactionId, callback) => {

    const sql = `
        UPDATE transactions
        SET
            return_date = CURDATE(),
            status = 'Returned'
        WHERE transaction_id = ?
    `;

    db.query(sql, [transactionId], callback);
};
const increaseAvailableCopies = (bookId, callback) => {

    const sql = `
        UPDATE books
        SET available_copies = available_copies + 1
        WHERE book_id = ?
    `;

    db.query(sql, [bookId], callback);
};
const getTransactionDetails = (transactionId, callback) => {
    const sql = `
        SELECT
            m.full_name,
            m.email,
            b.title
        FROM transactions bt
        JOIN members m
            ON bt.member_id = m.member_id
        JOIN books b
            ON bt.book_id = b.book_id
        WHERE bt.transaction_id = ?
    `;

    db.query(sql, [transactionId], callback);
};
const getBooksDueTomorrow = (callback) => {

    const sql = `
        SELECT
            bt.transaction_id,
            m.full_name,
            m.email,
            b.title,
            bt.due_date
        FROM transactions bt
        JOIN members m
            ON bt.member_id = m.member_id
        JOIN books b
            ON bt.book_id = b.book_id
        WHERE bt.status = 'Issued'
        AND bt.due_date = DATE_ADD(CURDATE(), INTERVAL 1 DAY)
    `;

    db.query(sql, callback);
};
  const getTransactionsByMember = (memberId, callback) => {

    const sql = `
        SELECT
            bt.transaction_id,

            m.full_name,

            b.book_id,
            b.title,
            b.author,
            b.category,
            b.cover_image,

            bt.issue_date,
            bt.due_date,
            bt.return_date,
            bt.status

        FROM transactions bt

        JOIN members m
            ON bt.member_id = m.member_id

        JOIN books b
            ON bt.book_id = b.book_id

        WHERE bt.member_id = ?

        ORDER BY bt.issue_date DESC
    `;

    db.query(
        sql,
        [memberId],
        callback
    );

};
const getMemberByUserId = (user_id, callback) => {

    const sql = `
        SELECT member_id
        FROM members
        WHERE user_id = ?
    `;

    db.query(
        sql,
        [user_id],
        callback
    );
};

module.exports = {
    getMemberById,
    countActiveLoansByMember,
    getBookById,
    checkBookAvailability,
    issueBook,
    decreaseAvailableCopies,
    getAllTransactions,
    getTransactionById,
    updateReturnBook,
    increaseAvailableCopies,
    getTransactionDetails,
    getBooksDueTomorrow,
    getTransactionsByMember,
    getMemberByUserId,
    getRecentTransactions
};
