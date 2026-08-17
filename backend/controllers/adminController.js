const { pool } = require('../config/db');

// @desc    Get admin dashboard statistics
// @route   GET /api/admin/stats
// @access  Private (Admin)
const getStats = async (req, res) => {
  try {
    const [students] = await pool.query("SELECT COUNT(*) as count FROM users WHERE role = 'student'");
    const [teachers] = await pool.query("SELECT COUNT(*) as count FROM users WHERE role = 'teacher'");
    const [courses] = await pool.query('SELECT COUNT(*) as count FROM courses');
    const [enrollments] = await pool.query('SELECT COUNT(*) as count FROM enrollments');
    const [publishedCourses] = await pool.query("SELECT COUNT(*) as count FROM courses WHERE status = 'published'");
    const [assignments] = await pool.query('SELECT COUNT(*) as count FROM assignments');
    const [quizzes] = await pool.query('SELECT COUNT(*) as count FROM quizzes');

    // Recent enrollments (last 30 days)
    const [recentEnrollments] = await pool.query(
      'SELECT COUNT(*) as count FROM enrollments WHERE enrolled_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)'
    );

    // Monthly enrollment stats (last 6 months)
    const [monthlyStats] = await pool.query(`
      SELECT 
        DATE_FORMAT(enrolled_at, '%Y-%m') as month,
        COUNT(*) as enrollments
      FROM enrollments
      WHERE enrolled_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
      GROUP BY DATE_FORMAT(enrolled_at, '%Y-%m')
      ORDER BY month
    `);

    res.json({
      success: true,
      data: {
        total_students: students[0].count,
        total_teachers: teachers[0].count,
        total_courses: courses[0].count,
        published_courses: publishedCourses[0].count,
        total_enrollments: enrollments[0].count,
        total_assignments: assignments[0].count,
        total_quizzes: quizzes[0].count,
        recent_enrollments: recentEnrollments[0].count,
        monthly_stats: monthlyStats
      }
    });
  } catch (error) {
    console.error('GetStats error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// @desc    Get all users (with filters)
// @route   GET /api/admin/users
// @access  Private (Admin)
const getUsers = async (req, res) => {
  try {
    const { role, search, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    let query = 'SELECT id, name, email, role, avatar, phone, is_active, created_at FROM users WHERE 1=1';
    const params = [];

    if (role) {
      query += ' AND role = ?';
      params.push(role);
    }
    if (search) {
      query += ' AND (name LIKE ? OR email LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    const countQuery = query.replace('SELECT id, name, email, role, avatar, phone, is_active, created_at', 'SELECT COUNT(*) as total');
    const [countResult] = await pool.query(countQuery, params);

    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [users] = await pool.query(query, params);

    res.json({
      success: true,
      data: users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: countResult[0].total,
        pages: Math.ceil(countResult[0].total / limit)
      }
    });
  } catch (error) {
    console.error('GetUsers error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// @desc    Update user (activate/deactivate, change role)
// @route   PUT /api/admin/users/:id
// @access  Private (Admin)
const updateUser = async (req, res) => {
  try {
    const { is_active, role } = req.body;

    const [existing] = await pool.query('SELECT * FROM users WHERE id = ?', [req.params.id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    await pool.query(
      'UPDATE users SET is_active = ?, role = ? WHERE id = ?',
      [is_active !== undefined ? is_active : existing[0].is_active, role || existing[0].role, req.params.id]
    );

    res.json({ success: true, message: 'User updated.' });
  } catch (error) {
    console.error('UpdateUser error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private (Admin)
const deleteUser = async (req, res) => {
  try {
    const [existing] = await pool.query('SELECT * FROM users WHERE id = ?', [req.params.id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (existing[0].role === 'admin') {
      return res.status(400).json({ success: false, message: 'Cannot delete admin user.' });
    }

    await pool.query('DELETE FROM users WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'User deleted.' });
  } catch (error) {
    console.error('DeleteUser error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// @desc    Generate reports
// @route   GET /api/admin/reports
// @access  Private (Admin)
const getReports = async (req, res) => {
  try {
    const { type } = req.query; // 'enrollment', 'course', 'user'

    let reportData;

    if (type === 'enrollment') {
      [reportData] = await pool.query(`
        SELECT c.title as course_title, u.name as teacher_name,
          COUNT(e.id) as total_enrollments,
          AVG(e.progress) as avg_progress
        FROM courses c
        LEFT JOIN enrollments e ON c.id = e.course_id
        LEFT JOIN users u ON c.teacher_id = u.id
        GROUP BY c.id
        ORDER BY total_enrollments DESC
      `);
    } else if (type === 'course') {
      [reportData] = await pool.query(`
        SELECT c.*, u.name as teacher_name, cat.name as category_name,
          (SELECT COUNT(*) FROM enrollments WHERE course_id = c.id) as enrollments,
          (SELECT COUNT(*) FROM lessons WHERE course_id = c.id) as lessons,
          (SELECT COUNT(*) FROM assignments WHERE course_id = c.id) as assignments,
          (SELECT COUNT(*) FROM quizzes WHERE course_id = c.id) as quizzes
        FROM courses c
        LEFT JOIN users u ON c.teacher_id = u.id
        LEFT JOIN categories cat ON c.category_id = cat.id
        ORDER BY c.created_at DESC
      `);
    } else {
      // Default: user report
      [reportData] = await pool.query(`
        SELECT role, COUNT(*) as count, 
          SUM(is_active) as active_count,
          COUNT(*) - SUM(is_active) as inactive_count
        FROM users
        GROUP BY role
      `);
    }

    res.json({ success: true, data: reportData, type: type || 'user' });
  } catch (error) {
    console.error('GetReports error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { getStats, getUsers, updateUser, deleteUser, getReports };
