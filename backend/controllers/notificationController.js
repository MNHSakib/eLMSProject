const { pool } = require('../config/db');

// @desc    Get user notifications
// @route   GET /api/notifications
// @access  Private
const getNotifications = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    const [notifications] = await pool.query(`
      SELECT n.*, u.name as sender_name
      FROM notifications n
      LEFT JOIN users u ON n.sender_id = u.id
      WHERE n.user_id = ?
      ORDER BY n.created_at DESC
      LIMIT ? OFFSET ?
    `, [req.user.id, parseInt(limit), parseInt(offset)]);

    const [unreadCount] = await pool.query(
      'SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = false',
      [req.user.id]
    );

    res.json({
      success: true,
      data: notifications,
      unread_count: unreadCount[0].count
    });
  } catch (error) {
    console.error('GetNotifications error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// @desc    Send notification
// @route   POST /api/notifications
// @access  Private (Teacher/Admin)
const sendNotification = async (req, res) => {
  try {
    const { user_id, title, message, type } = req.body;

    if (!user_id || !title || !message) {
      return res.status(400).json({ success: false, message: 'user_id, title, and message are required.' });
    }

    await pool.query(
      'INSERT INTO notifications (user_id, sender_id, title, message, type) VALUES (?, ?, ?, ?, ?)',
      [user_id, req.user.id, title, message, type || 'info']
    );

    res.status(201).json({ success: true, message: 'Notification sent.' });
  } catch (error) {
    console.error('SendNotification error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// @desc    Send notification to all students in a course
// @route   POST /api/notifications/course/:courseId
// @access  Private (Teacher)
const sendCourseNotification = async (req, res) => {
  try {
    const { title, message, type } = req.body;

    // Get all enrolled students
    const [enrollments] = await pool.query(
      'SELECT student_id FROM enrollments WHERE course_id = ?',
      [req.params.courseId]
    );

    for (const enrollment of enrollments) {
      await pool.query(
        'INSERT INTO notifications (user_id, sender_id, title, message, type) VALUES (?, ?, ?, ?, ?)',
        [enrollment.student_id, req.user.id, title, message, type || 'info']
      );
    }

    res.status(201).json({
      success: true,
      message: `Notification sent to ${enrollments.length} students.`
    });
  } catch (error) {
    console.error('SendCourseNotification error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// @desc    Mark notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private
const markAsRead = async (req, res) => {
  try {
    await pool.query(
      'UPDATE notifications SET is_read = true WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );

    res.json({ success: true, message: 'Notification marked as read.' });
  } catch (error) {
    console.error('MarkAsRead error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// @desc    Mark all notifications as read
// @route   PUT /api/notifications/read-all
// @access  Private
const markAllAsRead = async (req, res) => {
  try {
    await pool.query(
      'UPDATE notifications SET is_read = true WHERE user_id = ? AND is_read = false',
      [req.user.id]
    );

    res.json({ success: true, message: 'All notifications marked as read.' });
  } catch (error) {
    console.error('MarkAllAsRead error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { getNotifications, sendNotification, sendCourseNotification, markAsRead, markAllAsRead };
