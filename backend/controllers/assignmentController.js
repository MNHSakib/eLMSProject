const { pool } = require('../config/db');

// @desc    Create assignment
// @route   POST /api/assignments
// @access  Private (Teacher)
const createAssignment = async (req, res) => {
  try {
    const { course_id, title, description, deadline, max_marks } = req.body;
    const file_url = req.file ? `/uploads/assignments/${req.file.filename}` : null;

    // Verify teacher owns the course
    const [course] = await pool.query('SELECT * FROM courses WHERE id = ? AND teacher_id = ?', [course_id, req.user.id]);
    if (course.length === 0 && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    const [result] = await pool.query(
      'INSERT INTO assignments (course_id, title, description, deadline, max_marks, file_url) VALUES (?, ?, ?, ?, ?, ?)',
      [course_id, title, description, deadline, max_marks || 100, file_url]
    );

    const [assignment] = await pool.query('SELECT * FROM assignments WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, message: 'Assignment created.', data: assignment[0] });
  } catch (error) {
    console.error('CreateAssignment error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// @desc    Get assignments for a course
// @route   GET /api/assignments/course/:courseId
// @access  Private
const getCourseAssignments = async (req, res) => {
  try {
    const [assignments] = await pool.query(
      'SELECT * FROM assignments WHERE course_id = ? ORDER BY created_at DESC',
      [req.params.courseId]
    );

    // If student, get their submission status
    if (req.user.role === 'student') {
      for (let assignment of assignments) {
        const [submission] = await pool.query(
          'SELECT * FROM submissions WHERE assignment_id = ? AND student_id = ?',
          [assignment.id, req.user.id]
        );
        assignment.submission = submission[0] || null;
      }
    }

    res.json({ success: true, data: assignments });
  } catch (error) {
    console.error('GetCourseAssignments error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// @desc    Submit assignment
// @route   POST /api/assignments/:id/submit
// @access  Private (Student)
const submitAssignment = async (req, res) => {
  try {
    const { comment } = req.body;
    const file_url = req.file ? `/uploads/assignments/${req.file.filename}` : null;

    if (!file_url) {
      return res.status(400).json({ success: false, message: 'Please upload a file.' });
    }

    // Check if assignment exists
    const [assignment] = await pool.query('SELECT * FROM assignments WHERE id = ?', [req.params.id]);
    if (assignment.length === 0) {
      return res.status(404).json({ success: false, message: 'Assignment not found.' });
    }

    // Check deadline
    if (new Date() > new Date(assignment[0].deadline)) {
      return res.status(400).json({ success: false, message: 'Assignment deadline has passed.' });
    }

    // Check if already submitted
    const [existing] = await pool.query(
      'SELECT * FROM submissions WHERE assignment_id = ? AND student_id = ?',
      [req.params.id, req.user.id]
    );

    if (existing.length > 0) {
      // Update existing submission
      await pool.query(
        'UPDATE submissions SET file_url = ?, comment = ?, status = ?, submitted_at = NOW() WHERE id = ?',
        [file_url, comment || null, 'submitted', existing[0].id]
      );
    } else {
      // Create new submission
      await pool.query(
        'INSERT INTO submissions (assignment_id, student_id, file_url, comment) VALUES (?, ?, ?, ?)',
        [req.params.id, req.user.id, file_url, comment || null]
      );
    }

    res.status(201).json({ success: true, message: 'Assignment submitted successfully.' });
  } catch (error) {
    console.error('SubmitAssignment error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// @desc    Get submissions for an assignment (teacher view)
// @route   GET /api/assignments/:id/submissions
// @access  Private (Teacher)
const getSubmissions = async (req, res) => {
  try {
    const [submissions] = await pool.query(`
      SELECT s.*, u.name as student_name, u.email as student_email
      FROM submissions s
      JOIN users u ON s.student_id = u.id
      WHERE s.assignment_id = ?
      ORDER BY s.submitted_at DESC
    `, [req.params.id]);

    res.json({ success: true, data: submissions });
  } catch (error) {
    console.error('GetSubmissions error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// @desc    Grade a submission
// @route   PUT /api/assignments/submissions/:id/grade
// @access  Private (Teacher)
const gradeSubmission = async (req, res) => {
  try {
    const { grade, feedback } = req.body;

    if (grade === undefined) {
      return res.status(400).json({ success: false, message: 'Grade is required.' });
    }

    await pool.query(
      'UPDATE submissions SET grade = ?, feedback = ?, status = ?, graded_at = NOW() WHERE id = ?',
      [grade, feedback || null, 'graded', req.params.id]
    );

    // Get submission details for notification
    const [submission] = await pool.query(`
      SELECT s.*, a.title as assignment_title, a.course_id
      FROM submissions s
      JOIN assignments a ON s.assignment_id = a.id
      WHERE s.id = ?
    `, [req.params.id]);

    if (submission.length > 0) {
      await pool.query(
        'INSERT INTO notifications (user_id, sender_id, title, message, type) VALUES (?, ?, ?, ?, ?)',
        [
          submission[0].student_id,
          req.user.id,
          'Assignment Graded',
          `Your submission for "${submission[0].assignment_title}" has been graded: ${grade}`,
          'success'
        ]
      );
    }

    res.json({ success: true, message: 'Submission graded successfully.' });
  } catch (error) {
    console.error('GradeSubmission error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { createAssignment, getCourseAssignments, submitAssignment, getSubmissions, gradeSubmission };
