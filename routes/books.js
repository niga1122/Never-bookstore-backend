const express = require('express');
const { body } = require('express-validator');
const {
  getBooks, getBook, createBook, updateBook, deleteBook, getGenres,
} = require('../controllers/bookController');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.get('/', getBooks);
router.get('/genres', getGenres);
router.get('/:id', getBook);
router.post(
  '/',
  protect,
  adminOnly,
  [
    body('title').notEmpty().withMessage('Title is required'),
    body('author').notEmpty().withMessage('Author is required'),
    body('isbn').notEmpty().withMessage('ISBN is required'),
    body('genre').notEmpty().withMessage('Genre is required'),
    body('price').isNumeric().withMessage('Price must be a number'),
  ],
  createBook
);
router.put('/:id', protect, adminOnly, updateBook);
router.delete('/:id', protect, adminOnly, deleteBook);

module.exports = router;
