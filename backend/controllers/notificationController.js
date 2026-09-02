const db = require('../config/db');

const query = (sql, params = []) => new Promise((resolve, reject) => {
    db.query(sql, params, (err, rows) => (err ? reject(err) : resolve(rows)));
});

const getNotifications = async (req, res) => {
    try {
        const isMember = String(req.user.role).toLowerCase() === 'member';
        const notifications = [];

        if (isMember) {
            const [loans, dueSoon, reservations, fines, extensions] = await Promise.all([
                query(`SELECT t.transaction_id, b.title, t.due_date
                    FROM transactions t JOIN members m ON t.member_id = m.member_id
                    JOIN books b ON t.book_id = b.book_id
                    WHERE m.user_id = ? AND t.status IN ('Issued', 'Overdue') AND t.due_date < CURDATE()
                    ORDER BY t.due_date ASC LIMIT 5`, [req.user.user_id]),
                query(`SELECT t.transaction_id, b.title, t.due_date
                    FROM transactions t JOIN members m ON t.member_id = m.member_id
                    JOIN books b ON t.book_id = b.book_id
                    WHERE m.user_id = ? AND t.status = 'Issued'
                      AND t.due_date = DATE_ADD(CURDATE(), INTERVAL 1 DAY)
                    ORDER BY t.due_date ASC LIMIT 5`, [req.user.user_id]),
                query(`SELECT r.reservation_id, b.title
                    FROM reservations r JOIN members m ON r.member_id = m.member_id
                    JOIN books b ON r.book_id = b.book_id
                    WHERE m.user_id = ? AND r.status = 'Pending'
                    ORDER BY r.reservation_date DESC LIMIT 5`, [req.user.user_id]),
                query(`SELECT f.fine_id, b.title, f.fine_amount
                    FROM fines f JOIN transactions t ON f.transaction_id = t.transaction_id
                    JOIN members m ON t.member_id = m.member_id JOIN books b ON t.book_id = b.book_id
                    WHERE m.user_id = ? AND f.paid_status = 'Unpaid'
                    ORDER BY f.created_at DESC LIMIT 5`, [req.user.user_id]),
                query(`SELECT e.extension_request_id, e.status, e.reviewer_reason, b.title
                    FROM extension_requests e JOIN transactions t ON e.transaction_id = t.transaction_id
                    JOIN members m ON t.member_id = m.member_id JOIN books b ON t.book_id = b.book_id
                    WHERE m.user_id = ? AND e.status IN ('Approved', 'Rejected')
                    ORDER BY e.reviewed_at DESC LIMIT 5`, [req.user.user_id])
            ]);
            loans.forEach((item) => notifications.push({ type: 'overdue', message: `"${item.title}" is overdue.`, link: '/member/borrowed' }));
            dueSoon.forEach((item) => notifications.push({ type: 'due-soon', message: `"${item.title}" is due tomorrow.`, link: '/member/borrowed' }));
            reservations.forEach((item) => notifications.push({ type: 'reservation', message: `Reservation pending for "${item.title}".`, link: '/member/reservations' }));
            fines.forEach((item) => notifications.push({ type: 'fine', message: `Unpaid fine for "${item.title}": ${item.fine_amount}.`, link: '/member/fines' }));
            extensions.forEach((item) => notifications.push({ type: `extension-${item.status.toLowerCase()}`, message: `Extension request for "${item.title}" was ${item.status.toLowerCase()}.`, link: '/member/borrowed' }));
        } else {
            const [loans, dueSoon, reservations, fines] = await Promise.all([
                query(`SELECT t.transaction_id, m.full_name, b.title
                    FROM transactions t JOIN members m ON t.member_id = m.member_id JOIN books b ON t.book_id = b.book_id
                    WHERE t.status = 'Issued' AND t.due_date < CURDATE() ORDER BY t.due_date ASC LIMIT 5`),
                query(`SELECT t.transaction_id, m.full_name, b.title
                    FROM transactions t JOIN members m ON t.member_id = m.member_id JOIN books b ON t.book_id = b.book_id
                    WHERE t.status = 'Issued' AND t.due_date = DATE_ADD(CURDATE(), INTERVAL 1 DAY)
                    ORDER BY t.due_date ASC LIMIT 5`),
                query(`SELECT r.reservation_id, m.full_name, b.title
                    FROM reservations r JOIN members m ON r.member_id = m.member_id JOIN books b ON r.book_id = b.book_id
                    WHERE r.status = 'Pending' ORDER BY r.reservation_date ASC LIMIT 5`),
                query(`SELECT f.fine_id, m.full_name, b.title, f.fine_amount
                    FROM fines f JOIN transactions t ON f.transaction_id = t.transaction_id JOIN members m ON t.member_id = m.member_id JOIN books b ON t.book_id = b.book_id
                    WHERE f.paid_status = 'Unpaid' ORDER BY f.created_at DESC LIMIT 5`)
            ]);
            loans.forEach((item) => notifications.push({ type: 'overdue', message: `${item.full_name}: "${item.title}" is overdue.`, link: '/transactions' }));
            dueSoon.forEach((item) => notifications.push({ type: 'due-soon', message: `${item.full_name}: "${item.title}" is due tomorrow.`, link: '/transactions' }));
            reservations.forEach((item) => notifications.push({ type: 'reservation', message: `${item.full_name} is waiting for "${item.title}".`, link: '/reservations' }));
            fines.forEach((item) => notifications.push({ type: 'fine', message: `${item.full_name} has an unpaid fine of ${item.fine_amount}.`, link: '/fines' }));
        }

        res.status(200).json({ notifications, count: notifications.length });
    } catch (error) {
        console.error('Notification fetch error:', error);
        res.status(500).json({ message: 'Unable to fetch notifications.' });
    }
};

module.exports = { getNotifications };
