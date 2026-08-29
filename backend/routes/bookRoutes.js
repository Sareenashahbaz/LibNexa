const express = require('express');
const router = express.Router();

const verifyToken = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');
const bookController = require('../controllers/bookController');
const bookUpload = require("../middleware/bookUploadMiddleware");

/**
 * @swagger
 * /books:
 *   get:
 *     summary: Get all active books
 *     description: Returns a list of all active books available in the catalog.
 *     tags:
 *       - Books
 *     responses:
 *       200:
 *         description: List of books retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Book'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *   post:
 *     summary: Add a new book (Admin, Librarian)
 *     description: Creates a new book entry in the catalog with optional cover image upload.
 *     tags:
 *       - Books
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - isbn
 *               - title
 *               - author
 *               - category
 *               - publisher
 *               - publication_year
 *               - total_copies
 *               - shelf_location
 *             properties:
 *               isbn:
 *                 type: string
 *                 example: "978-0132350884"
 *               title:
 *                 type: string
 *                 example: "Clean Code"
 *               author:
 *                 type: string
 *                 example: "Robert C. Martin"
 *               category:
 *                 type: string
 *                 example: "Software Engineering"
 *               publisher:
 *                 type: string
 *                 example: "Prentice Hall"
 *               publication_year:
 *                 type: integer
 *                 example: 2008
 *               total_copies:
 *                 type: integer
 *                 example: 5
 *               shelf_location:
 *                 type: string
 *                 example: "Shelf A-3"
 *               cover_image:
 *                 type: string
 *                 format: binary
 *                 description: Book cover image (.jpg, .jpeg, .png, .webp) up to 5MB
 *     responses:
 *       201:
 *         description: Book added successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Book added successfully
 *                 book_id:
 *                   type: integer
 *                   example: 12
 *                 cover_image:
 *                   type: string
 *                   nullable: true
 *                   example: /uploads/books/book-1718000000000-123456789.jpg
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Forbidden - Admin or Librarian role required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/', bookController.getAllBooks);

/**
 * @swagger
 * /books/search:
 *   get:
 *     summary: Search active books
 *     description: Search active books by keyword across title, author, category, or all fields.
 *     tags:
 *       - Books
 *     parameters:
 *       - in: query
 *         name: keyword
 *         schema:
 *           type: string
 *         description: Search keyword
 *         example: Clean
 *       - in: query
 *         name: filter
 *         schema:
 *           type: string
 *           enum: [all, title, author, category]
 *           default: all
 *         description: Field filter to search within
 *         example: all
 *     responses:
 *       200:
 *         description: Search results
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Book'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/search', bookController.searchBooks);

/**
 * @swagger
 * /books/restore/{id}:
 *   put:
 *     summary: Restore a deactivated book (Admin, Librarian)
 *     description: Restores an inactive book's status back to Active.
 *     tags:
 *       - Books
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Book ID
 *         example: 1
 *     responses:
 *       200:
 *         description: Book restored successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessMessageResponse'
 *       400:
 *         description: Book is already active
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Forbidden - Admin or Librarian role required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Book not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.put(
    "/restore/:id",
    verifyToken,
    authorizeRoles("Admin", "Librarian"),
    bookController.restoreBook
);

/**
 * @swagger
 * /books/{id}:
 *   get:
 *     summary: Get book by ID
 *     description: Retrieves details of a specific book by its ID.
 *     tags:
 *       - Books
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Book ID
 *         example: 1
 *     responses:
 *       200:
 *         description: Book details retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Book'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *   put:
 *     summary: Update book details (Admin, Librarian)
 *     description: Updates existing book properties and optionally replaces the cover image.
 *     tags:
 *       - Books
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Book ID
 *         example: 1
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               isbn:
 *                 type: string
 *                 example: "978-0132350884"
 *               title:
 *                 type: string
 *                 example: "Clean Code"
 *               author:
 *                 type: string
 *                 example: "Robert C. Martin"
 *               category:
 *                 type: string
 *                 example: "Software Engineering"
 *               publisher:
 *                 type: string
 *                 example: "Prentice Hall"
 *               publication_year:
 *                 type: integer
 *                 example: 2008
 *               total_copies:
 *                 type: integer
 *                 example: 6
 *               available_copies:
 *                 type: integer
 *                 example: 5
 *               shelf_location:
 *                 type: string
 *                 example: "Shelf A-3"
 *               cover_image:
 *                 type: string
 *                 format: binary
 *                 description: Optional updated cover image file (.jpg, .jpeg, .png, .webp) up to 5MB
 *     responses:
 *       200:
 *         description: Book updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Book updated successfully
 *                 cover_image:
 *                   type: string
 *                   nullable: true
 *                   example: /uploads/books/book-1718000000000-123456789.jpg
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Forbidden - Admin or Librarian role required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Book not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *   delete:
 *     summary: Soft delete / deactivate book (Admin, Librarian)
 *     description: Sets book status to Inactive. Fails if active transactions, pending reservations, recommendation records, or active loans exist.
 *     tags:
 *       - Books
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Book ID
 *         example: 1
 *     responses:
 *       200:
 *         description: Book deactivated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessMessageResponse'
 *       400:
 *         description: Cannot deactivate book due to active loans, pending reservations, or recommendation links
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Forbidden - Admin or Librarian role required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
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