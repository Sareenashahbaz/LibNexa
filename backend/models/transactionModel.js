const db = require('../config/db');

const query = (sql, params = []) => new Promise((resolve, reject) => {
    db.query(sql, params, (error, rows) => (error ? reject(error) : resolve(rows)));
});
const withTransaction = async (work) => {
    const connection = await new Promise((resolve, reject) => db.getConnection((error, client) => error ? reject(error) : resolve(client)));
    const transactionQuery = (sql, params = []) => new Promise((resolve, reject) => connection.query(sql, params, (error, rows) => error ? reject(error) : resolve(rows)));
    await new Promise((resolve, reject) => connection.beginTransaction(error => error ? reject(error) : resolve()));
    try {
        const result = await work(transactionQuery);
        await new Promise((resolve, reject) => connection.commit(error => error ? reject(error) : resolve()));
        return result;
    } catch (error) {
        await new Promise(resolve => connection.rollback(() => resolve()));
        throw error;
    } finally { connection.release(); }
};

const getMemberByUserId = userId => query('SELECT member_id, status FROM members WHERE user_id = ?', [userId]);
const getSettings = () => query("SELECT setting_key, setting_value FROM system_settings WHERE setting_key IN ('max_borrow_limit', 'loan_period_days', 'daily_fine_rate')");

const createBorrowRequest = async (userId, bookId, maxBorrowLimit) => withTransaction(async (query) => {
    const members = await query('SELECT member_id, status FROM members WHERE user_id = ? FOR UPDATE', [userId]);
    if (!members.length) throw Object.assign(new Error('Member profile not found'), { statusCode: 404 });
    if (members[0].status !== 'Active') throw Object.assign(new Error('Your membership is inactive.'), { statusCode: 400 });
    const books = await query('SELECT book_id, status, available_copies FROM books WHERE book_id = ? FOR UPDATE', [bookId]);
    if (!books.length) throw Object.assign(new Error('Book not found'), { statusCode: 404 });
    if (books[0].status !== 'Active') throw Object.assign(new Error('This book has been removed from circulation and cannot be requested.'), { statusCode: 400 });
    const reservations = await query("SELECT reservation_id FROM reservations WHERE book_id = ? AND status = 'Pending' LIMIT 1 FOR UPDATE", [bookId]);
    if (reservations.length) throw Object.assign(new Error('This book has an active reservation and cannot be requested at this time.'), { statusCode: 400 });
    const claims = await query("SELECT COUNT(*) AS count FROM transactions WHERE book_id = ? AND status = 'Pending'", [bookId]);
    if (Number(books[0].available_copies) - Number(claims[0].count) <= 0) throw Object.assign(new Error('Book is not currently available for another borrow request.'), { statusCode: 400 });
    const active = await query("SELECT COUNT(*) AS count FROM transactions WHERE member_id = ? AND status IN ('Pending', 'Issued', 'Overdue')", [members[0].member_id]);
    if (Number(active[0].count) >= maxBorrowLimit) throw Object.assign(new Error(`This member has reached the ${maxBorrowLimit}-book borrowing limit.`), { statusCode: 400 });
    const duplicate = await query("SELECT transaction_id FROM transactions WHERE member_id = ? AND book_id = ? AND status IN ('Pending', 'Issued', 'Overdue') LIMIT 1", [members[0].member_id, bookId]);
    if (duplicate.length) throw Object.assign(new Error('You already have an active request or loan for this book.'), { statusCode: 409 });
    const result = await query("INSERT INTO transactions (member_id, book_id, status, requested_at) VALUES (?, ?, 'Pending', CURRENT_TIMESTAMP)", [members[0].member_id, bookId]);
    return { transactionId: result.insertId };
});

const issuePendingRequest = async (transactionId, loanPeriodDays) => withTransaction(async (query) => {
    const rows = await query(`SELECT t.transaction_id, t.status, t.book_id, b.status AS book_status FROM transactions t JOIN books b ON b.book_id = t.book_id WHERE t.transaction_id = ? FOR UPDATE`, [transactionId]);
    if (!rows.length) throw Object.assign(new Error('Transaction not found'), { statusCode: 404 });
    if (rows[0].status !== 'Pending') throw Object.assign(new Error('Only a pending borrow request can be issued.'), { statusCode: 400 });
    const reservations = await query("SELECT reservation_id FROM reservations WHERE book_id = ? AND status = 'Pending' LIMIT 1 FOR UPDATE", [rows[0].book_id]);
    if (reservations.length) throw Object.assign(new Error('This book has an active reservation and cannot be issued from this request.'), { statusCode: 400 });
    if (rows[0].book_status !== 'Active') throw Object.assign(new Error('This book is no longer in circulation.'), { statusCode: 400 });
    const copies = await query('UPDATE books SET available_copies = available_copies - 1 WHERE book_id = ? AND available_copies > 0', [rows[0].book_id]);
    if (!copies.affectedRows) throw Object.assign(new Error('Book is not available for issue.'), { statusCode: 400 });
    await query("UPDATE transactions SET status = 'Issued', issue_date = CURDATE(), due_date = DATE_ADD(CURDATE(), INTERVAL ? DAY) WHERE transaction_id = ? AND status = 'Pending'", [loanPeriodDays, transactionId]);
});

const returnIssuedBook = async (transactionId, dailyFineRate) => withTransaction(async (query) => {
    const rows = await query(`SELECT t.transaction_id, t.status, t.book_id, t.due_date FROM transactions t JOIN books b ON b.book_id = t.book_id WHERE t.transaction_id = ? FOR UPDATE`, [transactionId]);
    if (!rows.length) throw Object.assign(new Error('Transaction not found'), { statusCode: 404 });
    if (!['Issued', 'Overdue'].includes(rows[0].status) || !rows[0].due_date) throw Object.assign(new Error('Only an issued book can be returned.'), { statusCode: 400 });
    const late = await query('SELECT GREATEST(DATEDIFF(CURDATE(), ?), 0) AS overdue_days', [rows[0].due_date]);
    const fineAmount = Number(late[0].overdue_days) * dailyFineRate;
    if (fineAmount > 0) await query("INSERT INTO fines (transaction_id, fine_amount, paid_status) VALUES (?, ?, 'Unpaid')", [transactionId, fineAmount]);
    await query("UPDATE transactions SET status = 'Returned', return_date = CURDATE() WHERE transaction_id = ? AND status IN ('Issued', 'Overdue')", [transactionId]);
    await query('UPDATE books SET available_copies = available_copies + 1 WHERE book_id = ?', [rows[0].book_id]);
    return { fineAmount };
});

const getAllTransactions = () => query(`SELECT t.transaction_id, m.full_name, b.title, t.issue_date, t.due_date, t.return_date, t.requested_at, t.status FROM transactions t JOIN members m ON t.member_id = m.member_id JOIN books b ON t.book_id = b.book_id ORDER BY COALESCE(t.requested_at, t.issue_date) DESC, t.transaction_id DESC`);
const getRecentTransactions = () => query(`SELECT t.transaction_id, m.full_name, b.title, t.issue_date, t.due_date, t.return_date, t.requested_at, t.status FROM transactions t JOIN members m ON t.member_id = m.member_id JOIN books b ON t.book_id = b.book_id WHERE t.status IN ('Issued', 'Returned', 'Overdue') ORDER BY t.transaction_id DESC LIMIT 5`);
const getIssuedTransactionsByMember = userId => query(`SELECT t.transaction_id, b.book_id, b.title, b.author, b.category, b.cover_image, t.issue_date, t.due_date, t.return_date, t.status, CASE WHEN t.due_date < CURDATE() THEN 1 ELSE 0 END AS is_overdue, GREATEST(DATEDIFF(CURDATE(), t.due_date), 0) AS overdue_days, er.extension_request_id, er.status AS extension_status, er.requested_due_date, er.reviewer_reason FROM transactions t JOIN members m ON t.member_id = m.member_id JOIN books b ON t.book_id = b.book_id LEFT JOIN extension_requests er ON er.extension_request_id = (SELECT e.extension_request_id FROM extension_requests e WHERE e.transaction_id = t.transaction_id ORDER BY e.requested_at DESC, e.extension_request_id DESC LIMIT 1) WHERE m.user_id = ? AND t.status IN ('Issued', 'Overdue') AND t.return_date IS NULL ORDER BY t.issue_date DESC`, [userId]);

module.exports = { query, withTransaction, getMemberByUserId, getSettings, createBorrowRequest, issuePendingRequest, returnIssuedBook, getAllTransactions, getRecentTransactions, getIssuedTransactionsByMember };
