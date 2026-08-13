const Recommendation = require("../models/recommendationModel");

const getMostBorrowedBooks = (req, res) => {

    Recommendation.getMostBorrowedBooks((err, results) => {

        if (err) {
            return res.status(500).json({
                message: "Database error",
                error: err
            });
        }

        res.status(200).json({
            message: "Most borrowed books retrieved successfully",
            count: results.length,
            books: results
        });

    });

};
const getPopularBooks = (req, res) => {

    Recommendation.getPopularBooks((err, results) => {

        if (err) {
            return res.status(500).json({
                message: "Database error",
                error: err
            });
        }

        res.status(200).json({
            message: "Popular books retrieved successfully",
            count: results.length,
            books: results
        });

    });

};
const getRecommendationsForMember = (req, res) => {

    const memberId = req.params.memberId;

    Recommendation.getFavoriteCategory(
        memberId,
        (err, categoryResult) => {

            if (err) {
                return res.status(500).json({
                    message: "Database error",
                    error: err
                });
            }

            if (categoryResult.length === 0) {
                return res.status(404).json({
                    message: "No borrowing history found for this member"
                });
            }

            const favoriteCategory =
                categoryResult[0].category;

            Recommendation.getRecommendedBooks(
                memberId,
                favoriteCategory,
                (err, books) => {

                    if (err) {
                        return res.status(500).json({
                            message: "Database error",
                            error: err
                        });
                    }

                    res.status(200).json({
                        message: "Recommendations retrieved successfully",
                        favorite_category: favoriteCategory,
                        count: books.length,
                        recommendations: books
                    });

                }
            );

        }
    );

};

module.exports = {
    getMostBorrowedBooks,
    getPopularBooks,
    getRecommendationsForMember
};