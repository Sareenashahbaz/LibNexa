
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

module.exports = {
    reserveBook,
    getAllReservations,
    getReservationDetails,
    cancelReservation,
    getReservationById,
    getMemberReservations,
    getPendingReservations
    
};