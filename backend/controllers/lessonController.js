const { pool } = require('../config/db');

// @desc    Get lessons for a course
// @route   GET /api/lessons/course/:courseId
// @access  Private
const getLessons = async (req, res) => {
  try {
    const [lessons] = await pool.query(
      'SELECT * FROM lessons WHERE course_id = ? ORDER BY order_index',
      [req.params.courseId]
    );

    res.json({ success: true, data: lessons });
  } catch (error) {
    console.error('GetLessons error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// @desc    Get single lesson
// @route   GET /api/lessons/:id
// @access  Private
const getLesson = async (req, res) => {
  try {
    const [lessons] = await pool.query('SELECT * FROM lessons WHERE id = ?', [req.params.id]);

    if (lessons.length === 0) {
      return res.status(404).json({ success: false, message: 'Lesson not found.' });
    }

    res.json({ success: true, data: lessons[0] });
  } catch (error) {
    console.error('GetLesson error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// @desc    Create lesson
// @route   POST /api/lessons
// @access  Private (Teacher)
const createLesson = async (req, res) => {
  try {
    const { course_id, title, description, duration, order_index, is_free } = req.body;

    // Verify teacher owns this course
    const [course] = await pool.query('SELECT * FROM courses WHERE id = ? AND teacher_id = ?', [course_id, req.user.id]);
    if (course.length === 0 && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    let video_url = null;
    let pdf_file = null;

    if (req.files) {
      if (req.files.video) video_url = `/uploads/videos/${req.files.video[0].filename}`;
      if (req.files.pdf) pdf_file = `/uploads/pdfs/${req.files.pdf[0].filename}`;
    }

    const [result] = await pool.query(
      'INSERT INTO lessons (course_id, title, description, video_url, pdf_file, duration, order_index, is_free) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [course_id, title, description || null, video_url, pdf_file, duration || null, order_index || 0, is_free || false]
    );

    const [lesson] = await pool.query('SELECT * FROM lessons WHERE id = ?', [result.insertId]);

    res.status(201).json({ success: true, message: 'Lesson created.', data: lesson[0] });
  } catch (error) {
    console.error('CreateLesson error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// @desc    Update lesson
// @route   PUT /api/lessons/:id
// @access  Private (Teacher)
const updateLesson = async (req, res) => {
  try {
    const [existing] = await pool.query('SELECT l.*, c.teacher_id FROM lessons l JOIN courses c ON l.course_id = c.id WHERE l.id = ?', [req.params.id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Lesson not found.' });
    }

    if (req.user.role !== 'admin' && existing[0].teacher_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    const { title, description, duration, order_index, is_free } = req.body;

    let video_url = existing[0].video_url;
    let pdf_file = existing[0].pdf_file;

    if (req.files) {
      if (req.files.video) video_url = `/uploads/videos/${req.files.video[0].filename}`;
      if (req.files.pdf) pdf_file = `/uploads/pdfs/${req.files.pdf[0].filename}`;
    }

    await pool.query(
      'UPDATE lessons SET title = ?, description = ?, video_url = ?, pdf_file = ?, duration = ?, order_index = ?, is_free = ? WHERE id = ?',
      [
        title || existing[0].title,
        description || existing[0].description,
        video_url, pdf_file,
        duration || existing[0].duration,
        order_index !== undefined ? order_index : existing[0].order_index,
        is_free !== undefined ? is_free : existing[0].is_free,
        req.params.id
      ]
    );

    const [lesson] = await pool.query('SELECT * FROM lessons WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Lesson updated.', data: lesson[0] });
  } catch (error) {
    console.error('UpdateLesson error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// @desc    Delete lesson
// @route   DELETE /api/lessons/:id
// @access  Private (Teacher)
const deleteLesson = async (req, res) => {
  try {
    const [existing] = await pool.query('SELECT l.*, c.teacher_id FROM lessons l JOIN courses c ON l.course_id = c.id WHERE l.id = ?', [req.params.id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Lesson not found.' });
    }

    if (req.user.role !== 'admin' && existing[0].teacher_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    await pool.query('DELETE FROM lessons WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Lesson deleted.' });
  } catch (error) {
    console.error('DeleteLesson error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { getLessons, getLesson, createLesson, updateLesson, deleteLesson };
