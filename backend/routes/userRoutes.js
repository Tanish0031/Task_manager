const express = require('express');
const { createUser, getAllUsers, getUserById, updateUser, deleteUser } = require('../controllers/userController');
const { protect, adminOnly, adminOrSelf } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.route('/')
  .get(adminOnly, getAllUsers)
  .post(adminOnly, createUser);

router.get('/:id', getUserById);
router.put('/:id', adminOrSelf, updateUser);
router.delete('/:id', adminOnly, deleteUser);

module.exports = router;
