const nodemailer = require('nodemailer');
console.log("EMAIL SERVICE LOADED");
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

const sendEmail = async (to, subject, text) => {
    try {
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to,
            subject,
            text
        });

        console.log(`Email sent to ${to}`);
        return true;
    } catch (error) {
        console.error('Email Error:', error);
        return false;
    }
};

module.exports = {
    sendEmail
};
