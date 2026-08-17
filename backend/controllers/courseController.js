const { pool } = require('../config/db');

// @desc    Get all courses (with search, filter, pagination)
// @route   GET /api/courses
// @access  Public
const getCourses = async (req, res) => {
  try {
    const { search, category, level, status, page = 1, limit = 12 } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT c.*, u.name as teacher_name, cat.name as category_name,
        (SELECT COUNT(*) FROM enrollments WHERE course_id = c.id) as student_count,
        (SELECT COUNT(*) FROM lessons WHERE course_id = c.id) as lesson_count
      FROM courses c
      LEFT JOIN users u ON c.teacher_id = u.id
      LEFT JOIN categories cat ON c.category_id = cat.id
      WHERE 1=1
    `;
    const params = [];

    if (search) {
      query += ' AND (c.title LIKE ? OR c.description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    if (category) {
      query += ' AND c.category_id = ?';
      params.push(category);
    }
    if (level) {
      query += ' AND c.level = ?';
      params.push(level);
    }
    // Only show published courses for non-teachers
    if (status) {
      query += ' AND c.status = ?';
      params.push(status);
    } else {
      query += ' AND c.status = ?';
      params.push('published');
    }

    // Count total
    const countQuery = query.replace(/SELECT.*FROM/, 'SELECT COUNT(*) as total FROM');
    const [countResult] = await pool.query(countQuery, params);
    const total = countResult[0].total;

    // Add pagination
    query += ' ORDER BY c.created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [courses] = await pool.query(query, params);

    res.json({
      success: true,
      data: courses,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('GetCourses error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// @desc    Get single course
// @route   GET /api/courses/:id
// @access  Public
const getCourse = async (req, res) => {
  try {
    const [courses] = await pool.query(`
      SELECT c.*, u.name as teacher_name, u.avatar as teacher_avatar, cat.name as category_name,
        (SELECT COUNT(*) FROM enrollments WHERE course_id = c.id) as student_count,
        (SELECT COUNT(*) FROM lessons WHERE course_id = c.id) as lesson_count,
        (SELECT COUNT(*) FROM assignments WHERE course_id = c.id) as assignment_count,
        (SELECT COUNT(*) FROM quizzes WHERE course_id = c.id) as quiz_count
      FROM courses c
      LEFT JOIN users u ON c.teacher_id = u.id
      LEFT JOIN categories cat ON c.category_id = cat.id
      WHERE c.id = ?
    `, [req.params.id]);

    if (courses.length === 0) {
      return res.status(404).json({ success: false, message: 'Course not found.' });
    }

    // Get lessons for this course
    const [lessons] = await pool.query(
      'SELECT id, title, description, duration, order_index, is_free FROM lessons WHERE course_id = ? ORDER BY order_index',
      [req.params.id]
    );

    res.json({
      success: true,
      data: { ...courses[0], lessons }
    });
  } catch (error) {
    console.error('GetCourse error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// @desc    Create course
// @route   POST /api/courses
// @access  Private (Teacher)
const createCourse = async (req, res) => {
  try {
    const { title, description, category_id, level, duration } = req.body;
    const thumbnail = req.file ? `/uploads/thumbnails/${req.file.filename}` : null;

    if (!title || !description) {
      return res.status(400).json({ success: false, message: 'Title and description are required.' });
    }

    const [result] = await pool.query(
      'INSERT INTO courses (title, description, teacher_id, category_id, level, duration, thumbnail) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [title, description, req.user.id, category_id || null, level || 'beginner', duration || null, thumbnail]
    );

    const [course] = await pool.query('SELECT * FROM courses WHERE id = ?', [result.insertId]);

    res.status(201).json({
      success: true,
      message: 'Course created successfully.',
      data: course[0]
    });
  } catch (error) {
    console.error('CreateCourse error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// @desc    Update course
// @route   PUT /api/courses/:id
// @access  Private (Teacher who owns it / Admin)
const updateCourse = async (req, res) => {
  try {
    const { title, description, category_id, level, status, duration } = req.body;

    // Check if course exists and belongs to teacher
    const [existing] = await pool.query('SELECT * FROM courses WHERE id = ?', [req.params.id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Course not found.' });
    }

    if (req.user.role !== 'admin' && existing[0].teacher_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this course.' });
    }

    const thumbnail = req.file ? `/uploads/thumbnails/${req.file.filename}` : existing[0].thumbnail;

    await pool.query(
      `UPDATE courses SET title = ?, description = ?, category_id = ?, level = ?, status = ?, duration = ?, thumbnail = ? WHERE id = ?`,
      [
        title || existing[0].title,
        description || existing[0].description,
        category_id || existing[0].category_id,
        level || existing[0].level,
        status || existing[0].status,
        duration || existing[0].duration,
        thumbnail,
        req.params.id
      ]
    );

    const [course] = await pool.query('SELECT * FROM courses WHERE id = ?', [req.params.id]);

    res.json({ success: true, message: 'Course updated successfully.', data: course[0] });
  } catch (error) {
    console.error('UpdateCourse error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// @desc    Delete course
// @route   DELETE /api/courses/:id
// @access  Private (Teacher who owns it / Admin)
const deleteCourse = async (req, res) => {
  try {
    const [existing] = await pool.query('SELECT * FROM courses WHERE id = ?', [req.params.id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Course not found.' });
    }

    if (req.user.role !== 'admin' && existing[0].teacher_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this course.' });
    }

    await pool.query('DELETE FROM courses WHERE id = ?', [req.params.id]);

    res.json({ success: true, message: 'Course deleted successfully.' });
  } catch (error) {
    console.error('DeleteCourse error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// @desc    Get courses by teacher
// @route   GET /api/courses/teacher/my-courses
// @access  Private (Teacher)
const getTeacherCourses = async (req, res) => {
  try {
    const [courses] = await pool.query(`
      SELECT c.*, cat.name as category_name,
        (SELECT COUNT(*) FROM enrollments WHERE course_id = c.id) as student_count,
        (SELECT COUNT(*) FROM lessons WHERE course_id = c.id) as lesson_count
      FROM courses c
      LEFT JOIN categories cat ON c.category_id = cat.id
      WHERE c.teacher_id = ?
      ORDER BY c.created_at DESC
    `, [req.user.id]);

    res.json({ success: true, data: courses });
  } catch (error) {
    console.error('GetTeacherCourses error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { getCourses, getCourse, createCourse, updateCourse, deleteCourse, getTeacherCourses };
