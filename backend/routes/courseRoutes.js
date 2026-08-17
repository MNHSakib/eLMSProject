const express = require('express');
const router = express.Router();
const { getCourses, getCourse, createCourse, updateCourse, deleteCourse, getTeacherCourses } = require('../controllers/courseController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { uploadThumbnail } = require('../middleware/uploadMiddleware');

// Public
router.get('/', getCourses);
router.get('/:id', getCourse);

// Teacher
router.get('/teacher/my-courses', protect, authorize('teacher'), getTeacherCourses);
router.post('/', protect, authorize('teacher', 'admin'), uploadThumbnail, createCourse);
router.put('/:id', protect, authorize('teacher', 'admin'), uploadThumbnail, updateCourse);
router.delete('/:id', protect, authorize('teacher', 'admin'), deleteCourse);

module.exports = router;
