const express = require('express');
const router = express.Router();
const { createAssignment, getCourseAssignments, submitAssignment, getSubmissions, gradeSubmission } = require('../controllers/assignmentController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { uploadAssignment, uploadSubmission } = require('../middleware/uploadMiddleware');

// Teacher
router.post('/', protect, authorize('teacher', 'admin'), uploadAssignment, createAssignment);
router.get('/:id/submissions', protect, authorize('teacher', 'admin'), getSubmissions);
router.put('/submissions/:id/grade', protect, authorize('teacher', 'admin'), gradeSubmission);

// Student
router.get('/course/:courseId', protect, getCourseAssignments);
router.post('/:id/submit', protect, authorize('student'), uploadSubmission, submitAssignment);

module.exports = router;
