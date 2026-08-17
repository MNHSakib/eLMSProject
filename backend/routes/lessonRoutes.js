const express = require('express');
const router = express.Router();
const { getLessons, getLesson, createLesson, updateLesson, deleteLesson } = require('../controllers/lessonController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { uploadLessonFiles } = require('../middleware/uploadMiddleware');

router.get('/course/:courseId', protect, getLessons);
router.get('/:id', protect, getLesson);
router.post('/', protect, authorize('teacher', 'admin'), uploadLessonFiles, createLesson);
router.put('/:id', protect, authorize('teacher', 'admin'), uploadLessonFiles, updateLesson);
router.delete('/:id', protect, authorize('teacher', 'admin'), deleteLesson);

module.exports = router;
