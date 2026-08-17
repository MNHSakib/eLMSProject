const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, changePassword, getGrades } = require('../controllers/userController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { uploadAvatar } = require('../middleware/uploadMiddleware');

router.get('/profile', protect, getProfile);
router.put('/profile', protect, uploadAvatar, updateProfile);
router.put('/change-password', protect, changePassword);
router.get('/grades', protect, authorize('student'), getGrades);

module.exports = router;
