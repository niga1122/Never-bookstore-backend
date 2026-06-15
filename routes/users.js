const express = require('express');
const { getUsers, getUser, updateUserRole, updateMembership, deleteUser } = require('../controllers/userController');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, adminOnly, getUsers);
router.get('/:id', protect, adminOnly, getUser);
router.put('/:id/role', protect, adminOnly, updateUserRole);
router.put('/:id/membership', protect, adminOnly, updateMembership);
router.delete('/:id', protect, adminOnly, deleteUser);

module.exports = router;
