const Book = require('../models/bookModel');

const getAllBooks = (req, res) => {
    Book.getAllBooks((err, results) => {
        if (err) {
            return res.status(500).json({
                message: 'Error fetching books',
                error: err
            });
        }

        res.status(200).json(results);
    });
};
const getBookById = (req, res) => {
    const id = req.params.id;

    Book.getBookById(id, (err, result) => {
        if (err) {
            return res.status(500).json({
                message: 'Error fetching book',
                error: err
            });
        }

        res.status(200).json(result);
    });
};
const addBook = (req, res) => {
    const bookData = {
        ...req.body,
        cover_image: req.file
            ? `/uploads/books/${req.file.filename}`
            : null
    };

    Book.addBook(bookData, (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Error adding book",
                error: err
            });
        }

        res.status(201).json({
            message: "Book added successfully",
            book_id: result.insertId,
            cover_image: bookData.cover_image
        });
    });
};
const updateBook = (req, res) => {
    const id = req.params.id;

    const bookData = {
        ...req.body
    };

    if (req.file) {
        bookData.cover_image = `/uploads/books/${req.file.filename}`;
    }

    Book.updateBook(id, bookData, (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Error updating book",
                error: err
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Book not found"
            });
        }

        res.status(200).json({
            message: "Book updated successfully",
            cover_image: bookData.cover_image || null
        });
    });
};
const deleteBook = (req, res) => {
    const id = req.params.id;

    Book.checkActiveTransactions(id, (err, transactions) => {
        if (err) {
            return res.status(500).json({
                message: "Error checking transactions",
                error: err
            });
        }

        if (transactions.length > 0) {
            return res.status(400).json({
                message: "Cannot delete book. Active transactions exist."
            });
        }

        Book.checkPendingReservations(id, (err, reservations) => {
            if (err) {
                return res.status(500).json({
                    message: "Error checking reservations",
                    error: err
                });
            }

            if (reservations.length > 0) {
                return res.status(400).json({
                    message: "Cannot delete book. Pending reservations exist."
                });
            }

            Book.checkRecommendations(id, (err, recommendations) => {
                if (err) {
                    return res.status(500).json({
                        message: "Error checking recommendations",
                        error: err
                    });
                }

                if (recommendations.length > 0) {
                    return res.status(400).json({
                        message: "Cannot delete book. Recommendation records exist."
                    });
                }
                Book.checkBookIssued(id, (err, transactions) => {

    if (err) {
        return res.status(500).json({
            message: "Database error",
            error: err
        });
    }

    if (transactions.length > 0) {
        return res.status(400).json({
            message: "Book cannot be deactivated because it is currently issued or overdue"
        });
    }

    Book.deleteBook(id, (err, result) => {

        if (err) {
            return res.status(500).json({
                message: "Failed to deactivate book",
                error: err
            });
        }

        res.status(200).json({
            message: "Book deactivated successfully"
        });

    });

});
            
                });
            });
        });
};
const searchBooks = (req, res) => {
    const keyword = req.query.keyword || '';
    const filter = req.query.filter || 'all';

    Book.searchBooks(keyword, filter, (err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Error searching books",
                error: err
            });
        }

        res.status(200).json(results);
    });
};
const restoreBook = (req, res) => {

    const bookId = req.params.id;

    Book.getBookById(bookId, (err, book) => {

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
if (book[0].status === "Active") {
    return res.status(400).json({
        message: "Book is already active"
    });
}
        Book.restoreBook(bookId, (err, result) => {

            if (err) {
                return res.status(500).json({
                    message: "Failed to restore book",
                    error: err
                });
            }

            res.status(200).json({
                message: "Book restored successfully"
            });

        });

    });

};
module.exports = {
    getAllBooks,
    getBookById,
    addBook, 
    updateBook,
    deleteBook,
    searchBooks,
    restoreBook
};