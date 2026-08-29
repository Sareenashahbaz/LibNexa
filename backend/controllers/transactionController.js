const transactions = require('../models/transactionModel');

const fail = (res, error, fallback) => {
    console.error(fallback, error);
    return res.status(error.statusCode || 500).json({ message: error.statusCode ? error.message : fallback });
};

const settingsObject = rows => rows.reduce((all, row) => ({ ...all, [row.setting_key]: Number(row.setting_value) }), {});

const requestBook = async (req, res) => {
    const bookId = Number(req.body.book_id);
    if (!Number.isInteger(bookId) || bookId < 1) return res.status(400).json({ message: 'A valid book ID is required.' });
    try {
        const settings = settingsObject(await transactions.getSettings());
        if (!Number.isInteger(settings.max_borrow_limit) || settings.max_borrow_limit < 1) throw new Error('Library loan settings are invalid. Please contact an administrator.');
        const result = await transactions.createBorrowRequest(req.user.user_id, bookId, settings.max_borrow_limit);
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
        res.status(200).json({ message: 'Book returned successfully.', fine_amount: result.fineAmount });
    } catch (error) { fail(res, error, 'Unable to return book.'); }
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

module.exports = { requestBook, issueBook, returnBook, getAllTransactions, getRecentTransactions, getMemberTransactions };
