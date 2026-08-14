const db = require('../config/db');


const Fine = {

    createFine: (transaction_id, fine_amount, callback) => {

        const sql = `
            INSERT INTO fines
            (
                transaction_id,
                fine_amount,
                paid_status
            )
            VALUES (?, ?, 'Unpaid')
        `;

        db.query(
            sql,
            [
                transaction_id,
                fine_amount
            ],
            callback
        );

    },


    getAllFines: (callback) => {

        const sql = `
            SELECT *
            FROM fines
            ORDER BY created_at DESC
        `;

        db.query(sql, callback);

    },

getFinesByMember: (memberId, callback) => {

    const sql = `

        SELECT

            f.fine_id,

            b.book_id,
            b.title,
            b.author,
            b.category,
            b.cover_image,

            t.issue_date,
            t.due_date,
            t.return_date,

            f.fine_amount,
            f.paid_status,
            f.created_at

        FROM fines f

        JOIN transactions t
            ON f.transaction_id = t.transaction_id

        JOIN books b
            ON t.book_id = b.book_id

        WHERE t.member_id = ?

        ORDER BY f.created_at DESC

    `;

    db.query(
        sql,
        [memberId],
        callback
    );

},


    markFinePaid: (fine_id, callback) => {

        const sql = `

            UPDATE fines

            SET paid_status = 'Paid'

            WHERE fine_id = ?

        `;


        db.query(
            sql,
            [fine_id],
            callback
        );

    },


    getMemberByUserId: (user_id, callback) => {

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

    },

getFineDetails: (callback) => {

    const sql = `
        SELECT

            f.fine_id,
            m.full_name AS member_name,
            b.title AS book_title,
            t.issue_date,
            t.due_date,
            t.return_date,
            f.fine_amount,
            f.paid_status,
            f.created_at

        FROM fines f

        JOIN transactions t
        ON f.transaction_id = t.transaction_id

        JOIN members m
        ON t.member_id = m.member_id

        JOIN books b
        ON t.book_id = b.book_id

        ORDER BY f.created_at DESC
    `;

    db.query(sql, callback);

},
};


module.exports = Fine;