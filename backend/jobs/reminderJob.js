const cron = require('node-cron');
const transactionModel = require('../models/transactionModel');
const { sendEmail } = require('../services/emailService');
const Settings = require('../models/settingsModel');

const startReminderJob = () => {

    cron.schedule('0 8 * * *', () => {

        console.log('Running due date reminder job...');

        Settings.getSettingByKey('email_overdue_alerts', (settingsError, settingRows) => {
            if (settingsError) {
                console.log('Unable to read overdue-email preference:', settingsError);
                return;
            }
            if (settingRows[0]?.setting_value === 'false') {
                console.log('Due date reminders are disabled in settings.');
                return;
            }

        transactionModel.getBooksDueTomorrow(
            async (err, books) => {

                if (err) {
                    console.log('Reminder Job Error:', err);
                    return;
                }

                for (const book of books) {

                    await sendEmail(
                        book.email,
                        'Library Due Date Reminder',
                        `Hello ${book.full_name},

This is a reminder that your borrowed book:

"${book.title}"

is due tomorrow.

Please return it on time to avoid fines.

Thank you.`
                    );

                    console.log(
                        `Reminder sent to ${book.email}`
                    );
                }
            }
        );
        });

    });

};

module.exports = {
    startReminderJob
};
