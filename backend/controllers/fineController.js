const Fine = require('../models/fineModel');

exports.getAllFines = (req, res) => {

    Fine.getAllFines((err, results) => {

        if (err) {
            return res.status(500).json({
                message: 'Error fetching fines',
                error: err
            });
        }

        res.status(200).json({
            message: 'Fines fetched successfully',
            fines: results
        });

    });

};
exports.getFineByTransaction = (req, res) => {

    const transaction_id = req.params.id;

    Fine.getFineByTransaction(transaction_id, (err, results) => {

        if (err) {
            return res.status(500).json({
                message: 'Error fetching fine',
                error: err
            });
        }

        if (results.length === 0) {
            return res.status(404).json({
                message: 'Fine not found'
            });
        }

        res.status(200).json({
            message: 'Fine found',
            fine: results[0]
        });

    });

};
exports.markFinePaid = (req, res) => {

    const fine_id = req.params.id;

    Fine.markFinePaid(fine_id, (err, result) => {

        if (err) {
            return res.status(500).json({
                message: 'Error updating fine',
                error: err
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Fine not found'
            });
        }

        res.status(200).json({
            message: 'Fine marked as paid'
        });

    });

};
exports.getFineDetails = (req, res) => {

    Fine.getFineDetails((err, results) => {

        if (err) {
            return res.status(500).json({
                message: "Error fetching fine details",
                error: err
            });
        }

        res.status(200).json({
            message: "Fine details fetched successfully",
            fines: results
        });

    });

};

exports.getMemberFines = (req, res) => {

    const userId = req.user.user_id;

    Fine.getMemberByUserId(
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

            Fine.getFinesByMember(
                memberId,
                (err, results) => {

                    if (err) {
                        return res.status(500).json({
                            message: "Error fetching member fines",
                            error: err
                        });
                    }

                    res.status(200).json(results);
                }
            );
        }
    );
};