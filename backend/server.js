require('dotenv').config();

const express = require('express');
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./config/swagger");
const cors = require('cors');
const path = require('path');

const app = express();
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
// Database Connection
const db = require('./config/db');

// Import Routes
const authRoutes = require('./routes/authRoutes');
const bookRoutes = require('./routes/bookRoutes');
const memberRoutes = require('./routes/memberRoutes');
const transactionRoutes = require('./routes/transactionRoutes');
const fineRoutes = require('./routes/fineRoutes');
const reservationRoutes = require('./routes/reservationRoutes');
const recommendationRoutes = require("./routes/recommendationRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");
const reportRoutes = require("./routes/reportRoutes");
const emailRoutes = require('./routes/emailRoutes');
const { startReminderJob } = require('./jobs/reminderJob');
const intelligenceRoutes = require('./routes/intelligenceRoutes');
const paymentRoutes = require("./routes/paymentRoutes");
const librarianDashboardRoutes = require("./routes/librarianDashboardRoutes");
const settingsRoutes = require('./routes/settingsRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const contactInquiryRoutes = require('./routes/contactInquiryRoutes');
const extensionRequestRoutes = require('./routes/extensionRequestRoutes');

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/auth', authRoutes);
app.use('/books', bookRoutes);
app.use('/members', memberRoutes);
app.use('/transactions', transactionRoutes);
app.use('/fines', fineRoutes);
app.use('/reservations', reservationRoutes);
app.use("/recommendations", recommendationRoutes);
app.use("/analytics", analyticsRoutes);
app.use("/reports", reportRoutes);
app.use('/email', emailRoutes);
app.use('/intelligence', intelligenceRoutes);
app.use("/api/payments", paymentRoutes);
app.use('/settings', settingsRoutes);
app.use('/notifications', notificationRoutes);
app.use('/', extensionRequestRoutes);

app.use(
    '/uploads',
    express.static(
        path.join(__dirname, 'uploads')
    )
);

app.use("/librarian-dashboard", librarianDashboardRoutes);

// Contact Inquiry Routes
app.use('/api/contact-inquiries', contactInquiryRoutes);

// Server
app.listen(process.env.PORT, () => {
    console.log(`Server running on port ${process.env.PORT}`);
});

startReminderJob();
