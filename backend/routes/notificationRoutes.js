const express = require('express');
const verifyToken = require('../middleware/authMiddleware');
const { getNotifications } = require('../controllers/notificationController');

const router = express.Router();
router.get('/', verifyToken, getNotifications);

module.exports = router;
