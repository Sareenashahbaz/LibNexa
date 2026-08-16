const transactionModel = require('../models/transactionModel');
const Fine = require('../models/fineModel');
const { sendEmail } = require('../services/emailService');
const issueBook = (req, res) => {
    const { member_id, book_id } = req.body;
    const maxBorrowLimit = Number(req.systemSettings?.max_borrow_limit || 5);
    const loanPeriodDays = Number(req.systemSettings?.loan_period_days || 14);

    if (!Number.isInteger(maxBorrowLimit) || maxBorrowLimit < 1 || !Number.isInteger(loanPeriodDays) || loanPeriodDays < 1) {
        return res.status(500).json({ message: 'Library loan settings are invalid. Please contact an administrator.' });
    }

    transactionModel.getMemberById(member_id, (err, member) => {
        if (err) {
            return res.status(500).json({
                message: "Database error",
                error: err
            });
        }

        if (member.length === 0) {
            return res.status(404).json({
                message: "Member not found"
            });
        }

        transactionModel.countActiveLoansByMember(member_id, (err, loanRows) => {
            if (err) {
                return res.status(500).json({ message: 'Database error', error: err });
            }

            if (loanRows[0].active_loans >= maxBorrowLimit) {
                return res.status(400).json({
                    message: `This member has reached the ${maxBorrowLimit}-book borrowing limit.`
                });
            }

        transactionModel.getBookById(book_id, (err, book) => {
            if (err) {
                return res.status(500).json({
                    message: "Database error",
                    error: err
                });
            }

            if (book.length === 0) {
                return res.status(404).json({
                    message: "Book not found"
                });
            }
             if (book[0].status === "Inactive") {
    return res.status(400).json({
        message: "This book has been removed from circulation and cannot be issued."
    });
}
            transactionModel.checkBookAvailability(book_id, (err, availability) => {
                if (err) {
                    return res.status(500).json({
                        message: "Database error",
                        error: err
                    });
                }

                if (availability[0].available_copies <= 0) {
                    return res.status(400).json({
                        message: "Book is not available"
                    });
                }

                const dueDate = new Date();
                dueDate.setDate(dueDate.getDate() + loanPeriodDays);

                transactionModel.issueBook(
                    member_id,
                    book_id,
                    dueDate.toISOString().slice(0, 10),
                    (err, result) => {
                        if (err) {
                            return res.status(500).json({
                                message: "Transaction creation failed",
                                error: err
                            });
                        }

                        transactionModel.decreaseAvailableCopies(book_id, (err, updateResult) => {
                            if (err) {
                                return res.status(500).json({
                                    message: "Failed to update book availability",
                                    error: err
                                });
                            }

                            res.json({
                                message: "Book issued successfully",
                                transaction_id: result.insertId
                            });
                        });
                    }
                );
            });
        });
        });
    });
};
const getAllTransactions = (req, res) => {

    transactionModel.getAllTransactions((err, transactions) => {

        if (err) {
            return res.status(500).json({
                message: "Database error",
                error: err
            });
        }

        res.json(transactions);

    });

};
const getRecentTransactions = (req, res) => {

    transactionModel.getRecentTransactions((err, transactions) => {

        if (err) {
            return res.status(500).json({
                message: "Error fetching recent transactions",
                error: err
            });
        }

        res.status(200).json({
            message: "Recent transactions retrieved successfully",
            count: transactions.length,
            transactions
        });

    });

};
const returnBook = (req, res) => {

    const transactionId = req.params.id;

    transactionModel.getTransactionById(
        transactionId,
        (err, transaction) => {

            if (err) {
                return res.status(500).json({
                    message: "Database error",
                    error: err
                });
            }

            if (transaction.length === 0) {
                return res.status(404).json({
                    message: "Transaction not found"
                });
            }
const dueDate = new Date(transaction[0].due_date);
const today = new Date();

const timeDifference = today - dueDate;

const overdueDays = Math.floor(
    timeDifference / (1000 * 60 * 60 * 24)
);

const Settings = require('../models/settingsModel');

Settings.getSettingByKey('daily_fine_rate', (err, settingRows) => {
    const dailyFineRate = (settingRows && settingRows.length > 0 && !isNaN(settingRows[0].setting_value)) 
        ? parseFloat(settingRows[0].setting_value) 
        : 50;

    const fineAmount = overdueDays > 0
        ? overdueDays * dailyFineRate
        : 0;
if (fineAmount > 0) {

    Fine.createFine(
        transactionId,
        fineAmount,
        (err, result) => {

            if (err) {
                console.log("Fine creation failed", err);
            } else {

                console.log("Fine created successfully");

                transactionModel.getTransactionDetails(
                    transactionId,
                    async (err, details) => {

        console.log("Error:", err);
        console.log("Details:", details);
                        if (!err && details.length > 0) {

                            const member = details[0];

                            Settings.getSettingByKey('email_fine_alerts', async (settingsError, settingsRows) => {
                                if (settingsError) {
                                    console.error('Unable to read fine-email preference:', settingsError);
                                    return;
                                }

                                if (settingsRows[0]?.setting_value === 'false') return;

                                await sendEmail(
                                    member.email,
                                    'Library Fine Notification',
                                    `Hello ${member.full_name},

A fine has been generated on your account.

Book: ${member.title}
Fine Amount: Rs. ${fineAmount}

Please clear the fine at your earliest convenience.`
                                );

                                console.log('Fine notification email sent');
                            });
                        }
                    }
                );
            }

        }
    );

}

console.log("Overdue Days:", overdueDays);
console.log("Fine Amount:", fineAmount);
transactionModel.updateReturnBook(
    transactionId,
    (err, result) => {

        if (err) {
            return res.status(500).json({
                message: "Failed to return book",
                error: err
            });
        }

        transactionModel.increaseAvailableCopies(
            transaction[0].book_id,
            (err, updateResult) => {

                if (err) {
                    return res.status(500).json({
                        message: "Failed to update book availability",
                        error: err
                    });
                }

                res.json({
                    message: "Book returned successfully"
                });

            }
        );

    }
);
        });
    });
};

const getMemberTransactions = (req, res) => {

    const userId = req.user.user_id;

    transactionModel.getMemberByUserId(
        userId,
        (err, member) => {

            if (err) {
                return res.status(500).json({
                    message: "Error finding member profile",
                    error: err
                });
            }

            if (member.length === 0) {
                return res.status(404).json({
                    message: "Member profile not found"
                });
            }

            const memberId = member[0].member_id;

            transactionModel.getTransactionsByMember(
                memberId,
                (err, results) => {

                    if (err) {
                        return res.status(500).json({
                            message: "Error fetching member transactions",
                            error: err
                        });
                    }

                    res.status(200).json(results);
                }
            );
        }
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
    issueBook,
    getAllTransactions,
    returnBook,
    getMemberTransactions,
    getMemberByUserId,
    getRecentTransactions
};
