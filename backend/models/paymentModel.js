const db = require("../config/db");

const Payment = {

    createPayment: (
        fine_id,
        member_id,
        amount,
        payment_method,
        callback
    ) => {

        const sql = `
            INSERT INTO payments
            (
                fine_id,
                member_id,
                amount,
                payment_method,
                payment_status
            )
            VALUES (?, ?, ?, ?, 'Pending')
        `;

        db.query(
            sql,
            [
                fine_id,
                member_id,
                amount,
                payment_method
            ],
            callback
        );
    },


    completePayment: (
        payment_id,
        callback
    ) => {

        const sql = `
            UPDATE payments
            SET payment_status = 'Completed'
            WHERE payment_id = ?
        `;

        db.query(
            sql,
            [payment_id],
            callback
        );
    },


    getPaymentById: (
        payment_id,
        callback
    ) => {

        const sql = `
            SELECT *
            FROM payments
            WHERE payment_id = ?
        `;

        db.query(
            sql,
            [payment_id],
            callback
        );
    },


    getPaymentsByMember: (
        member_id,
        callback
    ) => {

        const sql = `
            SELECT
                p.payment_id,
                f.fine_id,

                b.book_id,
                b.title,
                b.cover_image,

                p.amount,
                p.payment_method,
                p.payment_status,
                p.payment_date

            FROM payments p

            JOIN fines f
                ON p.fine_id = f.fine_id

            JOIN transactions t
                ON f.transaction_id = t.transaction_id

            JOIN books b
                ON t.book_id = b.book_id

            WHERE p.member_id = ?

            ORDER BY p.payment_date DESC
        `;

        db.query(
            sql,
            [member_id],
            callback
        );
    }

};

module.exports = Payment;