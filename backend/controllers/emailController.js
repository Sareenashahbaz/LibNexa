const { sendEmail } = require('../services/emailService');

const testEmail = async (req, res) => {
    try {
        const { email } = req.body;

        await sendEmail(
            email,
            'LMS Test Email',
            'Congratulations! Email notifications are working successfully.'
        );

        res.status(200).json({
            message: 'Test email sent successfully'
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to send email',
            error: error.message
        });
    }
};

module.exports = {
    testEmail
};