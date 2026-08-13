const Analytics = require("../models/analyticsModel");

const getDashboardStats = (req, res) => {

    Analytics.getDashboardStats((err, result) => {

        if (err) {
            return res.status(500).json({
                message: "Error fetching dashboard statistics",
                error: err.message
            });
        }

        res.status(200).json({
            message: "Dashboard statistics retrieved successfully",
            stats: result[0]
        });
    });
};
const getPopularBooks = (req, res) => {

    Analytics.getPopularBooks((err, results) => {

        if (err) {
            return res.status(500).json({
                message: "Error fetching popular books",
                error: err.message
            });
        }

        res.status(200).json({
            message: "Popular books retrieved successfully",
            count: results.length,
            books: results
        });

    });
};
const getBorrowTrends = (req, res) => {

    Analytics.getBorrowTrends((err, results) => {

        if (err) {
            return res.status(500).json({
                message: "Error fetching borrow trends",
                error: err.message
            });
        }

        res.status(200).json({
            message: "Borrow trends retrieved successfully",
            count: results.length,
            trends: results
        });

    });
};
const getCategoryDistribution = (req, res) => {

    Analytics.getCategoryDistribution((err, results) => {

        if (err) {
            return res.status(500).json({
                message: "Error fetching category distribution",
                error: err.message
            });
        }

        res.status(200).json({
            message: "Category distribution retrieved successfully",
            count: results.length,
            categories: results
        });

    });
};
module.exports = {
    getDashboardStats,
    getPopularBooks,
    getBorrowTrends,
    getCategoryDistribution
};