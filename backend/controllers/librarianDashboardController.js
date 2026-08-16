const LibrarianDashboard = require("../models/librarianDashboardModel");

const getDashboardStats = (req, res) => {
    LibrarianDashboard.getDashboardStats((err, result) => {

        if (err) {
            return res.status(500).json({
                message: "Error fetching librarian dashboard statistics",
                error: err.message
            });
        }

        res.status(200).json({
            message: "Librarian dashboard statistics retrieved successfully",
            stats: result[0]
        });
    });
};

module.exports = {
    getDashboardStats
};