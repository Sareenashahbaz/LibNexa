const db = require('../config/db');

const SETTING_CATEGORIES = {
    max_borrow_limit: 'library_rules',
    loan_period_days: 'library_rules',
    daily_fine_rate: 'library_rules',
    reservation_expiry_days: 'library_rules',
    email_overdue_alerts: 'notifications',
    email_fine_alerts: 'notifications',
    system_currency: 'system',
    maintenance_mode: 'system'
};

// ==========================================
// GET ALL SETTINGS
// ==========================================
const getAllSettings = (callback) => {
    const sql = `
        SELECT setting_key, setting_value, category, updated_at
        FROM system_settings
    `;
    db.query(sql, callback);
};

// ==========================================
// GET SETTING BY KEY
// ==========================================
const getSettingByKey = (key, callback) => {
    const sql = `
        SELECT setting_key, setting_value, category, updated_at
        FROM system_settings
        WHERE setting_key = ?
    `;
    db.query(sql, [key], callback);
};

// ==========================================
// UPDATE OR INSERT MULTIPLE SETTINGS
// ==========================================
const updateSettings = (settingsObject, callback) => {
    const keys = Object.keys(settingsObject);
    if (keys.length === 0) {
        return callback(null, { message: 'No settings to update' });
    }

    const queries = keys.map((key) => {
        return new Promise((resolve, reject) => {
            const sql = `
                INSERT INTO system_settings (setting_key, setting_value, category)
                VALUES (?, ?, ?)
                ON DUPLICATE KEY UPDATE
                    setting_value = VALUES(setting_value),
                    category = VALUES(category)
            `;
            db.query(sql, [key, String(settingsObject[key]), SETTING_CATEGORIES[key]], (err, result) => {
                if (err) return reject(err);
                resolve(result);
            });
        });
    });

    Promise.all(queries)
        .then((results) => callback(null, results))
        .catch((err) => callback(err, null));
};

module.exports = {
    getAllSettings,
    getSettingByKey,
    updateSettings
};
