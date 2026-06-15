const express = require('express');
const { body } = require('express-validator');
const { getComments, addComment, deleteComment } = require('../controllers/commentController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/book/:bookId', getComments);
router.post(
  '/book/:bookId',
  protect,
  [body('text').notEmpty().withMessage('Comment text is required')],
  addComment
);
router.delete('/:id', protect, deleteComment);

module.exports = router;
