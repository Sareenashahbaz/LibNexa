
const reservationModel = require('../models/reservationModel');
const reserveBook = (req, res) => {

    const { book_id } = req.body;


    const processReservation = (member_id) => {


        reservationModel.checkMemberExists(
            member_id,
            (err, memberResult) => {


                if (err) {
                    return res.status(500).json({
                        message: "Database error",
                        error: err
                    });
                }


                if (memberResult.length === 0) {
                    return res.status(404).json({
                        message: "Member not found"
                    });
                }



                reservationModel.checkBookExists(
                    book_id,
                    (err, bookResult) => {


                        if (err) {
                            return res.status(500).json({
                                message: "Database error",
                                error: err
                            });
                        }


                        if (bookResult.length === 0) {
                            return res.status(404).json({
                                message: "Book not found"
                            });
                        }



                        if (bookResult[0].status === "Inactive") {

                            return res.status(400).json({
                                message:
                                "This book has been removed from circulation and cannot be reserved."
                            });

                        }



                        reservationModel.checkBookAvailability(
                            book_id,
                            (err, availabilityResult) => {


                                if (err) {
                                    return res.status(500).json({
                                        message: "Database error",
                                        error: err
                                    });
                                }



                                if (
                                    availabilityResult[0]
                                    .available_copies > 0
                                ) {

                                    return res.status(400).json({
                                        message:
                                        "Book is available. Reservation not allowed."
                                    });

                                }




                                reservationModel.checkExistingReservation(
                                    member_id,
                                    book_id,
                                    (err, reservationResult) => {


                                        if (err) {
                                            return res.status(500).json({
                                                message: "Database error",
                                                error: err
                                            });
                                        }



                                        if (
                                            reservationResult.length > 0
                                        ) {

                                            return res.status(400).json({
                                                message:
                                                "Reservation already exists"
                                            });

                                        }




                                        reservationModel.reserveBook(
                                            member_id,
                                            book_id,
                                            (err, result) => {


                                                if (err) {
                                                    return res.status(500).json({
                                                        message:
                                                        "Error reserving book",
                                                        error: err
                                                    });
                                                }



                                                res.status(201).json({

                                                    message:
                                                    "Book reserved successfully",

                                                    reservation_id:
                                                    result.insertId

                                                });


                                            }
                                        );

                                    }
                                );

                            }
                        );

                    }
                );

            }
        );

    };



    // Member creates reservation
    if (req.user.role === "Member") {


        reservationModel.getMemberByUserId(
            req.user.user_id,

            (err, member) => {


                if (err) {

                    return res.status(500).json({
                        message:
                        "Error finding member profile",
                        error: err
                    });

                }



                if (member.length === 0) {

                    return res.status(404).json({
                        message:
                        "Member profile not found"
                    });

                }



                processReservation(
                    member[0].member_id
                );


            }
        );


    } else {


        // Admin/Librarian
        processReservation(
            req.body.member_id
        );


    }

};
const getAllReservations = (req, res) => {

    reservationModel.getAllReservations(
        (err, results) => {

            if (err) {
                return res.status(500).json({
                    message: 'Error fetching reservations',
                    error: err
                });
            }

            res.status(200).json({
                message: 'Reservations retrieved successfully',
                count: results.length,
                reservations: results
            });

        }
    );
};
const getReservationDetails = (req, res) => {

    reservationModel.getReservationDetails(
        (err, results) => {

            if (err) {
                return res.status(500).json({
                    message: 'Error fetching reservation details',
                    error: err
                });
            }

            res.status(200).json({
                message: 'Reservation details retrieved successfully',
                count: results.length,
                reservations: results
            });

        }
    );
};
const getPendingReservations = (req, res) => {

    reservationModel.getPendingReservations(
        (err, results) => {

            if (err) {
                return res.status(500).json({
                    message: "Error fetching pending reservations",
                    error: err
                });
            }

            res.status(200).json({
                message: "Pending reservations retrieved successfully",
                count: results.length,
                reservations: results
            });

        }
    );

};
const cancelReservation = (req, res) => {

    const { id } = req.params;

    reservationModel.getReservationById(
        id,
        (err, reservation) => {

            if (err) {
                return res.status(500).json({
                    message: 'Database error',
                    error: err
                });
            }

            if (reservation.length === 0) {
                return res.status(404).json({
                    message: 'Reservation not found'
                });
            }

            if (String(req.user.role).toLowerCase() === 'member' && reservation[0].member_id !== undefined) {
                reservationModel.getMemberByUserId(req.user.user_id, (memberError, member) => {
                    if (memberError) return res.status(500).json({ message: 'Database error' });
                    if (!member.length || member[0].member_id !== reservation[0].member_id) return res.status(403).json({ message: 'You can only cancel your own reservations.' });
                    if (reservation[0].status !== 'Pending') return res.status(400).json({ message: 'Only pending reservations can be cancelled.' });
                    return reservationModel.cancelReservation(id, (cancelError) => {
                        if (cancelError) return res.status(500).json({ message: 'Error cancelling reservation' });
                        return res.status(200).json({ message: 'Reservation cancelled successfully' });
                    });
                });
                return;
            }

            if (reservation[0].status === 'Cancelled') {
                return res.status(400).json({
                    message: 'Reservation already cancelled'
                });
            }

            reservationModel.cancelReservation(
                id,
                (err, result) => {

                    if (err) {
                        return res.status(500).json({
                            message: 'Error cancelling reservation',
                            error: err
                        });
                    }

                    res.status(200).json({
                        message: 'Reservation cancelled successfully'
                    });

                }
            );

        }
    );
};
const getReservationById = (req, res) => {

    const { id } = req.params;

    reservationModel.getReservationById(
        id,
        (err, result) => {

            if (err) {
                return res.status(500).json({
                    message: 'Database error',
                    error: err
                });
            }

            if (result.length === 0) {
                return res.status(404).json({
                    message: 'Reservation not found'
                });
            }

            res.status(200).json({
                message: 'Reservation found',
                reservation: result[0]
            });

        }
    );
};
const getMemberReservations = (req, res) => {

    const userId = req.user.user_id;

    reservationModel.getMemberByUserId(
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

            reservationModel.getReservationsByMember(
                memberId,
                (err, results) => {

                    if (err) {
                        return res.status(500).json({
                            message: "Error fetching member reservations",
                            error: err
                        });
                    }

                    res.status(200).json(results);
                }
            );
        }
    );
};

const transactions = require('../models/transactionModel');

const issueReservation = async (req, res) => {
    const reservationId = Number(req.params.id);
    if (!Number.isInteger(reservationId) || reservationId < 1) {
        return res.status(400).json({ message: 'A valid reservation ID is required.' });
    }

    try {
        const settings = req.systemSettings || {};
        const loanPeriodDays = Number(settings.loan_period_days) || 14;
        const maxBorrowLimit = Number(settings.max_borrow_limit) || 5;

        const result = await transactions.withTransaction(async (query) => {
            const resRows = await query(
                "SELECT r.reservation_id, r.member_id, r.book_id, r.status, m.status AS member_status, b.available_copies, b.status AS book_status FROM reservations r JOIN members m ON m.member_id = r.member_id JOIN books b ON b.book_id = r.book_id WHERE r.reservation_id = ? FOR UPDATE",
                [reservationId]
            );

            if (!resRows.length) {
                throw Object.assign(new Error('Reservation not found'), { statusCode: 404 });
            }

            const reservation = resRows[0];
            if (reservation.status !== 'Pending') {
                throw Object.assign(new Error('Only pending reservations can be issued.'), { statusCode: 400 });
            }
            if (reservation.book_status !== 'Active') {
                throw Object.assign(new Error('This book is no longer in circulation.'), { statusCode: 400 });
            }
            if (reservation.member_status !== 'Active') {
                throw Object.assign(new Error('This member is inactive and cannot be issued books.'), { statusCode: 400 });
            }
            if (Number(reservation.available_copies) <= 0) {
                throw Object.assign(new Error('No copies of this book are currently available for issue.'), { statusCode: 400 });
            }

            const pendingRes = await query(
                "SELECT reservation_id, member_id FROM reservations WHERE book_id = ? AND status = 'Pending' ORDER BY reservation_date ASC, reservation_id ASC FOR UPDATE",
                [reservation.book_id]
            );

            const pendingTransactions = await query(
                "SELECT transaction_id, member_id, reservation_id FROM transactions WHERE book_id = ? AND status = 'Pending' FOR UPDATE",
                [reservation.book_id]
            );
            const activeReservationIds = new Set(pendingRes.map((item) => item.reservation_id));
            const nonQueueClaims = pendingTransactions.filter((transaction) => !transaction.reservation_id || !activeReservationIds.has(transaction.reservation_id)).length;
            const allocatableQueueSlots = Math.max(Number(reservation.available_copies) - nonQueueClaims, 0);
            const queuePosition = pendingRes.findIndex((item) => item.reservation_id === reservationId) + 1;

            if (!queuePosition || queuePosition > allocatableQueueSlots) {
                throw Object.assign(
                    new Error('This reservation is not currently within the available FIFO allocation.'),
                    { statusCode: 400 }
                );
            }

            const pendingTx = pendingTransactions.filter((transaction) =>
                transaction.reservation_id === reservationId ||
                (transaction.reservation_id === null && transaction.member_id === reservation.member_id)
            );

            if (pendingTx.length > 0) {
                const copies = await query('UPDATE books SET available_copies = available_copies - 1 WHERE book_id = ? AND available_copies > 0', [reservation.book_id]);
                if (!copies.affectedRows) throw Object.assign(new Error('Book is not available for issue.'), { statusCode: 400 });

                await query(
                    "UPDATE transactions SET status = 'Issued', reservation_id = ?, issue_date = CURDATE(), due_date = DATE_ADD(CURDATE(), INTERVAL ? DAY) WHERE transaction_id = ? AND status = 'Pending'",
                    [reservationId, loanPeriodDays, pendingTx[0].transaction_id]
                );

                await query("UPDATE reservations SET status = 'Completed' WHERE reservation_id = ? AND status = 'Pending'", [reservationId]);

                return { transactionId: pendingTx[0].transaction_id, wasPending: true };
            } else {
                const duplicate = await query("SELECT transaction_id FROM transactions WHERE member_id = ? AND book_id = ? AND status IN ('Issued', 'Overdue') LIMIT 1", [reservation.member_id, reservation.book_id]);
                if (duplicate.length) throw Object.assign(new Error('This member already has an active loan for this book.'), { statusCode: 409 });

                const active = await query("SELECT COUNT(*) AS count FROM transactions WHERE member_id = ? AND status IN ('Pending', 'Issued', 'Overdue')", [reservation.member_id]);
                if (Number(active[0].count) >= maxBorrowLimit) throw Object.assign(new Error(`This member has reached the ${maxBorrowLimit}-book borrowing limit.`), { statusCode: 400 });

                const copies = await query('UPDATE books SET available_copies = available_copies - 1 WHERE book_id = ? AND available_copies > 0', [reservation.book_id]);
                if (!copies.affectedRows) throw Object.assign(new Error('Book is not available for issue.'), { statusCode: 400 });

                const result = await query(
                    "INSERT INTO transactions (member_id, book_id, reservation_id, status, issue_date, due_date, requested_at) VALUES (?, ?, ?, 'Issued', CURDATE(), DATE_ADD(CURDATE(), INTERVAL ? DAY), CURRENT_TIMESTAMP)",
                    [reservation.member_id, reservation.book_id, reservationId, loanPeriodDays]
                );

                await query("UPDATE reservations SET status = 'Completed' WHERE reservation_id = ? AND status = 'Pending'", [reservationId]);

                return { transactionId: result.insertId, wasPending: false };
            }
        });

        res.status(200).json({
            message: 'Book issued successfully.',
            transaction_id: result.transactionId,
            reservation_id: reservationId,
            status: 'Issued'
        });
    } catch (error) {
        console.error('Unable to issue reserved book:', error);
        res.status(error.statusCode || 500).json({ message: error.statusCode ? error.message : 'Unable to issue reserved book.' });
    }
};

module.exports = {
    reserveBook,
    getAllReservations,
    getReservationDetails,
    cancelReservation,
    getReservationById,
    getMemberReservations,
    getPendingReservations,
    issueReservation
};
