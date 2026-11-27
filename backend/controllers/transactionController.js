const transactions = require('../models/transactionModel');

const fail = (res, error, fallback) => {
    console.error(fallback, error);
    return res.status(error.statusCode || 500).json({ message: error.statusCode ? error.message : fallback });
};

const settingsObject = rows => rows.reduce((all, row) => ({ ...all, [row.setting_key]: Number(row.setting_value) }), {});

const requestBook = async (req, res) => {
    const bookId = Number(req.body.book_id);
    const reservationId = req.body.reservation_id !== undefined && req.body.reservation_id !== null ? Number(req.body.reservation_id) : null;
    if (!Number.isInteger(bookId) || bookId < 1) return res.status(400).json({ message: 'A valid book ID is required.' });
    if (reservationId !== null && (!Number.isInteger(reservationId) || reservationId < 1)) return res.status(400).json({ message: 'A valid reservation ID is required when provided.' });
    try {
        const settings = settingsObject(await transactions.getSettings());
        if (!Number.isInteger(settings.max_borrow_limit) || settings.max_borrow_limit < 1) throw new Error('Library loan settings are invalid. Please contact an administrator.');
        const result = await transactions.createBorrowRequest(req.user.user_id, bookId, settings.max_borrow_limit, reservationId);
        res.status(201).json({ message: 'Borrow request submitted successfully. Please collect the book from the library after it has been issued by a librarian.', transaction_id: result.transactionId, status: 'Pending' });
    } catch (error) { fail(res, error, 'Unable to submit borrow request.'); }
};

const issueBook = async (req, res) => {
    const transactionId = Number(req.params.id);
    if (!Number.isInteger(transactionId) || transactionId < 1) return res.status(400).json({ message: 'A valid transaction ID is required.' });
    try {
        const settings = settingsObject(await transactions.getSettings());
        if (!Number.isInteger(settings.loan_period_days) || settings.loan_period_days < 1) throw new Error('Library loan settings are invalid. Please contact an administrator.');
        await transactions.issuePendingRequest(transactionId, settings.loan_period_days);
        res.status(200).json({ message: 'Book issued successfully.', transaction_id: transactionId, status: 'Issued' });
    } catch (error) { fail(res, error, 'Unable to issue book.'); }
};

const returnBook = async (req, res) => {
    const transactionId = Number(req.params.id);
    if (!Number.isInteger(transactionId) || transactionId < 1) return res.status(400).json({ message: 'A valid transaction ID is required.' });
    try {
        const settings = settingsObject(await transactions.getSettings());
        if (!Number.isFinite(settings.daily_fine_rate) || settings.daily_fine_rate < 0) throw new Error('Library fine settings are invalid. Please contact an administrator.');
        const result = await transactions.returnIssuedBook(transactionId, settings.daily_fine_rate);
        await transactions.cancelReturnRequest(transactionId);
        res.status(200).json({ message: 'Book returned successfully.', fine_amount: result.fineAmount });
    } catch (error) { fail(res, error, 'Unable to return book.'); }
};

const requestReturn = async (req, res) => {
    const transactionId = Number(req.params.id);
    if (!Number.isInteger(transactionId) || transactionId < 1) return res.status(400).json({ message: 'A valid transaction ID is required.' });
    try {
        await transactions.requestReturn(req.user.user_id, transactionId);
        res.status(200).json({ message: 'Return request submitted successfully.' });
    } catch (error) { fail(res, error, 'Unable to request return.'); }
};

const cancelReturnRequest = async (req, res) => {
    const transactionId = Number(req.params.id);
    if (!Number.isInteger(transactionId) || transactionId < 1) return res.status(400).json({ message: 'A valid transaction ID is required.' });
    try {
        await transactions.cancelReturnRequest(transactionId);
        res.status(200).json({ message: 'Return request cancelled successfully.' });
    } catch (error) { fail(res, error, 'Unable to cancel return request.'); }
};

const directIssueBook = async (req, res) => {
    const memberId = Number(req.body.member_id);
    const bookId = Number(req.body.book_id);
    if (!Number.isInteger(memberId) || memberId < 1) return res.status(400).json({ message: 'A valid member ID is required.' });
    if (!Number.isInteger(bookId) || bookId < 1) return res.status(400).json({ message: 'A valid book ID is required.' });
    try {
        const settings = settingsObject(await transactions.getSettings());
        if (!Number.isInteger(settings.max_borrow_limit) || settings.max_borrow_limit < 1 ||
            !Number.isInteger(settings.loan_period_days) || settings.loan_period_days < 1) {
            throw new Error('Library circulation settings are invalid. Please contact an administrator.');
        }
        const result = await transactions.directIssueBook(memberId, bookId, settings.max_borrow_limit, settings.loan_period_days);
        res.status(201).json({ message: 'Book successfully issued.', transaction_id: result.transactionId, status: 'Issued' });
    } catch (error) { fail(res, error, 'Unable to issue book.'); }
};

const getAllTransactions = async (req, res) => {
    try { res.status(200).json(await transactions.getAllTransactions()); }
    catch (error) { fail(res, error, 'Unable to fetch transactions.'); }
};
const getRecentTransactions = async (req, res) => {
    try { const rows = await transactions.getRecentTransactions(); res.status(200).json({ message: 'Recent transactions retrieved successfully', count: rows.length, transactions: rows }); }
    catch (error) { fail(res, error, 'Unable to fetch recent transactions.'); }
};
const getMemberTransactions = async (req, res) => {
    try { res.status(200).json(await transactions.getIssuedTransactionsByMember(req.user.user_id)); }
    catch (error) { fail(res, error, 'Unable to fetch borrowed books.'); }
};

module.exports = { requestBook, issueBook, directIssueBook, returnBook, requestReturn, cancelReturnRequest, getAllTransactions, getRecentTransactions, getMemberTransactions };

