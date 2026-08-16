const db = require('../config/db');

const reserveBook = (member_id, book_id, callback) => {

    const query = `
        INSERT INTO reservations
        (member_id, book_id, reservation_date, status)
        VALUES (?, ?, NOW(), 'Pending')
    `;

    db.query(query, [member_id, book_id], callback);
};

const expirePendingReservations = (expiryDays, callback) => {
    const query = `
        UPDATE reservations
        SET status = 'Cancelled'
        WHERE status = 'Pending'
          AND reservation_date < DATE_SUB(NOW(), INTERVAL ? DAY)
    `;
    db.query(query, [expiryDays], callback);
};

const checkMemberExists = (member_id, callback) => {

    const query =
        'SELECT * FROM members WHERE member_id = ?';

    db.query(query, [member_id], callback);
};
const checkBookExists = (book_id, callback) => {

    const query =
        'SELECT * FROM books WHERE book_id = ?';

    db.query(query, [book_id], callback);
};
const checkBookAvailability = (book_id, callback) => {

    const query =
        'SELECT available_copies FROM books WHERE book_id = ?';

    db.query(query, [book_id], callback);
};
const checkExistingReservation = (
    member_id,
    book_id,
    callback
) => {

    const query = `
        SELECT *
        FROM reservations
        WHERE member_id = ?
        AND book_id = ?
        AND status = 'Pending'
    `;

    db.query(
        query,
        [member_id, book_id],
        callback
    );
};
const getAllReservations = (callback) => {

    const query = `
        SELECT *
        FROM reservations
        ORDER BY reservation_date DESC
    `;

    db.query(query, callback);
};
const getReservationDetails = (callback) => {

    const query = `
        SELECT
            r.reservation_id,
            m.full_name,
            b.title,
            r.reservation_date,
            r.status
        FROM reservations r
        JOIN members m
            ON r.member_id = m.member_id
        JOIN books b
            ON r.book_id = b.book_id
        ORDER BY r.reservation_date DESC
    `;

    db.query(query, callback);
};
const getPendingReservations = (callback) => {

    const query = `
        SELECT
            r.reservation_id,
            m.full_name,
            b.title,
            r.reservation_date,
            r.status
        FROM reservations r
        JOIN members m
            ON r.member_id = m.member_id
        JOIN books b
            ON r.book_id = b.book_id
        WHERE r.status = 'Pending'
        ORDER BY r.reservation_date ASC
        LIMIT 5
    `;

    db.query(query, callback);
};
const cancelReservation = (
    reservation_id,
    callback
) => {

    const query = `
        UPDATE reservations
        SET status = 'Cancelled'
        WHERE reservation_id = ?
    `;

    db.query(
        query,
        [reservation_id],
        callback
    );
};
const getReservationById = (
    reservation_id,
    callback
) => {

    const query = `
        SELECT *
        FROM reservations
        WHERE reservation_id = ?
    `;

    db.query(
        query,
        [reservation_id],
        callback
    );
};
const getReservationsByMember = (memberId, callback) => {

    const sql = `
        SELECT
            r.reservation_id,
            m.full_name,
            b.book_id,
            b.title,
            b.cover_image,
            r.reservation_date,
            r.status
        FROM reservations r
        JOIN members m
            ON r.member_id = m.member_id
        JOIN books b
            ON r.book_id = b.book_id
        WHERE r.member_id = ?
        ORDER BY r.reservation_date DESC
    `;

    db.query(
        sql,
        [memberId],
        callback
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
    reserveBook,
    expirePendingReservations,
    checkMemberExists,
    checkBookExists,
    checkBookAvailability,
    checkExistingReservation,
    getAllReservations,
    getReservationDetails,
    cancelReservation,
    getReservationById,
    getReservationsByMember,
    getMemberByUserId,
    getPendingReservations
};
