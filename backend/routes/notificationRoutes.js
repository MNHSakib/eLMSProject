const express = require('express');
const router = express.Router();
const { getNotifications, sendNotification, sendCourseNotification, markAsRead, markAllAsRead } = require('../controllers/notificationController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', protect, getNotifications);
router.post('/', protect, authorize('teacher', 'admin'), sendNotification);
router.post('/course/:courseId', protect, authorize('teacher', 'admin'), sendCourseNotification);
router.put('/read-all', protect, markAllAsRead);
router.put('/:id/read', protect, markAsRead);

module.exports = router;
