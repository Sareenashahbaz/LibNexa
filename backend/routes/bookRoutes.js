const express = require('express');
const router = express.Router();

const verifyToken = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');
const bookController = require('../controllers/bookController');
const bookUpload = require("../middleware/bookUploadMiddleware");

router.get('/', bookController.getAllBooks);

router.get('/search', bookController.searchBooks);

router.put(
    "/restore/:id",
    verifyToken,
    authorizeRoles("Admin", "Librarian"),
    bookController.restoreBook
);

router.get('/:id', bookController.getBookById);

router.post(
    '/',
    verifyToken,
    authorizeRoles('Admin', 'Librarian'),
    bookUpload.single('cover_image'),
    bookController.addBook
);

router.put(
    '/:id',
    verifyToken,
    authorizeRoles('Admin', 'Librarian'),
    bookUpload.single('cover_image'),
    bookController.updateBook
);

router.delete(
    '/:id',
    verifyToken,
    authorizeRoles('Admin', 'Librarian'),
    bookController.deleteBook
);

module.exports = router;