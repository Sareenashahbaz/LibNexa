const Settings = require('../models/settingsModel');

// Loads the settings that affect issuing and reserving books. Keeping this at
// the route boundary makes the same rules apply to staff and member portals.
const loadCirculationSettings = (req, res, next) => {
    Settings.getAllSettings((err, rows) => {
        if (err) {
            console.error('Unable to load circulation settings:', err);
            return res.status(503).json({ message: 'Library settings are temporarily unavailable.' });
        }

        req.systemSettings = rows.reduce((settings, row) => {
            settings[row.setting_key] = row.setting_value;
            return settings;
        }, {});

        if (
            String(req.user.role).toLowerCase() === 'member' &&
            req.systemSettings.maintenance_mode === 'true'
        ) {
            return res.status(503).json({
                message: 'The library is currently in maintenance mode. Please try again later.'
            });
        }

        next();
    });
};

module.exports = loadCirculationSettings;
