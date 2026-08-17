const { pool } = require('../config/db');

// @desc    Create quiz with questions
// @route   POST /api/quizzes
// @access  Private (Teacher)
const createQuiz = async (req, res) => {
  try {
    const { course_id, title, description, time_limit, total_marks, questions } = req.body;

    // Verify teacher owns the course
    const [course] = await pool.query('SELECT * FROM courses WHERE id = ? AND teacher_id = ?', [course_id, req.user.id]);
    if (course.length === 0 && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    // Create quiz
    const [result] = await pool.query(
      'INSERT INTO quizzes (course_id, title, description, time_limit, total_marks) VALUES (?, ?, ?, ?, ?)',
      [course_id, title, description || null, time_limit || 30, total_marks || 100]
    );

    const quizId = result.insertId;

    // Insert questions
    if (questions && questions.length > 0) {
      for (let i = 0; i < questions.length; i++) {
        const q = questions[i];
        await pool.query(
          'INSERT INTO questions (quiz_id, question_text, option_a, option_b, option_c, option_d, correct_answer, marks, order_index) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
          [quizId, q.question_text, q.option_a, q.option_b, q.option_c, q.option_d, q.correct_answer, q.marks || 1, i + 1]
        );
      }
    }

    const [quiz] = await pool.query('SELECT * FROM quizzes WHERE id = ?', [quizId]);
    const [quizQuestions] = await pool.query('SELECT * FROM questions WHERE quiz_id = ? ORDER BY order_index', [quizId]);

    res.status(201).json({
      success: true,
      message: 'Quiz created successfully.',
      data: { ...quiz[0], questions: quizQuestions }
    });
  } catch (error) {
    console.error('CreateQuiz error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// @desc    Get quizzes for a course
// @route   GET /api/quizzes/course/:courseId
// @access  Private
const getCourseQuizzes = async (req, res) => {
  try {
    const [quizzes] = await pool.query(
      'SELECT * FROM quizzes WHERE course_id = ? AND is_active = true ORDER BY created_at DESC',
      [req.params.courseId]
    );

    // For students, add their result status
    if (req.user.role === 'student') {
      for (let quiz of quizzes) {
        const [result] = await pool.query(
          'SELECT * FROM quiz_results WHERE quiz_id = ? AND student_id = ?',
          [quiz.id, req.user.id]
        );
        quiz.attempted = result.length > 0;
        quiz.result = result[0] || null;
        // Get question count
        const [qCount] = await pool.query('SELECT COUNT(*) as count FROM questions WHERE quiz_id = ?', [quiz.id]);
        quiz.question_count = qCount[0].count;
      }
    }

    res.json({ success: true, data: quizzes });
  } catch (error) {
    console.error('GetCourseQuizzes error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// @desc    Get quiz with questions (for taking)
// @route   GET /api/quizzes/:id
// @access  Private (Student)
const getQuiz = async (req, res) => {
  try {
    const [quizzes] = await pool.query('SELECT * FROM quizzes WHERE id = ?', [req.params.id]);
    if (quizzes.length === 0) {
      return res.status(404).json({ success: false, message: 'Quiz not found.' });
    }

    // Get questions (hide correct_answer for students)
    let questionQuery = 'SELECT * FROM questions WHERE quiz_id = ? ORDER BY order_index';
    const [questions] = await pool.query(questionQuery, [req.params.id]);

    let safeQuestions = questions;
    if (req.user.role === 'student') {
      safeQuestions = questions.map(({ correct_answer, ...q }) => q);
    }

    res.json({
      success: true,
      data: { ...quizzes[0], questions: safeQuestions }
    });
  } catch (error) {
    console.error('GetQuiz error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// @desc    Submit quiz attempt
// @route   POST /api/quizzes/:id/attempt
// @access  Private (Student)
const submitQuizAttempt = async (req, res) => {
  try {
    const { answers, time_taken } = req.body; // answers: [{ question_id, selected_answer }]

    // Check if already attempted
    const [existing] = await pool.query(
      'SELECT * FROM quiz_results WHERE quiz_id = ? AND student_id = ?',
      [req.params.id, req.user.id]
    );
    if (existing.length > 0) {
      return res.status(400).json({ success: false, message: 'Quiz already attempted.' });
    }

    // Get questions with correct answers
    const [questions] = await pool.query('SELECT * FROM questions WHERE quiz_id = ?', [req.params.id]);

    let correctCount = 0;
    let totalMarks = 0;
    let scoreEarned = 0;

    // Calculate score
    const answerResults = [];
    for (const question of questions) {
      const studentAnswer = answers.find(a => a.question_id === question.id);
      const isCorrect = studentAnswer && studentAnswer.selected_answer === question.correct_answer;
      if (isCorrect) {
        correctCount++;
        scoreEarned += question.marks;
      }
      totalMarks += question.marks;
      answerResults.push({
        question_id: question.id,
        selected_answer: studentAnswer ? studentAnswer.selected_answer : null,
        is_correct: isCorrect
      });
    }

    const scorePercentage = totalMarks > 0 ? (scoreEarned / totalMarks) * 100 : 0;

    // Save result
    const [result] = await pool.query(
      'INSERT INTO quiz_results (quiz_id, student_id, score, total_questions, correct_answers, time_taken) VALUES (?, ?, ?, ?, ?, ?)',
      [req.params.id, req.user.id, scorePercentage, questions.length, correctCount, time_taken || null]
    );

    // Save individual answers
    for (const ar of answerResults) {
      await pool.query(
        'INSERT INTO quiz_answers (result_id, question_id, selected_answer, is_correct) VALUES (?, ?, ?, ?)',
        [result.insertId, ar.question_id, ar.selected_answer, ar.is_correct]
      );
    }

    res.status(201).json({
      success: true,
      message: 'Quiz submitted successfully.',
      data: {
        score: scorePercentage,
        correct_answers: correctCount,
        total_questions: questions.length,
        total_marks: totalMarks,
        score_earned: scoreEarned
      }
    });
  } catch (error) {
    console.error('SubmitQuizAttempt error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// @desc    Get quiz results
// @route   GET /api/quizzes/:id/results
// @access  Private
const getQuizResults = async (req, res) => {
  try {
    let query;
    let params;

    if (req.user.role === 'student') {
      query = `
        SELECT qr.*, q.title as quiz_title
        FROM quiz_results qr
        JOIN quizzes q ON qr.quiz_id = q.id
        WHERE qr.quiz_id = ? AND qr.student_id = ?
      `;
      params = [req.params.id, req.user.id];
    } else {
      query = `
        SELECT qr.*, u.name as student_name, u.email as student_email, q.title as quiz_title
        FROM quiz_results qr
        JOIN users u ON qr.student_id = u.id
        JOIN quizzes q ON qr.quiz_id = q.id
        WHERE qr.quiz_id = ?
        ORDER BY qr.score DESC
      `;
      params = [req.params.id];
    }

    const [results] = await pool.query(query, params);

    res.json({ success: true, data: results });
  } catch (error) {
    console.error('GetQuizResults error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { createQuiz, getCourseQuizzes, getQuiz, submitQuizAttempt, getQuizResults };
