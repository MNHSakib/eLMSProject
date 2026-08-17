const express = require('express');
const router = express.Router();
const { createQuiz, getCourseQuizzes, getQuiz, submitQuizAttempt, getQuizResults } = require('../controllers/quizController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Teacher
router.post('/', protect, authorize('teacher', 'admin'), createQuiz);

// Student / shared
router.get('/course/:courseId', protect, getCourseQuizzes);
router.get('/:id', protect, getQuiz);
router.post('/:id/attempt', protect, authorize('student'), submitQuizAttempt);
router.get('/:id/results', protect, getQuizResults);

module.exports = router;
