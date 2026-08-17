const { pool } = require('../config/db');

// @desc    Enroll in a course
// @route   POST /api/enrollments
// @access  Private (Student)
const enroll = async (req, res) => {
  try {
    const { course_id } = req.body;

    if (!course_id) {
      return res.status(400).json({ success: false, message: 'Course ID is required.' });
    }

    // Check if course exists and is published
    const [course] = await pool.query('SELECT * FROM courses WHERE id = ? AND status = ?', [course_id, 'published']);
    if (course.length === 0) {
      return res.status(404).json({ success: false, message: 'Course not found or not available.' });
    }

    // Check if already enrolled
    const [existing] = await pool.query(
      'SELECT * FROM enrollments WHERE student_id = ? AND course_id = ?',
      [req.user.id, course_id]
    );
    if (existing.length > 0) {
      return res.status(400).json({ success: false, message: 'Already enrolled in this course.' });
    }

    // Enroll
    await pool.query(
      'INSERT INTO enrollments (student_id, course_id) VALUES (?, ?)',
      [req.user.id, course_id]
    );

    // Send notification
    await pool.query(
      'INSERT INTO notifications (user_id, sender_id, title, message, type) VALUES (?, ?, ?, ?, ?)',
      [
        course[0].teacher_id,
        req.user.id,
        'New Enrollment',
        `${req.user.name} enrolled in "${course[0].title}"`,
        'info'
      ]
    );

    res.status(201).json({ success: true, message: 'Enrolled successfully.' });
  } catch (error) {
    console.error('Enroll error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// @desc    Get my enrolled courses
// @route   GET /api/enrollments/my-courses
// @access  Private (Student)
const getMyCourses = async (req, res) => {
  try {
    const [courses] = await pool.query(`
      SELECT c.*, e.progress, e.enrolled_at, u.name as teacher_name, cat.name as category_name,
        (SELECT COUNT(*) FROM lessons WHERE course_id = c.id) as lesson_count
      FROM enrollments e
      JOIN courses c ON e.course_id = c.id
      LEFT JOIN users u ON c.teacher_id = u.id
      LEFT JOIN categories cat ON c.category_id = cat.id
      WHERE e.student_id = ?
      ORDER BY e.enrolled_at DESC
    `, [req.user.id]);

    res.json({ success: true, data: courses });
  } catch (error) {
    console.error('GetMyCourses error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// @desc    Update enrollment progress
// @route   PUT /api/enrollments/:courseId/progress
// @access  Private (Student)
const updateProgress = async (req, res) => {
  try {
    const { progress } = req.body;

    await pool.query(
      'UPDATE enrollments SET progress = ? WHERE student_id = ? AND course_id = ?',
      [progress, req.user.id, req.params.courseId]
    );

    res.json({ success: true, message: 'Progress updated.' });
  } catch (error) {
    console.error('UpdateProgress error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// @desc    Check enrollment status
// @route   GET /api/enrollments/check/:courseId
// @access  Private (Student)
const checkEnrollment = async (req, res) => {
  try {
    const [enrollment] = await pool.query(
      'SELECT * FROM enrollments WHERE student_id = ? AND course_id = ?',
      [req.user.id, req.params.courseId]
    );

    res.json({ success: true, enrolled: enrollment.length > 0, data: enrollment[0] || null });
  } catch (error) {
    console.error('CheckEnrollment error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { enroll, getMyCourses, updateProgress, checkEnrollment };
