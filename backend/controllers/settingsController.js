const Settings = require("../models/settingsModel");

// ======================================================
// DEFAULT GLOBAL SETTINGS
// ======================================================

const DEFAULT_SETTINGS = {
    max_borrow_limit: "5",
    loan_period_days: "14",
    daily_fine_rate: "50",
    reservation_expiry_days: "3",
    system_currency: "PKR",
    maintenance_mode: "false"
};


// ======================================================
// DEFAULT USER NOTIFICATION PREFERENCES
// ======================================================

const DEFAULT_PREFERENCES = {
    email_overdue_alerts: true,
    email_fine_alerts: true
};


// ======================================================
// VALIDATE GLOBAL SETTINGS
// ADMIN ONLY
// ======================================================

const validateSettings = (settings) => {

    const allowedKeys = Object.keys(DEFAULT_SETTINGS);

    const invalidKey = Object.keys(settings)
        .find((key) => !allowedKeys.includes(key));

    if (invalidKey) {
        return `Unsupported setting: ${invalidKey}`;
    }


    // ------------------------------------------
    // INTEGER SETTINGS
    // ------------------------------------------

    const integerLimits = {
        max_borrow_limit: [1, 50],
        loan_period_days: [1, 365],
        reservation_expiry_days: [1, 30]
    };

    for (const [key, [min, max]] of Object.entries(integerLimits)) {

        if (
            key in settings &&
            (
                !Number.isInteger(Number(settings[key])) ||
                Number(settings[key]) < min ||
                Number(settings[key]) > max
            )
        ) {
            return `${key.replaceAll("_", " ")} must be a whole number between ${min} and ${max}.`;
        }
    }


    // ------------------------------------------
    // DAILY FINE RATE
    // ------------------------------------------

    if (
        "daily_fine_rate" in settings &&
        (
            !Number.isFinite(Number(settings.daily_fine_rate)) ||
            Number(settings.daily_fine_rate) < 0
        )
    ) {
        return "Daily fine rate must be a non-negative number.";
    }


    // ------------------------------------------
    // CURRENCY
    // ------------------------------------------

    if (
        "system_currency" in settings &&
        !["PKR", "USD", "EUR", "GBP"]
            .includes(settings.system_currency)
    ) {
        return "Please select a supported currency.";
    }


    // ------------------------------------------
    // MAINTENANCE MODE
    // ------------------------------------------

    if (
        "maintenance_mode" in settings &&
        !["true", "false", true, false]
            .includes(settings.maintenance_mode)
    ) {
        return "Maintenance mode must be true or false.";
    }


    return null;
};


// ======================================================
// GET GLOBAL SYSTEM SETTINGS
// ADMIN + LIBRARIAN
// ======================================================

const getSettings = (req, res) => {

    Settings.getAllSettings((err, results) => {

        if (err) {

            console.error(
                "Error fetching settings:",
                err
            );

            return res.status(500).json({
                message: "Error fetching system settings"
            });
        }


        // ------------------------------------------
        // Build clean settings object
        // ------------------------------------------

        const settingsMap = {
            ...DEFAULT_SETTINGS
        };


        results.forEach((row) => {

            // Only accept known global settings
            if (
                Object.prototype.hasOwnProperty.call(
                    DEFAULT_SETTINGS,
                    row.setting_key
                )
            ) {
                settingsMap[row.setting_key] =
                    row.setting_value;
            }

        });


        return res.status(200).json({

            message:
                "Settings fetched successfully",

            settings: settingsMap,

            list: results

        });

    });
};


// ======================================================
// UPDATE GLOBAL SYSTEM SETTINGS
// ADMIN ONLY
// ======================================================

const updateSettings = (req, res) => {

    const newSettings = req.body;


    if (
        !newSettings ||
        Object.keys(newSettings).length === 0
    ) {

        return res.status(400).json({
            message: "No settings data provided"
        });

    }


    const validationError =
        validateSettings(newSettings);


    if (validationError) {

        return res.status(400).json({
            message: validationError
        });

    }


    Settings.updateSettings(
        newSettings,
        (err, result) => {

            if (err) {

                console.error(
                    "Error updating settings:",
                    err
                );

                return res.status(500).json({
                    message:
                        "Error updating system settings"
                });

            }


            return res.status(200).json({

                message:
                    "Settings updated successfully",

                settings: newSettings

            });

        }
    );
};


// ======================================================
// GET CURRENT USER NOTIFICATION PREFERENCES
// ======================================================

const getNotificationPreferences = (req, res) => {

    const userId = req.user?.user_id;


    if (!userId) {

        return res.status(401).json({
            message: "User identity not found."
        });

    }


    Settings.getUserPreferences(
        userId,
        (err, results) => {

            if (err) {

                console.error(
                    "Error fetching notification preferences:",
                    err
                );

                return res.status(500).json({
                    message:
                        "Error fetching notification preferences"
                });

            }


            // ------------------------------------------
            // No saved preferences yet
            // ------------------------------------------

            if (!results || results.length === 0) {

                return res.status(200).json({

                    message:
                        "Notification preferences fetched successfully",

                    preferences: {
                        ...DEFAULT_PREFERENCES
                    }

                });

            }


            const preference = results[0];


            return res.status(200).json({

                message:
                    "Notification preferences fetched successfully",

                preferences: {

                    email_overdue_alerts:
                        Boolean(
                            preference.email_overdue_alerts
                        ),

                    email_fine_alerts:
                        Boolean(
                            preference.email_fine_alerts
                        )

                }

            });

        }
    );
};


// ======================================================
// UPDATE CURRENT USER NOTIFICATION PREFERENCES
// ======================================================

const updateNotificationPreferences = (req, res) => {

    const userId = req.user?.user_id;


    if (!userId) {

        return res.status(401).json({
            message: "User identity not found."
        });

    }


    const {
        email_overdue_alerts,
        email_fine_alerts
    } = req.body;


    // ------------------------------------------
    // Validate values
    // ------------------------------------------

    if (
        typeof email_overdue_alerts !== "boolean" ||
        typeof email_fine_alerts !== "boolean"
    ) {

        return res.status(400).json({

            message:
                "Notification preferences must be true or false."

        });

    }


    Settings.updateUserPreferences(
        userId,
        {
            email_overdue_alerts,
            email_fine_alerts
        },
        (err) => {

            if (err) {

                console.error(
                    "Error updating notification preferences:",
                    err
                );

                return res.status(500).json({

                    message:
                        "Error updating notification preferences"

                });

            }


            return res.status(200).json({

                message:
                    "Notification preferences updated successfully",

                preferences: {
                    email_overdue_alerts,
                    email_fine_alerts
                }

            });

        }
    );
};


// ======================================================
// EXPORT
// ======================================================

module.exports = {

    getSettings,
    updateSettings,

    getNotificationPreferences,
    updateNotificationPreferences

};