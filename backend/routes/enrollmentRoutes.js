const express = require('express');
const router = express.Router();
const { enroll, getMyCourses, updateProgress, checkEnrollment } = require('../controllers/enrollmentController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/', protect, authorize('student'), enroll);
router.get('/my-courses', protect, authorize('student'), getMyCourses);
router.put('/:courseId/progress', protect, authorize('student'), updateProgress);
router.get('/check/:courseId', protect, authorize('student'), checkEnrollment);

module.exports = router;
