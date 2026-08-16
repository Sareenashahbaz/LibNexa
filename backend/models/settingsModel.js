const db = require("../config/db");

// ======================================================
// SYSTEM SETTINGS
// These are GLOBAL library settings.
// Only Admin can modify them.
// ======================================================

const getAllSettings = (callback) => {
    const sql = `
        SELECT
            setting_key,
            setting_value,
            category,
            updated_at
        FROM system_settings
    `;

    db.query(sql, callback);
};


// ======================================================
// GET SYSTEM SETTING BY KEY
// ======================================================

const getSettingByKey = (key, callback) => {
    const sql = `
        SELECT
            setting_key,
            setting_value,
            category,
            updated_at
        FROM system_settings
        WHERE setting_key = ?
    `;

    db.query(sql, [key], callback);
};


// ======================================================
// UPDATE SYSTEM SETTINGS
// ADMIN ONLY
// ======================================================

const updateSettings = (settingsObject, callback) => {

    const keys = Object.keys(settingsObject);

    if (keys.length === 0) {
        return callback(null, {
            message: "No settings to update"
        });
    }

    const SETTING_CATEGORIES = {
        max_borrow_limit: "library_rules",
        loan_period_days: "library_rules",
        daily_fine_rate: "library_rules",
        reservation_expiry_days: "library_rules",
        system_currency: "system",
        maintenance_mode: "system"
    };

    const queries = keys.map((key) => {

        return new Promise((resolve, reject) => {

            const sql = `
                INSERT INTO system_settings
                    (setting_key, setting_value, category)
                VALUES (?, ?, ?)

                ON DUPLICATE KEY UPDATE
                    setting_value = VALUES(setting_value),
                    category = VALUES(category)
            `;

            db.query(
                sql,
                [
                    key,
                    String(settingsObject[key]),
                    SETTING_CATEGORIES[key]
                ],
                (err, result) => {

                    if (err) {
                        return reject(err);
                    }

                    resolve(result);
                }
            );

        });

    });

    Promise.all(queries)
        .then((results) => {
            callback(null, results);
        })
        .catch((err) => {
            callback(err, null);
        });
};


// ======================================================
// PERSONAL NOTIFICATION PREFERENCES
// ======================================================

// GET CURRENT USER'S NOTIFICATION PREFERENCES

const getUserPreferences = (userId, callback) => {

    const sql = `
        SELECT
            preference_id,
            user_id,
            email_overdue_alerts,
            email_fine_alerts,
            created_at,
            updated_at
        FROM user_preferences
        WHERE user_id = ?
    `;

    db.query(sql, [userId], callback);
};


// ======================================================
// UPDATE CURRENT USER'S NOTIFICATION PREFERENCES
// ======================================================

const updateUserPreferences = (
    userId,
    preferences,
    callback
) => {

    const sql = `
        INSERT INTO user_preferences
            (
                user_id,
                email_overdue_alerts,
                email_fine_alerts
            )
        VALUES (?, ?, ?)

        ON DUPLICATE KEY UPDATE
            email_overdue_alerts =
                VALUES(email_overdue_alerts),
            email_fine_alerts =
                VALUES(email_fine_alerts)
    `;

    db.query(
        sql,
        [
            userId,
            preferences.email_overdue_alerts ? 1 : 0,
            preferences.email_fine_alerts ? 1 : 0
        ],
        callback
    );
};


// ======================================================
// EXPORT
// ======================================================

module.exports = {
    getAllSettings,
    getSettingByKey,
    updateSettings,

    getUserPreferences,
    updateUserPreferences
};