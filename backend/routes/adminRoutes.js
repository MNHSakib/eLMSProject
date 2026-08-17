const express = require('express');
const router = express.Router();
const { getStats, getUsers, updateUser, deleteUser, getReports } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect, authorize('admin'));

router.get('/stats', getStats);
router.get('/users', getUsers);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);
router.get('/reports', getReports);

module.exports = router;
