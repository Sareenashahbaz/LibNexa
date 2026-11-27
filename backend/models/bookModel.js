const db = require('../config/db');

const getAllBooks = (callback) => {
    db.query("SELECT * FROM books WHERE status = 'Active'", callback);
};

const getBookById = (id, callback) => {
    db.query('SELECT * FROM books WHERE book_id=?', [id], callback);
};
const addBook = (bookData, callback) => {
    const {
        isbn,
        title,
        author,
        category,
        publisher,
        publication_year,
        total_copies,
        available_copies: raw_available_copies,
        shelf_location,
        cover_image
    } = bookData;

    const available_copies = (raw_available_copies !== undefined && raw_available_copies !== null && raw_available_copies !== '')
        ? Number(raw_available_copies)
        : Number(total_copies);

    const sql = `
        INSERT INTO books
        (
            isbn,
            title,
            author,
            category,
            publisher,
            publication_year,
            total_copies,
            available_copies,
            shelf_location,
            cover_image
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [
            isbn,
            title,
            author,
            category,
            publisher,
            publication_year,
            total_copies,
            available_copies,
            shelf_location,
            cover_image || null
        ],
        callback
    );
};
const updateBook = (id, bookData, callback) => {
    const {
        isbn,
        title,
        author,
        category,
        publisher,
        publication_year,
        total_copies,
        available_copies: raw_available_copies,
        shelf_location,
        cover_image
    } = bookData;

    const available_copies = (raw_available_copies !== undefined && raw_available_copies !== null && raw_available_copies !== '')
        ? Number(raw_available_copies)
        : null;

    const sql = `
        UPDATE books
        SET
            isbn = ?,
            title = ?,
            author = ?,
            category = ?,
            publisher = ?,
            publication_year = ?,
            total_copies = ?,
            available_copies = COALESCE(?, available_copies),
            shelf_location = ?,
            cover_image = COALESCE(?, cover_image)
        WHERE book_id = ?
    `;

    db.query(
        sql,
        [
            isbn,
            title,
            author,
            category,
            publisher,
            publication_year,
            total_copies,
            available_copies,
            shelf_location,
            cover_image || null,
            id
        ],
        callback
    );
};
const checkActiveTransactions = (bookId, callback) => {
    const sql = `
        SELECT *
        FROM transactions
        WHERE book_id = ?
        AND status IN ('Issued', 'Overdue')
    `;

    db.query(sql, [bookId], callback);
};
const checkPendingReservations = (bookId, callback) => {
    const sql = `
        SELECT *
        FROM reservations
        WHERE book_id = ?
        AND status = 'Pending'
    `;

    db.query(sql, [bookId], callback);
};
const deleteBook = (bookId, callback) => {
    const sql = "UPDATE books SET status = 'Inactive' WHERE book_id = ?";

    db.query(sql, [bookId], callback);
};
const checkRecommendations = (bookId, callback) => {
    const sql = `
        SELECT *
        FROM recommendations
        WHERE book_id = ?
    `;

    db.query(sql, [bookId], callback);
};
const searchBooks = (keyword, filter, callback) => {

    let sql = '';
    let values = [`%${keyword}%`];

    if (filter === 'title') {
        sql = "SELECT * FROM books WHERE status = 'Active' AND (title LIKE ?)";
    }
    else if (filter === 'author') {
        sql = "SELECT * FROM books WHERE status = 'Active' AND author LIKE ?";
    }
    else if (filter === 'category') {
        sql = "SELECT * FROM books WHERE status = 'Active' AND category LIKE ?";
    }
    else {
        sql = `
            SELECT * FROM books
            WHERE status = 'Active'
            AND (title LIKE ?
            OR author LIKE ?
            OR category LIKE ?
    )`;

        values = [
            `%${keyword}%`,
            `%${keyword}%`,
            `%${keyword}%`
        ];
    }

    db.query(sql, values, callback);
};
const restoreBook = (bookId, callback) => {

    const sql = `
        UPDATE books
        SET status = 'Active'
        WHERE book_id = ?
    `;

    db.query(sql, [bookId], callback);
};
const checkBookIssued = (bookId, callback) => {

    const sql = `
        SELECT transaction_id
        FROM transactions
        WHERE book_id = ?
        AND status IN ('Issued', 'Overdue')
    `;

    db.query(sql, [bookId], callback);

};
module.exports = {
    getAllBooks,
    getBookById,
    addBook, 
    updateBook,
    checkActiveTransactions,
    checkPendingReservations,
    checkRecommendations,
    deleteBook,
    searchBooks,
    restoreBook,
    checkBookIssued
};
