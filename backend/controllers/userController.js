const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
const getProfile = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, email, role, avatar, phone, address, created_at FROM users WHERE id = ?',
      [req.user.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    res.json({ success: true, data: rows[0] });
  } catch (error) {
    console.error('GetProfile error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// @desc    Update profile
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = async (req, res) => {
  try {
    const { name, phone, address } = req.body;
    const avatar = req.file ? `/uploads/avatars/${req.file.filename}` : undefined;

    let query = 'UPDATE users SET name = ?, phone = ?, address = ?';
    let params = [name || req.user.name, phone || null, address || null];

    if (avatar) {
      query += ', avatar = ?';
      params.push(avatar);
    }

    query += ' WHERE id = ?';
    params.push(req.user.id);

    await pool.query(query, params);

    const [updated] = await pool.query(
      'SELECT id, name, email, role, avatar, phone, address FROM users WHERE id = ?',
      [req.user.id]
    );

    res.json({ success: true, message: 'Profile updated.', data: updated[0] });
  } catch (error) {
    console.error('UpdateProfile error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// @desc    Change password
// @route   PUT /api/users/change-password
// @access  Private
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Current and new password are required.' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'New password must be at least 6 characters.' });
    }

    // Get current password hash
    const [rows] = await pool.query('SELECT password_hash FROM users WHERE id = ?', [req.user.id]);
    const isMatch = await bcrypt.compare(currentPassword, rows[0].password_hash);

    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
    }

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(newPassword, salt);

    await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [password_hash, req.user.id]);

    res.json({ success: true, message: 'Password changed successfully.' });
  } catch (error) {
    console.error('ChangePassword error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// @desc    Get student grades across all courses
// @route   GET /api/users/grades
// @access  Private (Student)
const getGrades = async (req, res) => {
  try {
    // Get assignment grades
    const [assignmentGrades] = await pool.query(`
      SELECT s.grade, s.feedback, s.status, a.title as assignment_title, a.max_marks,
        c.title as course_title, c.id as course_id
      FROM submissions s
      JOIN assignments a ON s.assignment_id = a.id
      JOIN courses c ON a.course_id = c.id
      WHERE s.student_id = ? AND s.status = 'graded'
      ORDER BY s.graded_at DESC
    `, [req.user.id]);

    // Get quiz results
    const [quizGrades] = await pool.query(`
      SELECT qr.score, qr.correct_answers, qr.total_questions, qr.attempted_at,
        q.title as quiz_title, q.total_marks,
        c.title as course_title, c.id as course_id
      FROM quiz_results qr
      JOIN quizzes q ON qr.quiz_id = q.id
      JOIN courses c ON q.course_id = c.id
      WHERE qr.student_id = ?
      ORDER BY qr.attempted_at DESC
    `, [req.user.id]);

    res.json({
      success: true,
      data: {
        assignments: assignmentGrades,
        quizzes: quizGrades
      }
    });
  } catch (error) {
    console.error('GetGrades error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { getProfile, updateProfile, changePassword, getGrades };
