const express = require('express');
const { body } = require('express-validator');
const { getRequests, createRequest, updateRequestStatus } = require('../controllers/requestController');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, getRequests);
router.post(
  '/',
  protect,
  [body('title').notEmpty().withMessage('Book title is required')],
  createRequest
);
router.put('/:id', protect, adminOnly, updateRequestStatus);

module.exports = router;
