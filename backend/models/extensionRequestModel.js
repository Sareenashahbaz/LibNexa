const transactions = require('./transactionModel');

const createForMember = async (userId, transactionId, requestedDueDate, requestMessage) => transactions.withTransaction(async (query) => {
    const rows = await query(`SELECT t.transaction_id, t.book_id, DATE_FORMAT(t.due_date, '%Y-%m-%d') AS due_date, t.status FROM transactions t JOIN members m ON m.member_id = t.member_id WHERE t.transaction_id = ? AND m.user_id = ? FOR UPDATE`, [transactionId, userId]);
    if (!rows.length) throw Object.assign(new Error('Issued transaction not found.'), { statusCode: 404 });
    const loan = rows[0];
    if (loan.status !== 'Issued' || !loan.due_date) throw Object.assign(new Error('Only an active issued book can be extended.'), { statusCode: 400 });
    if (String(requestedDueDate) <= String(loan.due_date).slice(0, 10)) throw Object.assign(new Error('Requested due date must be later than the current due date.'), { statusCode: 400 });
    const reservations = await query("SELECT reservation_id FROM reservations WHERE book_id = ? AND status = 'Pending' LIMIT 1 FOR UPDATE", [loan.book_id]);
    if (reservations.length) throw Object.assign(new Error('This book has an active reservation and cannot currently be extended.'), { statusCode: 400 });
    const duplicate = await query("SELECT extension_request_id FROM extension_requests WHERE transaction_id = ? AND status = 'Pending' LIMIT 1 FOR UPDATE", [transactionId]);
    if (duplicate.length) throw Object.assign(new Error('An extension request is already pending for this book.'), { statusCode: 409 });
    const result = await query("INSERT INTO extension_requests (transaction_id, requested_due_date, request_message) VALUES (?, ?, ?)", [transactionId, requestedDueDate, requestMessage || null]);
    return result.insertId;
});

const getForMember = userId => transactions.query(`SELECT e.extension_request_id, e.transaction_id, e.requested_due_date, e.status, e.request_message, e.reviewer_reason, e.requested_at, e.reviewed_at, b.title FROM extension_requests e JOIN transactions t ON t.transaction_id = e.transaction_id JOIN members m ON m.member_id = t.member_id JOIN books b ON b.book_id = t.book_id WHERE m.user_id = ? ORDER BY e.requested_at DESC`, [userId]);
const getPending = () => transactions.query(`SELECT e.extension_request_id, e.transaction_id, e.requested_due_date, e.request_message, e.requested_at, m.full_name, b.title, t.due_date FROM extension_requests e JOIN transactions t ON t.transaction_id = e.transaction_id JOIN members m ON m.member_id = t.member_id JOIN books b ON b.book_id = t.book_id WHERE e.status = 'Pending' ORDER BY e.requested_at ASC`);

const review = async (requestId, reviewerId, approved, reviewerReason) => transactions.withTransaction(async (query) => {
    const rows = await query(`SELECT e.extension_request_id, DATE_FORMAT(e.requested_due_date, '%Y-%m-%d') AS requested_due_date, e.status AS request_status, t.transaction_id, t.book_id, t.status AS transaction_status, t.return_date, DATE_FORMAT(t.due_date, '%Y-%m-%d') AS due_date FROM extension_requests e JOIN transactions t ON t.transaction_id = e.transaction_id WHERE e.extension_request_id = ? FOR UPDATE`, [requestId]);
    if (!rows.length) throw Object.assign(new Error('Extension request not found.'), { statusCode: 404 });
    const request = rows[0];
    if (request.request_status !== 'Pending') throw Object.assign(new Error('This extension request has already been reviewed.'), { statusCode: 400 });
    if (request.transaction_status !== 'Issued' || request.return_date) throw Object.assign(new Error('This loan is no longer active and cannot be extended.'), { statusCode: 400 });
    if (approved && String(request.requested_due_date) <= String(request.due_date).slice(0, 10)) throw Object.assign(new Error('Requested due date is no longer valid.'), { statusCode: 400 });
    if (approved) {
        const reservations = await query("SELECT reservation_id FROM reservations WHERE book_id = ? AND status = 'Pending' LIMIT 1 FOR UPDATE", [request.book_id]);
        if (reservations.length) throw Object.assign(new Error('This book has an active reservation and cannot currently be extended.'), { statusCode: 400 });
    }
    if (approved) await query('UPDATE transactions SET due_date = ? WHERE transaction_id = ?', [request.requested_due_date, request.transaction_id]);
    await query("UPDATE extension_requests SET status = ?, reviewer_reason = ?, reviewed_by = ?, reviewed_at = CURRENT_TIMESTAMP WHERE extension_request_id = ?", [approved ? 'Approved' : 'Rejected', reviewerReason || null, reviewerId, requestId]);
});

module.exports = { createForMember, getForMember, getPending, review };
