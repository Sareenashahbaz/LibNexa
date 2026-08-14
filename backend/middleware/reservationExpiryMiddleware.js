const Settings = require('../models/settingsModel');
const Reservation = require('../models/reservationModel');

const expirePendingReservations = (req, res, next) => {
    Settings.getSettingByKey('reservation_expiry_days', (settingsError, rows) => {
        if (settingsError) {
            console.error('Unable to load reservation expiry setting:', settingsError);
            return res.status(503).json({ message: 'Reservation settings are temporarily unavailable.' });
        }

        const expiryDays = Number(rows[0]?.setting_value || 3);
        if (!Number.isInteger(expiryDays) || expiryDays < 1) {
            return res.status(500).json({ message: 'Reservation expiry setting is invalid.' });
        }

        Reservation.expirePendingReservations(expiryDays, (expiryError) => {
            if (expiryError) {
                console.error('Unable to expire reservations:', expiryError);
                return res.status(500).json({ message: 'Unable to update expired reservations.' });
            }
            next();
        });
    });
};

module.exports = expirePendingReservations;
