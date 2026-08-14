const Settings = require('../models/settingsModel');

const DEFAULT_SETTINGS = {
    max_borrow_limit: '5',
    loan_period_days: '14',
    daily_fine_rate: '50',
    reservation_expiry_days: '3',
    email_overdue_alerts: 'true',
    email_fine_alerts: 'true',
    system_currency: 'PKR',
    maintenance_mode: 'false'
};

const validateSettings = (settings) => {
    const allowedKeys = Object.keys(DEFAULT_SETTINGS);
    const invalidKey = Object.keys(settings).find((key) => !allowedKeys.includes(key));
    if (invalidKey) return `Unsupported setting: ${invalidKey}`;

    const integerLimits = {
        max_borrow_limit: [1, 50],
        loan_period_days: [1, 365],
        reservation_expiry_days: [1, 30]
    };

    for (const [key, [min, max]] of Object.entries(integerLimits)) {
        if (key in settings && (!Number.isInteger(Number(settings[key])) || Number(settings[key]) < min || Number(settings[key]) > max)) {
            return `${key.replaceAll('_', ' ')} must be a whole number between ${min} and ${max}.`;
        }
    }

    if ('daily_fine_rate' in settings && (!Number.isFinite(Number(settings.daily_fine_rate)) || Number(settings.daily_fine_rate) < 0)) {
        return 'Daily fine rate must be a non-negative number.';
    }
    if ('system_currency' in settings && !['PKR', 'USD', 'EUR', 'GBP'].includes(settings.system_currency)) {
        return 'Please select a supported currency.';
    }
    for (const key of ['email_overdue_alerts', 'email_fine_alerts', 'maintenance_mode']) {
        if (key in settings && !['true', 'false', true, false].includes(settings[key])) {
            return `${key.replaceAll('_', ' ')} must be true or false.`;
        }
    }
    return null;
};

// ==========================================
// GET ALL SETTINGS
// ==========================================
const getSettings = (req, res) => {
    Settings.getAllSettings((err, results) => {
        if (err) {
            console.error('Error fetching settings:', err);
            return res.status(500).json({
                message: 'Error fetching system settings',
                error: err
            });
        }

        // Convert array to clean object key-value map
        const settingsMap = { ...DEFAULT_SETTINGS };
        results.forEach((row) => {
            settingsMap[row.setting_key] = row.setting_value;
        });

        res.status(200).json({
            message: 'Settings fetched successfully',
            settings: settingsMap,
            list: results
        });
    });
};

// ==========================================
// UPDATE SETTINGS
// ==========================================
const updateSettings = (req, res) => {
    const newSettings = req.body;

    if (!newSettings || Object.keys(newSettings).length === 0) {
        return res.status(400).json({
            message: 'No settings data provided'
        });
    }

    const validationError = validateSettings(newSettings);
    if (validationError) {
        return res.status(400).json({ message: validationError });
    }

    Settings.updateSettings(newSettings, (err, result) => {
        if (err) {
            console.error('Error updating settings:', err);
            return res.status(500).json({
                message: 'Error updating system settings',
                error: err
            });
        }

        res.status(200).json({
            message: 'Settings updated successfully',
            settings: newSettings
        });
    });
};

module.exports = {
    getSettings,
    updateSettings
};
