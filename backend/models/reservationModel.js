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
            r.member_id,
            r.book_id,
            m.full_name,
            b.title,
            b.available_copies,
            b.status AS book_status,
            r.reservation_date,
            r.status,
            CASE
                WHEN r.status = 'Pending' THEN (
                    SELECT COUNT(*) + 1
                    FROM reservations r2
                    WHERE r2.book_id = r.book_id
                      AND r2.status = 'Pending'
                      AND (
                          r2.reservation_date < r.reservation_date
                          OR (r2.reservation_date = r.reservation_date AND r2.reservation_id < r.reservation_id)
                      )
                )
                ELSE NULL
            END AS queue_position,
            CASE
                WHEN r.status = 'Pending' AND (
                    SELECT COUNT(*) + 1
                    FROM reservations r2
                    WHERE r2.book_id = r.book_id
                      AND r2.status = 'Pending'
                      AND (
                          r2.reservation_date < r.reservation_date
                          OR (r2.reservation_date = r.reservation_date AND r2.reservation_id < r.reservation_id)
                      )
                ) <= GREATEST(
                    b.available_copies - (
                        SELECT COUNT(*)
                        FROM transactions t
                        LEFT JOIN reservations linked
                          ON linked.reservation_id = t.reservation_id
                         AND linked.status = 'Pending'
                        WHERE t.book_id = r.book_id
                          AND t.status = 'Pending'
                          AND linked.reservation_id IS NULL
                    ),
                    0
                ) THEN 1
                ELSE 0
            END AS can_issue,
            (
                SELECT t.transaction_id
                FROM transactions t
                WHERE t.status = 'Pending'
                  AND (
                      t.reservation_id = r.reservation_id
                      OR (t.reservation_id IS NULL AND t.member_id = r.member_id AND t.book_id = r.book_id)
                  )
                LIMIT 1
            ) AS pending_transaction_id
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
        UPDATE reservations r
        LEFT JOIN transactions t ON t.reservation_id = r.reservation_id AND t.status = 'Pending'
        SET r.status = 'Cancelled',
            t.status = CASE WHEN t.transaction_id IS NOT NULL THEN 'Cancelled' ELSE t.status END
        WHERE r.reservation_id = ?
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
            b.available_copies,
            b.status AS book_status,
            r.reservation_date,
            r.status,
            CASE
                WHEN r.status = 'Pending' THEN (
                    SELECT COUNT(*) + 1
                    FROM reservations r2
                    WHERE r2.book_id = r.book_id
                      AND r2.status = 'Pending'
                      AND (
                          r2.reservation_date < r.reservation_date
                          OR (r2.reservation_date = r.reservation_date AND r2.reservation_id < r.reservation_id)
                      )
                )
                ELSE NULL
            END AS queue_position,
            CASE
                WHEN r.status = 'Pending' AND (
                    SELECT COUNT(*) + 1
                    FROM reservations r2
                    WHERE r2.book_id = r.book_id
                      AND r2.status = 'Pending'
                      AND (
                          r2.reservation_date < r.reservation_date
                          OR (r2.reservation_date = r.reservation_date AND r2.reservation_id < r.reservation_id)
                      )
                ) <= GREATEST(
                    b.available_copies - (
                        SELECT COUNT(*)
                        FROM transactions t
                        LEFT JOIN reservations linked
                          ON linked.reservation_id = t.reservation_id
                         AND linked.status = 'Pending'
                        WHERE t.book_id = r.book_id
                          AND t.status = 'Pending'
                          AND linked.reservation_id IS NULL
                    ),
                    0
                ) THEN 1
                ELSE 0
            END AS can_issue,
            (
                SELECT t.transaction_id
                FROM transactions t
                WHERE t.status = 'Pending'
                  AND (
                      t.reservation_id = r.reservation_id
                      OR (t.reservation_id IS NULL AND t.member_id = r.member_id AND t.book_id = r.book_id)
                  )
                LIMIT 1
            ) AS pending_transaction_id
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
